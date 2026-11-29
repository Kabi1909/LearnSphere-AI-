import Course from '../models/Course.model.js';
import Enrollment from '../models/Enrollment.model.js';
import QuizAttempt from '../models/QuizAttempt.model.js';
import User from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listUsers = asyncHandler(async (req, res) => {
  const { search = '', role = 'all', status = 'all', page = 1, limit = 15 } = req.query;
  const filter = {};

  if (role !== 'all') filter.role = role;
  if (status === 'active') filter.isActive = true;
  if (status === 'suspended') filter.isActive = false;

  if (search) {
    const safeRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: safeRegex }, { email: safeRegex }];
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Users fetched',
    data: { users },
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const [coursesCreated, enrollmentsCount, quizAttemptsCount] = await Promise.all([
    Course.countDocuments({ instructorId: user._id }),
    Enrollment.countDocuments({ studentId: user._id }),
    QuizAttempt.countDocuments({ studentId: user._id }),
  ]);

  return sendSuccess(res, {
    message: 'User details fetched',
    data: {
      user,
      summary: { coursesCreated, enrollmentsCount, quizAttemptsCount },
    },
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (req.user._id.equals(userId) && req.body.role !== 'admin') {
    throw new AppError('You cannot remove your own admin role', 400);
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { role: req.body.role },
    { new: true }
  );

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return sendSuccess(res, {
    message: 'User role updated',
    data: { user },
  });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (req.user._id.equals(userId) && !req.body.isActive) {
    throw new AppError('You cannot suspend your own account', 400);
  }

  const update = { isActive: req.body.isActive };
  if (!req.body.isActive) {
    update.refreshTokenHash = null;
  }

  const user = await User.findByIdAndUpdate(userId, update, { new: true });
  if (!user) {
    throw new AppError('User not found', 404);
  }

  return sendSuccess(res, {
    message: req.body.isActive ? 'User activated' : 'User suspended',
    data: { user },
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (req.user._id.equals(userId)) {
    throw new AppError('You cannot delete your own account', 400);
  }

  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  return sendSuccess(res, {
    message: 'User deleted successfully',
  });
});
