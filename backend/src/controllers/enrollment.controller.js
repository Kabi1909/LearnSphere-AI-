import * as enrollmentService from '../services/enrollment.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const enrollInCourse = asyncHandler(async (req, res) => {
  const enrollment = await enrollmentService.enrollStudentInCourse(
    req.user,
    req.params.courseId
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Enrolled in course successfully',
    data: { enrollment },
  });
});

export const getMyEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await enrollmentService.getMyEnrollments(req.user._id);
  return sendSuccess(res, {
    message: 'Enrollments fetched',
    data: { enrollments },
  });
});

export const getCourseProgress = asyncHandler(async (req, res) => {
  const enrollment = await enrollmentService.getCourseProgress(
    req.user._id,
    req.params.courseId
  );
  return sendSuccess(res, {
    message: 'Progress fetched',
    data: { enrollment },
  });
});

export const toggleLessonComplete = asyncHandler(async (req, res) => {
  const completed = req.body?.completed !== undefined ? Boolean(req.body.completed) : true;
  const enrollment = await enrollmentService.toggleLessonCompletion(
    req.user._id,
    req.params.courseId,
    req.params.lessonId,
    completed
  );
  return sendSuccess(res, {
    message: completed ? 'Lesson marked as completed' : 'Lesson marked as incomplete',
    data: { enrollment },
  });
});

export const getCourseStudents = asyncHandler(async (req, res) => {
  const students = await enrollmentService.getCourseStudents(
    req.params.courseId,
    req.user
  );
  return sendSuccess(res, {
    message: 'Enrolled students fetched',
    data: { students },
  });
});
