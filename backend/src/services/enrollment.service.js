import Course from '../models/Course.model.js';
import Enrollment from '../models/Enrollment.model.js';
import LearningActivity from '../models/LearningActivity.model.js';
import Lesson from '../models/Lesson.model.js';
import QuizAttempt from '../models/QuizAttempt.model.js';
import { AppError } from '../utils/AppError.js';
import { assertCourseAccessForManage } from './course.service.js';
import { createNotification } from './notification.service.js';

export const enrollStudentInCourse = async (student, courseId) => {
  const course = await Course.findById(courseId).populate('instructorId', 'name');
  if (!course) {
    throw new AppError('Course not found', 404);
  }

  if (course.status !== 'published') {
    throw new AppError('Cannot enroll in an unpublished course', 400);
  }

  const existing = await Enrollment.findOne({
    studentId: student._id,
    courseId: course._id,
  });

  if (existing) {
    throw new AppError('You are already enrolled in this course', 409);
  }

  const firstLesson = await Lesson.findOne({ courseId: course._id })
    .sort({ order: 1 })
    .select('_id');

  const enrollment = await Enrollment.create({
    studentId: student._id,
    courseId: course._id,
    lastAccessedLessonId: firstLesson?._id || null,
    status: 'active',
    progressPercent: 0,
  });

  await Course.findByIdAndUpdate(course._id, { $inc: { enrollmentCount: 1 } });

  await LearningActivity.create({
    userId: student._id,
    courseId: course._id,
    eventType: 'course_enrolled',
    metadata: { courseTitle: course.title },
  });

  await Promise.all([
    createNotification({
      recipientId: student._id,
      type: 'enrollment',
      title: `Enrolled in ${course.title}`,
      message: 'Your course is unlocked. Start learning or chat with the AI Learning Assistant.',
      link: `/learn/${course._id}`,
    }),
    createNotification({
      recipientId: course.instructorId._id,
      type: 'enrollment',
      title: 'New student enrolled',
      message: `${student.name} enrolled in "${course.title}".`,
      link: `/instructor/courses/${course._id}/students`,
    }),
  ]);

  return enrollment;
};

export const getMyEnrollments = async (studentId) => {
  const enrollments = await Enrollment.find({ studentId })
    .populate({
      path: 'courseId',
      select: 'title slug description category level thumbnail lessonCount estimatedDurationMinutes status instructorId',
      populate: { path: 'instructorId', select: 'name avatar' },
    })
    .populate('lastAccessedLessonId', 'title order')
    .sort({ updatedAt: -1 });

  return enrollments.filter((e) => e.courseId);
};

export const getCourseProgress = async (studentId, courseId) => {
  const enrollment = await Enrollment.findOne({ studentId, courseId })
    .populate('lastAccessedLessonId', 'title order')
    .populate('courseId', 'title lessonCount estimatedDurationMinutes');

  if (!enrollment) {
    throw new AppError('You are not enrolled in this course', 404);
  }

  return enrollment;
};

export const toggleLessonCompletion = async (
  studentId,
  courseId,
  lessonId,
  completed = true
) => {
  const [enrollment, lesson] = await Promise.all([
    Enrollment.findOne({ studentId, courseId }),
    Lesson.findOne({ _id: lessonId, courseId }),
  ]);

  if (!enrollment) {
    throw new AppError('You are not enrolled in this course', 403);
  }

  if (!lesson) {
    throw new AppError('Lesson not found in this course', 404);
  }

  const alreadyDone = enrollment.completedLessons.some((id) => id.equals(lesson._id));

  if (completed && !alreadyDone) {
    enrollment.completedLessons.push(lesson._id);
    await LearningActivity.create({
      userId: studentId,
      courseId,
      lessonId: lesson._id,
      eventType: 'lesson_completed',
      metadata: { lessonTitle: lesson.title },
    });
  } else if (!completed && alreadyDone) {
    enrollment.completedLessons = enrollment.completedLessons.filter(
      (id) => !id.equals(lesson._id)
    );
  }

  enrollment.lastAccessedLessonId = lesson._id;

  const totalLessons = await Lesson.countDocuments({ courseId });
  const percent =
    totalLessons === 0
      ? 0
      : Math.min(100, Math.round((enrollment.completedLessons.length / totalLessons) * 100));

  enrollment.progressPercent = percent;
  if (percent === 100) {
    enrollment.status = 'completed';
    if (!enrollment.completedAt) {
      enrollment.completedAt = new Date();
    }
  } else {
    enrollment.status = 'active';
    enrollment.completedAt = null;
  }

  await enrollment.save();
  return enrollment;
};

export const getCourseStudents = async (courseId, user) => {
  await assertCourseAccessForManage(courseId, user);

  const [enrollments, attempts] = await Promise.all([
    Enrollment.find({ courseId })
      .populate('studentId', 'name email avatar isActive')
      .sort({ enrolledAt: -1 }),
    QuizAttempt.find({ courseId }).select('studentId percentage passed'),
  ]);

  const quizStatsByStudent = new Map();
  for (const attempt of attempts) {
    const key = attempt.studentId.toString();
    const entry = quizStatsByStudent.get(key) || { count: 0, totalPct: 0, passed: 0 };
    entry.count += 1;
    entry.totalPct += attempt.percentage;
    if (attempt.passed) entry.passed += 1;
    quizStatsByStudent.set(key, entry);
  }

  return enrollments
    .filter((e) => e.studentId)
    .map((e) => {
      const stats = quizStatsByStudent.get(e.studentId._id.toString());
      return {
        _id: e._id,
        student: e.studentId,
        status: e.status,
        progressPercent: e.progressPercent,
        completedLessonsCount: e.completedLessons.length,
        enrolledAt: e.enrolledAt,
        completedAt: e.completedAt,
        quizAttemptsCount: stats ? stats.count : 0,
        avgQuizScore: stats ? Math.round(stats.totalPct / stats.count) : null,
      };
    });
};
