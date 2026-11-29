import Course from '../models/Course.model.js';
import Enrollment from '../models/Enrollment.model.js';
import LearningActivity from '../models/LearningActivity.model.js';
import Quiz from '../models/Quiz.model.js';
import QuizAttempt from '../models/QuizAttempt.model.js';
import { AppError } from '../utils/AppError.js';
import { assertCourseAccessForManage } from './course.service.js';
import { createNotification } from './notification.service.js';

const buildQuestionReview = (quiz, answers) => {
  const answerMap = new Map(
    answers.map((a) => [a.questionId.toString(), a])
  );

  return quiz.questions.map((question) => {
    const ans = answerMap.get(question._id.toString());
    return {
      questionId: question._id,
      questionText: question.questionText,
      questionType: question.questionType,
      options: question.options,
      points: question.points,
      selectedOptionIndex: ans ? ans.selectedOptionIndex : -1,
      correctOptionIndex: question.correctOptionIndex,
      isCorrect: ans ? ans.isCorrect : false,
      pointsAwarded: ans ? ans.pointsAwarded : 0,
      explanation: question.explanation || '',
    };
  });
};

export const getCourseQuizzes = async (courseId, user) => {
  const course = await Course.findById(courseId);
  if (!course) {
    throw new AppError('Course not found', 404);
  }

  const isOwnerOrAdmin =
    user.role === 'admin' || course.instructorId.equals(user._id);

  if (isOwnerOrAdmin) {
    return Quiz.find({ courseId })
      .populate('lessonId', 'title order')
      .sort({ createdAt: -1 });
  }

  const enrollment = await Enrollment.findOne({
    studentId: user._id,
    courseId,
    status: { $in: ['active', 'completed'] },
  });

  if (!enrollment) {
    throw new AppError('Please enroll in this course to access quizzes', 403);
  }

  const quizzes = await Quiz.find({ courseId, isPublished: true })
    .populate('lessonId', 'title order')
    .sort({ createdAt: -1 });

  const attempts = await QuizAttempt.find({
    courseId,
    studentId: user._id,
  }).select('quizId percentage passed');

  const statsMap = new Map();
  for (const att of attempts) {
    const key = att.quizId.toString();
    const cur = statsMap.get(key) || { count: 0, bestScore: 0, passed: false };
    cur.count += 1;
    cur.bestScore = Math.max(cur.bestScore, att.percentage);
    if (att.passed) cur.passed = true;
    statsMap.set(key, cur);
  }

  return quizzes.map((quiz) => {
    const safe = quiz.toStudentSafeObject();
    const stats = statsMap.get(quiz._id.toString()) || {
      count: 0,
      bestScore: null,
      passed: false,
    };
    return {
      ...safe,
      attemptsUsed: stats.count,
      bestScore: stats.bestScore,
      hasPassed: stats.passed,
    };
  });
};

export const getQuizById = async (quizId, user) => {
  const quiz = await Quiz.findById(quizId).populate('lessonId', 'title order');
  if (!quiz) {
    throw new AppError('Quiz not found', 404);
  }

  const course = await Course.findById(quiz.courseId);
  if (!course) {
    throw new AppError('Parent course not found', 404);
  }

  const isOwnerOrAdmin =
    user.role === 'admin' || course.instructorId.equals(user._id);

  if (isOwnerOrAdmin) {
    return quiz;
  }

  if (!quiz.isPublished) {
    throw new AppError('This quiz is not published yet', 403);
  }

  const enrollment = await Enrollment.findOne({
    studentId: user._id,
    courseId: quiz.courseId,
    status: { $in: ['active', 'completed'] },
  });

  if (!enrollment) {
    throw new AppError('Please enroll in this course to take this quiz', 403);
  }

  const attemptsUsed = await QuizAttempt.countDocuments({
    quizId: quiz._id,
    studentId: user._id,
  });

  const safeQuiz = quiz.toStudentSafeObject();
  return {
    ...safeQuiz,
    attemptsUsed,
    remainingAttempts:
      quiz.maxAttempts === 0 ? null : Math.max(0, quiz.maxAttempts - attemptsUsed),
  };
};

export const createQuiz = async (courseId, user, data) => {
  await assertCourseAccessForManage(courseId, user);

  const quiz = await Quiz.create({
    ...data,
    courseId,
    createdBy: user._id,
  });

  return quiz;
};

export const updateQuiz = async (quizId, user, data) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError('Quiz not found', 404);
  }

  await assertCourseAccessForManage(quiz.courseId, user);

  const fields = [
    'lessonId',
    'title',
    'description',
    'difficulty',
    'timeLimitMinutes',
    'passingScorePercent',
    'maxAttempts',
    'isPublished',
    'questions',
  ];

  for (const field of fields) {
    if (data[field] !== undefined) {
      quiz[field] = data[field];
    }
  }

  await quiz.save();
  return quiz;
};

