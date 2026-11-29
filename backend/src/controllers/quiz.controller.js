import * as quizService from '../services/quiz.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCourseQuizzes = asyncHandler(async (req, res) => {
  const quizzes = await quizService.getCourseQuizzes(req.params.courseId, req.user);
  return sendSuccess(res, {
    message: 'Quizzes fetched',
    data: { quizzes },
  });
});

export const createQuiz = asyncHandler(async (req, res) => {
  const quiz = await quizService.createQuiz(req.params.courseId, req.user, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Quiz created successfully',
    data: { quiz },
  });
});

export const getQuizById = asyncHandler(async (req, res) => {
  const quiz = await quizService.getQuizById(req.params.quizId, req.user);
  return sendSuccess(res, {
    message: 'Quiz fetched',
    data: { quiz },
  });
});

export const updateQuiz = asyncHandler(async (req, res) => {
  const quiz = await quizService.updateQuiz(req.params.quizId, req.user, req.body);
  return sendSuccess(res, {
    message: 'Quiz updated successfully',
    data: { quiz },
  });
});

export const deleteQuiz = asyncHandler(async (req, res) => {
  await quizService.deleteQuiz(req.params.quizId, req.user);
  return sendSuccess(res, {
    message: 'Quiz deleted successfully',
  });
});

export const submitQuiz = asyncHandler(async (req, res) => {
  const result = await quizService.submitQuizAttempt(
    req.params.quizId,
    req.user,
    req.body
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Quiz graded successfully',
    data: result,
  });
});

export const getMyQuizAttempts = asyncHandler(async (req, res) => {
  const result = await quizService.getMyQuizAttempts(
    req.params.quizId,
    req.user._id
  );
  return sendSuccess(res, {
    message: 'Quiz attempts fetched',
    data: result,
  });
});

export const getAllQuizAttempts = asyncHandler(async (req, res) => {
  const result = await quizService.getAllQuizAttempts(req.params.quizId, req.user);
  return sendSuccess(res, {
    message: 'All student attempts fetched',
    data: result,
  });
});
