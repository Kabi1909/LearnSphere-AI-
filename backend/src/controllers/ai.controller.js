import * as aiService from '../services/ai.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listSessions = asyncHandler(async (req, res) => {
  const sessions = await aiService.listSessions(req.user._id);
  return sendSuccess(res, {
    message: 'AI chat sessions fetched',
    data: { sessions },
  });
});

export const createSession = asyncHandler(async (req, res) => {
  const session = await aiService.createSession(req.user, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'AI chat session created',
    data: { session },
  });
});

export const getSession = asyncHandler(async (req, res) => {
  const session = await aiService.getSessionById(req.params.sessionId, req.user._id);
  return sendSuccess(res, {
    message: 'AI chat session fetched',
    data: { session },
  });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const result = await aiService.sendSessionMessage(
    req.params.sessionId,
    req.user,
    req.body
  );
  return sendSuccess(res, {
    message: 'AI response generated',
    data: result,
  });
});

export const deleteSession = asyncHandler(async (req, res) => {
  await aiService.deleteSession(req.params.sessionId, req.user._id);
  return sendSuccess(res, {
    message: 'AI chat session deleted',
  });
});

export const generateQuiz = asyncHandler(async (req, res) => {
  const result = await aiService.generateQuizDraft(req.user, req.body);
  return sendSuccess(res, {
    statusCode: req.body.saveAsDraft ? 201 : 200,
    message: 'AI quiz generated successfully',
    data: result,
  });
});

export const summarizeLesson = asyncHandler(async (req, res) => {
  const result = await aiService.summarizeLesson(req.user, req.body.lessonId);
  return sendSuccess(res, {
    message: 'Lesson summary generated',
    data: result,
  });
});
