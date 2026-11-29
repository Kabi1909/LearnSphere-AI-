import AIChatSession from '../models/AIChatSession.model.js';
import Course from '../models/Course.model.js';
import Enrollment from '../models/Enrollment.model.js';
import LearningActivity from '../models/LearningActivity.model.js';
import Quiz from '../models/Quiz.model.js';
import QuizAttempt from '../models/QuizAttempt.model.js';
import User from '../models/User.model.js';

const buildDateRange = (days) => {
  const dates = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
};

const aggregateDailyActivities = async (matchFilter, days) => {
  const startDate = new Date();
  startDate.setUTCHours(0, 0, 0, 0);
  startDate.setUTCDate(startDate.getUTCDate() - (days - 1));

  const rows = await LearningActivity.aggregate([
    {
      $match: {
        ...matchFilter,
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          eventType: '$eventType',
        },
        count: { $sum: 1 },
      },
    },
  ]);

  const map = new Map();
  for (const r of rows) {
    const dateKey = r._id.date;
    if (!map.has(dateKey)) {
      map.set(dateKey, {
        date: dateKey,
        enrollments: 0,
        lessonsCompleted: 0,
        quizzesSubmitted: 0,
        aiChats: 0,
      });
    }
    const entry = map.get(dateKey);
    if (r._id.eventType === 'course_enrolled') entry.enrollments = r.count;
    if (r._id.eventType === 'lesson_completed') entry.lessonsCompleted = r.count;
    if (r._id.eventType === 'quiz_submitted') entry.quizzesSubmitted = r.count;
    if (r._id.eventType === 'ai_chat_message') entry.aiChats = r.count;
  }

  return buildDateRange(days).map(
    (date) =>
      map.get(date) || {
        date,
        enrollments: 0,
        lessonsCompleted: 0,
        quizzesSubmitted: 0,
        aiChats: 0,
      }
  );
};

export const getAdminAnalytics = async () => {
  const [
    roleStats,
    activeStats,
    courseStatusStats,
    categoryStats,
    enrollmentStats,
    quizCount,
    attemptStats,
    aiSessionCount,
    activityTrend,
    topCourses,
  ] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    User.aggregate([{ $group: { _id: '$isActive', count: { $sum: 1 } } }]),
    Course.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Course.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, enrollments: { $sum: '$enrollmentCount' } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    Enrollment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Quiz.countDocuments(),
    QuizAttempt.aggregate([
      {
        $group: {
          _id: null,
          totalAttempts: { $sum: 1 },
          avgPercentage: { $avg: '$percentage' },
          passedCount: { $sum: { $cond: ['$passed', 1, 0] } },
        },
      },
    ]),
    AIChatSession.countDocuments(),
    aggregateDailyActivities({}, 30),
    Course.find({ status: 'published' })
      .populate('instructorId', 'name')
      .sort({ enrollmentCount: -1 })
      .limit(5)
      .select('title category level enrollmentCount lessonCount instructorId'),
  ]);

  const toMap = (arr) =>
    arr.reduce((acc, cur) => {
      acc[String(cur._id)] = cur.count;
      return acc;
    }, {});

  const roles = toMap(roleStats);
  const activeMap = toMap(activeStats);
  const courseStatuses = toMap(courseStatusStats);
  const enrollmentsByStatus = toMap(enrollmentStats);
  const attemptSummary = attemptStats[0] || {
    totalAttempts: 0,
    avgPercentage: 0,
    passedCount: 0,
  };

  const totalUsers = (roles.admin || 0) + (roles.instructor || 0) + (roles.student || 0);
  const totalCourses =
    (courseStatuses.draft || 0) +
    (courseStatuses.published || 0) +
    (courseStatuses.archived || 0);
  const totalEnrollments =
    (enrollmentsByStatus.active || 0) +
    (enrollmentsByStatus.completed || 0) +
    (enrollmentsByStatus.dropped || 0);

  return {
    kpis: {
      totalUsers,
      activeUsers: activeMap.true || 0,
      suspendedUsers: activeMap.false || 0,
      totalCourses,
      publishedCourses: courseStatuses.published || 0,
      totalEnrollments,
      completedEnrollments: enrollmentsByStatus.completed || 0,
      totalQuizzes: quizCount,
      totalQuizAttempts: attemptSummary.totalAttempts,
      avgQuizScore: Math.round(attemptSummary.avgPercentage || 0),
      quizPassRate:
        attemptSummary.totalAttempts > 0
          ? Math.round((attemptSummary.passedCount / attemptSummary.totalAttempts) * 100)
          : 0,
      totalAISessions: aiSessionCount,
    },
    usersByRole: [
      { name: 'Students', value: roles.student || 0 },
      { name: 'Instructors', value: roles.instructor || 0 },
      { name: 'Admins', value: roles.admin || 0 },
    ],
    coursesByCategory: categoryStats.map((c) => ({
      category: c._id || 'Uncategorized',
      courses: c.count,
      enrollments: c.enrollments,
    })),
    activityTrend,
    topCourses,
  };
};

