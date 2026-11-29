import Course from '../models/Course.model.js';
import Enrollment from '../models/Enrollment.model.js';
import Lesson from '../models/Lesson.model.js';
import { AppError } from '../utils/AppError.js';
import { assertCourseAccessForManage } from './course.service.js';
import { deleteFile, uploadFile } from './upload.service.js';

export const syncCourseLessonStats = async (courseId) => {
  const lessons = await Lesson.find({ courseId }).select('video.durationMinutes');
  const lessonCount = lessons.length;
  const estimatedDurationMinutes = lessons.reduce(
    (sum, lesson) => sum + (Number(lesson.video?.durationMinutes) || 0),
    0
  );

  await Course.findByIdAndUpdate(courseId, {
    lessonCount,
    estimatedDurationMinutes,
  });
};

const verifyLessonReadAccess = async (courseId, user, allowPreview = false) => {
  const course = await Course.findById(courseId);
  if (!course) {
    throw new AppError('Course not found', 404);
  }

  const isOwnerOrAdmin =
    user && (user.role === 'admin' || course.instructorId.equals(user._id));

  if (isOwnerOrAdmin) {
    return { course, isOwnerOrAdmin: true, enrollment: null };
  }

  if (course.status !== 'published') {
    throw new AppError('Course is not published', 403);
  }

  let enrollment = null;
  if (user) {
    enrollment = await Enrollment.findOne({
      studentId: user._id,
      courseId: course._id,
      status: { $in: ['active', 'completed'] },
    });
  }

  if (!enrollment && !allowPreview) {
    throw new AppError('Please enroll in this course to access its lessons', 403);
  }

  return { course, isOwnerOrAdmin: false, enrollment };
};

export const getCourseLessons = async (courseId, user) => {
  await verifyLessonReadAccess(courseId, user, false);
  return Lesson.find({ courseId }).sort({ order: 1 });
};

export const getLessonById = async (lessonId, user) => {
  const lesson = await Lesson.findById(lessonId);
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }

  const { enrollment } = await verifyLessonReadAccess(
    lesson.courseId,
    user,
    lesson.isPreview
  );

  if (enrollment) {
    enrollment.lastAccessedLessonId = lesson._id;
    await enrollment.save();
  }

  return lesson;
};

export const createLesson = async (courseId, user, data, files = {}) => {
  await assertCourseAccessForManage(courseId, user);

  let order = data.order;
  if (!order) {
    const lastLesson = await Lesson.findOne({ courseId }).sort({ order: -1 }).select('order');
    order = lastLesson ? lastLesson.order + 1 : 1;
  }

  const lessonPayload = {
    courseId,
    moduleTitle: data.moduleTitle || 'General',
    title: data.title,
    order,
    contentType: data.contentType || 'article',
    content: data.content || '',
    isPreview: Boolean(data.isPreview),
    video: {
      url: data.videoUrl || '',
      publicId: '',
      durationMinutes: Number(data.durationMinutes) || 0,
    },
    materials: [],
  };

  const videoFile = files?.video?.[0];
  if (videoFile) {
    const uploadedVideo = await uploadFile(videoFile, 'videos', 'video');
    lessonPayload.video.url = uploadedVideo.url;
    lessonPayload.video.publicId = uploadedVideo.publicId;
  }

  const materialFiles = files?.materials || [];
  for (const file of materialFiles) {
    const uploadedMat = await uploadFile(file, 'materials', 'raw');
    lessonPayload.materials.push({
      title: file.originalname || 'Course Material',
      url: uploadedMat.url,
      publicId: uploadedMat.publicId,
      fileType: file.mimetype,
      fileSize: uploadedMat.fileSize,
    });
  }

  const lesson = await Lesson.create(lessonPayload);
  await syncCourseLessonStats(courseId);
  return lesson;
};

