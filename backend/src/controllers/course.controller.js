import * as courseService from '../services/course.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listCourses = asyncHandler(async (req, res) => {
  const { courses, categories, meta } = await courseService.listCourses(
    req.query,
    req.user
  );
  return sendSuccess(res, {
    message: 'Courses fetched',
    data: { courses, categories },
    meta,
  });
});

export const listMyCourses = asyncHandler(async (req, res) => {
  const courses = await courseService.listInstructorCourses(req.user._id);
  return sendSuccess(res, {
    message: 'Instructor courses fetched',
    data: { courses },
  });
});

export const getCourseDetail = asyncHandler(async (req, res) => {
  const result = await courseService.getCourseDetail(req.params.courseId, req.user);
  return sendSuccess(res, {
    message: 'Course details fetched',
    data: result,
  });
});

export const createCourse = asyncHandler(async (req, res) => {
  const course = await courseService.createCourse(req.user, req.body, req.file);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Course created successfully',
    data: { course },
  });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await courseService.updateCourse(
    req.params.courseId,
    req.user,
    req.body,
    req.file
  );
  return sendSuccess(res, {
    message: 'Course updated successfully',
    data: { course },
  });
});

export const updateCourseStatus = asyncHandler(async (req, res) => {
  const course = await courseService.updateCourseStatus(
    req.params.courseId,
    req.user,
    req.body.status
  );
  return sendSuccess(res, {
    message: `Course marked as ${course.status}`,
    data: { course },
  });
});

export const deleteCourse = asyncHandler(async (req, res) => {
  await courseService.deleteCourse(req.params.courseId, req.user);
  return sendSuccess(res, {
    message: 'Course deleted successfully',
  });
});
