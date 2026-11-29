import AIChatSession from '../models/AIChatSession.model.js';
import Course from '../models/Course.model.js';
import Enrollment from '../models/Enrollment.model.js';
import LearningActivity from '../models/LearningActivity.model.js';
import Lesson from '../models/Lesson.model.js';
import Quiz from '../models/Quiz.model.js';
import QuizAttempt from '../models/QuizAttempt.model.js';
import { AppError } from '../utils/AppError.js';
import { deleteFile, uploadFile } from './upload.service.js';

export const assertCourseAccessForManage = async (courseId, user) => {
  const course = await Course.findById(courseId);
  if (!course) {
    throw new AppError('Course not found', 404);
  }

  if (user.role !== 'admin' && !course.instructorId.equals(user._id)) {
    throw new AppError('You do not have permission to manage this course', 403);
  }

  return course;
};

export const listCourses = async (query, currentUser = null) => {
  const {
    search = '',
    category = '',
    level = '',
    status = '',
    sort = 'newest',
    page = 1,
    limit = 12,
  } = query;

  const filter = {};

  if (currentUser?.role === 'admin') {
    if (status && status !== 'all') {
      filter.status = status;
    }
  } else {
    filter.status = 'published';
  }

  if (category && category !== 'all') {
    filter.category = new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  }

  if (level && level !== 'all') {
    filter.level = level;
  }

  if (search) {
    const safeRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: safeRegex },
      { description: safeRegex },
      { category: safeRegex },
      { tags: safeRegex },
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    popular: { enrollmentCount: -1, createdAt: -1 },
    title: { title: 1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const skip = (page - 1) * limit;

  const [courses, total, categories] = await Promise.all([
    Course.find(filter)
      .populate('instructorId', 'name avatar bio')
      .sort(sortOrder)
      .skip(skip)
      .limit(limit),
    Course.countDocuments(filter),
    Course.distinct('category', currentUser?.role === 'admin' ? {} : { status: 'published' }),
  ]);

  return {
    courses,
    categories: categories.filter(Boolean).sort(),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const listInstructorCourses = async (instructorId) => {
  return Course.find({ instructorId })
    .populate('instructorId', 'name avatar')
    .sort({ updatedAt: -1 });
};

export const getCourseDetail = async (courseId, currentUser = null) => {
  const course = await Course.findById(courseId).populate('instructorId', 'name email avatar bio');
  if (!course) {
    throw new AppError('Course not found', 404);
  }

  const isOwnerOrAdmin =
    currentUser &&
    (currentUser.role === 'admin' || course.instructorId._id.equals(currentUser._id));

  if (course.status !== 'published' && !isOwnerOrAdmin) {
    throw new AppError('Course not found or not published yet', 404);
  }

  let enrollment = null;
  if (currentUser && currentUser.role === 'student') {
    enrollment = await Enrollment.findOne({
      studentId: currentUser._id,
      courseId: course._id,
    });
  }

  const lessons = await Lesson.find({ courseId: course._id })
    .select('moduleTitle title order contentType video.durationMinutes isPreview materials')
    .sort({ order: 1 });

  const hasFullAccess = Boolean(isOwnerOrAdmin || enrollment);

  const syllabus = lessons.map((lesson) => ({
    _id: lesson._id,
    moduleTitle: lesson.moduleTitle,
    title: lesson.title,
    order: lesson.order,
    contentType: lesson.contentType,
    durationMinutes: lesson.video?.durationMinutes || 0,
    materialCount: lesson.materials?.length || 0,
    isPreview: lesson.isPreview,
    isLocked: !hasFullAccess && !lesson.isPreview,
  }));

  return {
    course,
    syllabus,
    enrollment,
    isEnrolled: Boolean(enrollment),
  };
};

export const createCourse = async (user, data, thumbnailFile) => {
  const courseData = {
    title: data.title,
    description: data.description,
    category: data.category,
    level: data.level,
    tags: data.tags || [],
    status: data.status || 'draft',
    instructorId: user._id,
  };

  if (thumbnailFile) {
    const uploaded = await uploadFile(thumbnailFile, 'thumbnails', 'image');
    courseData.thumbnail = {
      url: uploaded.url,
      publicId: uploaded.publicId,
    };
  }

  const course = await Course.create(courseData);
  await course.populate('instructorId', 'name avatar bio');
  return course;
};

export const updateCourse = async (courseId, user, data, thumbnailFile) => {
  const course = await assertCourseAccessForManage(courseId, user);

  const allowedFields = ['title', 'description', 'category', 'level', 'tags', 'status'];
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      course[field] = data[field];
    }
  }

  if (thumbnailFile) {
    const uploaded = await uploadFile(thumbnailFile, 'thumbnails', 'image');
    if (course.thumbnail?.publicId) {
      await deleteFile(course.thumbnail.publicId, 'image');
    }
    course.thumbnail = {
      url: uploaded.url,
      publicId: uploaded.publicId,
    };
  }

  await course.save();
  await course.populate('instructorId', 'name avatar bio');
  return course;
};

export const updateCourseStatus = async (courseId, user, status) => {
  const course = await assertCourseAccessForManage(courseId, user);
  course.status = status;
  await course.save();
  await course.populate('instructorId', 'name avatar bio');
  return course;
};

export const deleteCourse = async (courseId, user) => {
  const course = await assertCourseAccessForManage(courseId, user);

  // Clean up stored assets for thumbnail and lessons
  if (course.thumbnail?.publicId) {
    await deleteFile(course.thumbnail.publicId, 'image');
  }

  const lessons = await Lesson.find({ courseId: course._id });
  for (const lesson of lessons) {
    if (lesson.video?.publicId) {
      await deleteFile(lesson.video.publicId, 'video');
    }
    for (const mat of lesson.materials || []) {
      if (mat.publicId) {
        await deleteFile(mat.publicId, 'raw');
      }
    }
  }

  await Promise.all([
    Lesson.deleteMany({ courseId: course._id }),
    Quiz.deleteMany({ courseId: course._id }),
    QuizAttempt.deleteMany({ courseId: course._id }),
    Enrollment.deleteMany({ courseId: course._id }),
    LearningActivity.deleteMany({ courseId: course._id }),
    AIChatSession.deleteMany({ courseId: course._id }),
    Course.deleteOne({ _id: course._id }),
  ]);
};
