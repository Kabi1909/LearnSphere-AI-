import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getRefreshCookieOptions, verifyRefreshToken } from '../utils/token.util.js';

export const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.registerUser(req.body);
  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Registration successful',
    data: { user, accessToken },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);
  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
  return sendSuccess(res, {
    message: 'Login successful',
    data: { user, accessToken },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.refreshToken;
  const { user, accessToken, refreshToken } = await authService.refreshUserSession(incomingToken);
  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
  return sendSuccess(res, {
    message: 'Session refreshed',
    data: { user, accessToken },
  });
});

export const logout = asyncHandler(async (req, res) => {
  let userId = req.user?._id;
  if (!userId && req.cookies?.refreshToken) {
    try {
      const payload = verifyRefreshToken(req.cookies.refreshToken);
      userId = payload.sub;
    } catch {
      // ignore invalid refresh cookie on logout
    }
  }
  await authService.logoutUser(userId);
  res.clearCookie('refreshToken', {
    ...getRefreshCookieOptions(),
    maxAge: undefined,
  });
  return sendSuccess(res, {
    message: 'Logged out successfully',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Profile fetched',
    data: { user: req.user },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await authService.updateUserProfile(req.user._id, req.body, req.file);
  return sendSuccess(res, {
    message: 'Profile updated successfully',
    data: { user },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changeUserPassword(req.user._id, req.body);
  return sendSuccess(res, {
    message: 'Password changed successfully',
  });
});