export const getInstructorAnalytics = async (instructorId) => {
  const courses = await Course.find({ instructorId })
    .select('title status enrollmentCount lessonCount category level')
    .sort({ createdAt: -1 });

  const courseIds = courses.map((c) => c._id);

  if (courseIds.length === 0) {
    return {
      kpis: {
        totalCourses: 0,
        publishedCourses: 0,
        totalEnrollments: 0,
        uniqueStudents: 0,
        avgCompletionRate: 0,
        avgQuizScore: 0,
        totalQuizzes: 0,
      },
      coursePerformance: [],
      activityTrend: buildDateRange(14).map((date) => ({
        date,
        enrollments: 0,
        lessonsCompleted: 0,
        quizzesSubmitted: 0,
        aiChats: 0,
      })),
      recentAttempts: [],
    };
  }

  const [
    enrollmentAgg,
    uniqueStudentsList,
    quizCount,
    quizAgg,
    activityTrend,
    recentAttempts,
  ] = await Promise.all([
    Enrollment.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      {
        $group: {
          _id: '$courseId',
          enrollments: { $sum: 1 },
          avgProgress: { $avg: '$progressPercent' },
          completedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
    ]),
    Enrollment.distinct('studentId', { courseId: { $in: courseIds } }),
    Quiz.countDocuments({ courseId: { $in: courseIds } }),
    QuizAttempt.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      {
        $group: {
          _id: '$courseId',
          attempts: { $sum: 1 },
          avgScore: { $avg: '$percentage' },
        },
      },
    ]),
    aggregateDailyActivities({ courseId: { $in: courseIds } }, 14),
    QuizAttempt.find({ courseId: { $in: courseIds } })
      .populate('studentId', 'name email')
      .populate('quizId', 'title')
      .populate('courseId', 'title')
      .sort({ submittedAt: -1 })
      .limit(8),
  ]);

  const enrollMap = new Map(enrollmentAgg.map((e) => [e._id.toString(), e]));
  const quizMap = new Map(quizAgg.map((q) => [q._id.toString(), q]));

  let totalEnrollments = 0;
  let progressSum = 0;
  let totalQuizAttempts = 0;
  let weightedQuizSum = 0;

  const coursePerformance = courses.map((course) => {
    const id = course._id.toString();
    const e = enrollMap.get(id);
    const q = quizMap.get(id);

    const enrollments = e ? e.enrollments : 0;
    const avgProgress = e ? Math.round(e.avgProgress || 0) : 0;
    const avgQuizScore = q ? Math.round(q.avgScore || 0) : 0;

    totalEnrollments += enrollments;
    if (e) progressSum += avgProgress * enrollments;
    if (q) {
      totalQuizAttempts += q.attempts;
      weightedQuizSum += (q.avgScore || 0) * q.attempts;
    }

    return {
      courseId: course._id,
      courseTitle:
        course.title.length > 26 ? `${course.title.slice(0, 24)}...` : course.title,
      fullTitle: course.title,
      status: course.status,
      enrollments,
      avgProgress,
      avgQuizScore,
    };
  });

  return {
    kpis: {
      totalCourses: courses.length,
      publishedCourses: courses.filter((c) => c.status === 'published').length,
      totalEnrollments,
      uniqueStudents: uniqueStudentsList.length,
      avgCompletionRate:
        totalEnrollments > 0 ? Math.round(progressSum / totalEnrollments) : 0,
      avgQuizScore:
        totalQuizAttempts > 0 ? Math.round(weightedQuizSum / totalQuizAttempts) : 0,
      totalQuizzes: quizCount,
    },
    coursePerformance,
    activityTrend,
    recentAttempts,
  };
};

export const getStudentAnalytics = async (studentId) => {
  const [enrollments, attempts, activityTrend] = await Promise.all([
    Enrollment.find({ studentId })
      .populate('courseId', 'title category level lessonCount thumbnail')
      .sort({ updatedAt: -1 }),
    QuizAttempt.find({ studentId })
      .populate('quizId', 'title')
      .populate('courseId', 'title')
      .sort({ submittedAt: -1 }),
    aggregateDailyActivities({ userId: studentId }, 14),
  ]);

  const validEnrollments = enrollments.filter((e) => e.courseId);
  const completedCourses = validEnrollments.filter((e) => e.status === 'completed').length;
  const lessonsCompleted = validEnrollments.reduce(
    (sum, e) => sum + (e.completedLessons?.length || 0),
    0
  );

  const avgQuizScore =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / attempts.length
        )
      : 0;

  const courseProgress = validEnrollments.map((e) => ({
    courseId: e.courseId._id,
    courseTitle:
      e.courseId.title.length > 24
        ? `${e.courseId.title.slice(0, 22)}...`
        : e.courseId.title,
    fullTitle: e.courseId.title,
    progressPercent: e.progressPercent,
    completedLessons: e.completedLessons.length,
    totalLessons: e.courseId.lessonCount || 0,
    status: e.status,
  }));

  return {
    kpis: {
      enrolledCourses: validEnrollments.length,
      completedCourses,
      inProgressCourses: validEnrollments.length - completedCourses,
      lessonsCompleted,
      quizzesAttempted: attempts.length,
      avgQuizScore,
      passedQuizzes: attempts.filter((a) => a.passed).length,
    },
    courseProgress,
    activityTrend,
    recentAttempts: attempts.slice(0, 6),
  };
};
