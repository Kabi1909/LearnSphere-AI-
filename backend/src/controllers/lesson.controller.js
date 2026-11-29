import * as lessonService from '../services/lesson.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCourseLessons = asyncHandler(async (req, res) => {
  const lessons = await lessonService.getCourseLessons(req.params.courseId, req.user);
  return sendSuccess(res, {
    message: 'Lessons fetched',
    data: { lessons },
  });
});

export const getLessonById = asyncHandler(async (req, res) => {
  const lesson = await lessonService.getLessonById(req.params.lessonId, req.user);
  return sendSuccess(res, {
    message: 'Lesson fetched',
    data: { lesson },
  });
});

export const createLesson = asyncHandler(async (req, res) => {
  const lesson = await lessonService.createLesson(
    req.params.courseId,
    req.user,
    req.body,
    req.files
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Lesson created successfully',
    data: { lesson },
  });
});

export const updateLesson = asyncHandler(async (req, res) => {
  const lesson = await lessonService.updateLesson(
    req.params.lessonId,
    req.user,
    req.body,
    req.files
  );
  return sendSuccess(res, {
    message: 'Lesson updated successfully',
    data: { lesson },
  });
});

export const reorderLessons = asyncHandler(async (req, res) => {
  const lessons = await lessonService.reorderLessons(
    req.params.courseId,
    req.user,
    req.body.lessonIds
  );
  return sendSuccess(res, {
    message: 'Lessons reordered',
    data: { lessons },
  });
});

export const addMaterial = asyncHandler(async (req, res) => {
  const lesson = await lessonService.addLessonMaterial(
    req.params.lessonId,
    req.user,
    req.file,
    req.body?.title
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Material uploaded',
    data: { lesson },
  });
});

export const removeMaterial = asyncHandler(async (req, res) => {
  const lesson = await lessonService.removeLessonMaterial(
    req.params.lessonId,
    req.params.materialId,
    req.user
  );
  return sendSuccess(res, {
    message: 'Material deleted',
    data: { lesson },
  });
});

export const deleteLesson = asyncHandler(async (req, res) => {
  await lessonService.deleteLesson(req.params.lessonId, req.user);
  return sendSuccess(res, {
    message: 'Lesson deleted successfully',
  });
});
