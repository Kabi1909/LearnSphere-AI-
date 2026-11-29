import * as analyticsService from '../services/analytics.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAdminAnalytics = asyncHandler(async (_req, res) => {
  const data = await analyticsService.getAdminAnalytics();
  return sendSuccess(res, {
    message: 'Platform analytics fetched',
    data,
  });
});

export const getInstructorAnalytics = asyncHandler(async (req, res) => {
  const data = await analyticsService.getInstructorAnalytics(req.user._id);
  return sendSuccess(res, {
    message: 'Instructor analytics fetched',
    data,
  });
});

export const getStudentAnalytics = asyncHandler(async (req, res) => {
  const data = await analyticsService.getStudentAnalytics(req.user._id);
  return sendSuccess(res, {
    message: 'Student analytics fetched',
    data,
  });
});