export const deleteQuiz = async (quizId, user) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError('Quiz not found', 404);
  }

  await assertCourseAccessForManage(quiz.courseId, user);

  await Promise.all([
    QuizAttempt.deleteMany({ quizId: quiz._id }),
    Quiz.deleteOne({ _id: quiz._id }),
  ]);
};

export const submitQuizAttempt = async (quizId, student, { answers, startedAt }) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError('Quiz not found', 404);
  }

  if (!quiz.isPublished) {
    throw new AppError('This quiz is not available for submission', 403);
  }

  const enrollment = await Enrollment.findOne({
    studentId: student._id,
    courseId: quiz.courseId,
    status: { $in: ['active', 'completed'] },
  });

  if (!enrollment) {
    throw new AppError('You must be enrolled in this course to submit quizzes', 403);
  }

  const existingAttemptsCount = await QuizAttempt.countDocuments({
    quizId: quiz._id,
    studentId: student._id,
  });

  if (quiz.maxAttempts > 0 && existingAttemptsCount >= quiz.maxAttempts) {
    throw new AppError(
      `Maximum attempts (${quiz.maxAttempts}) reached for this quiz`,
      400
    );
  }

  const submittedMap = new Map(
    answers.map((a) => [a.questionId.toString(), Number(a.selectedOptionIndex)])
  );

  let score = 0;
  let totalPoints = 0;

  const gradedAnswers = quiz.questions.map((question) => {
    const qPoints = Number(question.points) || 1;
    totalPoints += qPoints;

    const selected = submittedMap.has(question._id.toString())
      ? submittedMap.get(question._id.toString())
      : -1;

    const isCorrect =
      Number.isInteger(selected) &&
      selected >= 0 &&
      selected < question.options.length &&
      selected === question.correctOptionIndex;

    const pointsAwarded = isCorrect ? qPoints : 0;
    score += pointsAwarded;

    return {
      questionId: question._id,
      selectedOptionIndex: selected,
      isCorrect,
      pointsAwarded,
    };
  });

  const percentage =
    totalPoints === 0 ? 0 : Math.round((score / totalPoints) * 100);
  const passed = percentage >= quiz.passingScorePercent;

  const startDate = startedAt ? new Date(startedAt) : new Date();
  const submittedAt = new Date();
  const timeTakenSeconds = Math.max(
    0,
    Math.round((submittedAt.getTime() - startDate.getTime()) / 1000)
  );

  const attempt = await QuizAttempt.create({
    quizId: quiz._id,
    courseId: quiz.courseId,
    studentId: student._id,
    attemptNumber: existingAttemptsCount + 1,
    answers: gradedAnswers,
    score,
    totalPoints,
    percentage,
    passed,
    startedAt: startDate,
    submittedAt,
    timeTakenSeconds,
  });

  await LearningActivity.create({
    userId: student._id,
    courseId: quiz.courseId,
    lessonId: quiz.lessonId || null,
    eventType: 'quiz_submitted',
    metadata: {
      quizId: quiz._id,
      quizTitle: quiz.title,
      percentage,
      passed,
    },
  });

  await createNotification({
    recipientId: student._id,
    type: 'quiz_graded',
    title: `Quiz Graded: ${quiz.title}`,
    message: `You scored ${percentage}% (${score}/${totalPoints} pts) — ${
      passed ? 'Passed!' : 'Keep practicing!'
    }`,
    link: `/quizzes/${quiz._id}/result`,
  });

  return {
    attempt,
    quizTitle: quiz.title,
    passingScorePercent: quiz.passingScorePercent,
    review: buildQuestionReview(quiz, gradedAnswers),
  };
};

export const getMyQuizAttempts = async (quizId, studentId) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError('Quiz not found', 404);
  }

  const attempts = await QuizAttempt.find({
    quizId,
    studentId,
  }).sort({ attemptNumber: -1 });

  return {
    quiz: {
      _id: quiz._id,
      title: quiz.title,
      courseId: quiz.courseId,
      passingScorePercent: quiz.passingScorePercent,
      maxAttempts: quiz.maxAttempts,
      totalPoints: quiz.totalPoints,
    },
    attempts: attempts.map((attempt) => ({
      ...attempt.toJSON(),
      review: buildQuestionReview(quiz, attempt.answers),
    })),
  };
};

export const getAllQuizAttempts = async (quizId, user) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError('Quiz not found', 404);
  }

  await assertCourseAccessForManage(quiz.courseId, user);

  const attempts = await QuizAttempt.find({ quizId })
    .populate('studentId', 'name email avatar')
    .sort({ submittedAt: -1 });

  return {
    quiz: {
      _id: quiz._id,
      title: quiz.title,
      totalPoints: quiz.totalPoints,
      passingScorePercent: quiz.passingScorePercent,
    },
    attempts,
  };
};