export const updateLesson = async (lessonId, user, data, files = {}) => {
  const lesson = await Lesson.findById(lessonId);
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }

  await assertCourseAccessForManage(lesson.courseId, user);

  if (data.moduleTitle !== undefined) lesson.moduleTitle = data.moduleTitle;
  if (data.title !== undefined) lesson.title = data.title;
  if (data.order !== undefined) lesson.order = data.order;
  if (data.contentType !== undefined) lesson.contentType = data.contentType;
  if (data.content !== undefined) lesson.content = data.content;
  if (data.isPreview !== undefined) lesson.isPreview = data.isPreview;

  if (data.durationMinutes !== undefined) {
    lesson.video.durationMinutes = Number(data.durationMinutes) || 0;
  }

  if (data.videoUrl !== undefined) {
    if (lesson.video?.publicId && data.videoUrl !== lesson.video.url) {
      await deleteFile(lesson.video.publicId, 'video');
      lesson.video.publicId = '';
    }
    lesson.video.url = data.videoUrl;
  }

  const videoFile = files?.video?.[0];
  if (videoFile) {
    const uploadedVideo = await uploadFile(videoFile, 'videos', 'video');
    if (lesson.video?.publicId) {
      await deleteFile(lesson.video.publicId, 'video');
    }
    lesson.video.url = uploadedVideo.url;
    lesson.video.publicId = uploadedVideo.publicId;
  }

  await lesson.save();
  await syncCourseLessonStats(lesson.courseId);
  return lesson;
};

export const reorderLessons = async (courseId, user, lessonIds) => {
  await assertCourseAccessForManage(courseId, user);

  const lessons = await Lesson.find({ courseId });
  const existingIds = new Set(lessons.map((l) => l._id.toString()));

  for (const id of lessonIds) {
    if (!existingIds.has(id.toString())) {
      throw new AppError(`Lesson ${id} does not belong to this course`, 400);
    }
  }

  const ops = lessonIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id, courseId },
      update: { $set: { order: index + 1 } },
    },
  }));

  await Lesson.bulkWrite(ops);
  return Lesson.find({ courseId }).sort({ order: 1 });
};

export const addLessonMaterial = async (lessonId, user, file, customTitle) => {
  if (!file) {
    throw new AppError('Please attach a file to upload', 400);
  }

  const lesson = await Lesson.findById(lessonId);
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }

  await assertCourseAccessForManage(lesson.courseId, user);

  const uploaded = await uploadFile(file, 'materials', 'raw');
  lesson.materials.push({
    title: customTitle?.trim() || file.originalname || 'Attachment',
    url: uploaded.url,
    publicId: uploaded.publicId,
    fileType: file.mimetype,
    fileSize: uploaded.fileSize,
  });

  await lesson.save();
  return lesson;
};

export const removeLessonMaterial = async (lessonId, materialId, user) => {
  const lesson = await Lesson.findById(lessonId);
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }

  await assertCourseAccessForManage(lesson.courseId, user);

  const material = lesson.materials.id(materialId);
  if (!material) {
    throw new AppError('Material not found', 404);
  }

  if (material.publicId) {
    await deleteFile(material.publicId, 'raw');
  }

  material.deleteOne();
  await lesson.save();
  return lesson;
};

export const deleteLesson = async (lessonId, user) => {
  const lesson = await Lesson.findById(lessonId);
  if (!lesson) {
    throw new AppError('Lesson not found', 404);
  }

  await assertCourseAccessForManage(lesson.courseId, user);

  if (lesson.video?.publicId) {
    await deleteFile(lesson.video.publicId, 'video');
  }
  for (const mat of lesson.materials || []) {
    if (mat.publicId) {
      await deleteFile(mat.publicId, 'raw');
    }
  }

  const courseId = lesson.courseId;
  await Lesson.deleteOne({ _id: lessonId });

  // Re-normalize remaining lesson orders and recalculate affected enrollments
  const remainingLessons = await Lesson.find({ courseId }).sort({ order: 1 });
  if (remainingLessons.length > 0) {
    await Lesson.bulkWrite(
      remainingLessons.map((item, idx) => ({
        updateOne: {
          filter: { _id: item._id },
          update: { $set: { order: idx + 1 } },
        },
      }))
    );
  }

  const enrollments = await Enrollment.find({ courseId });
  for (const enrollment of enrollments) {
    enrollment.completedLessons = enrollment.completedLessons.filter(
      (id) => !id.equals(lessonId)
    );
    if (enrollment.lastAccessedLessonId?.equals(lessonId)) {
      enrollment.lastAccessedLessonId = remainingLessons[0]?._id || null;
    }
    const total = remainingLessons.length;
    enrollment.progressPercent =
      total === 0 ? 0 : Math.min(100, Math.round((enrollment.completedLessons.length / total) * 100));
    if (enrollment.progressPercent < 100 && enrollment.status === 'completed') {
      enrollment.status = 'active';
      enrollment.completedAt = null;
    }
    await enrollment.save();
  }

  await syncCourseLessonStats(courseId);
};
