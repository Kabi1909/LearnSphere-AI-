import bcrypt from 'bcryptjs';
import User from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/token.util.js';
import { createNotification } from './notification.service.js';
import { deleteFile, uploadFile } from './upload.service.js';

const SALT_ROUNDS = 12;

const issueTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
};

export const registerUser = async ({ name, email, password, role, bio = '' }) => {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const safeRole = role === 'instructor' ? 'instructor' : 'student';
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: safeRole,
    bio,
    lastLoginAt: new Date(),
  });

  const { accessToken, refreshToken } = await issueTokens(user);

  await createNotification({
    recipientId: user._id,
    type: 'system',
    title: 'Welcome to LearnSphere AI!',
    message:
      safeRole === 'instructor'
        ? 'Your instructor studio is ready. Create your first course and try the AI Quiz Generator!'
        : 'Explore courses, track your progress, and chat with the AI Learning Assistant anytime.',
    link: safeRole === 'instructor' ? '/instructor/courses' : '/courses',
  });

  return {
    user: user.toJSON(),
    accessToken,
    refreshToken,
  };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+passwordHash +refreshTokenHash'
  );

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been suspended. Contact an administrator.', 403);
  }

  user.lastLoginAt = new Date();
  const { accessToken, refreshToken } = await issueTokens(user);

  return {
    user: user.toJSON(),
    accessToken,
    refreshToken,
  };
};

export const refreshUserSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError('Refresh token missing', 401, null, 'REFRESH_MISSING');
  }

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401, null, 'REFRESH_INVALID');
  }

  const user = await User.findById(payload.sub).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash) {
    throw new AppError('Session not found. Please log in again.', 401, null, 'SESSION_NOT_FOUND');
  }

  if (!user.isActive) {
    throw new AppError('Your account has been suspended', 403, null, 'ACCOUNT_SUSPENDED');
  }

  const incomingHash = hashToken(refreshToken);
  if (incomingHash !== user.refreshTokenHash) {
    // Possible token reuse: clear stored token
    user.refreshTokenHash = null;
    await user.save({ validateBeforeSave: false });
    throw new AppError('Refresh token is no longer valid', 401, null, 'REFRESH_REVOKED');
  }

  const tokens = await issueTokens(user);

  return {
    user: user.toJSON(),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
};

export const logoutUser = async (userId) => {
  if (!userId) return;
  await User.findByIdAndUpdate(userId, { refreshTokenHash: null });
};

export const updateUserProfile = async (userId, updates, avatarFile) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (updates.name !== undefined) user.name = updates.name;
  if (updates.bio !== undefined) user.bio = updates.bio;

  if (avatarFile) {
    const uploaded = await uploadFile(avatarFile, 'avatars', 'image');
    if (user.avatar?.publicId) {
      await deleteFile(user.avatar.publicId, 'image');
    }
    user.avatar = {
      url: uploaded.url,
      publicId: uploaded.publicId,
    };
  }

  await user.save();
  return user.toJSON();
};

export const changeUserPassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const matches = await user.comparePassword(currentPassword);
  if (!matches) {
    throw new AppError('Current password is incorrect', 400);
  }

  user.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await user.save();
};
