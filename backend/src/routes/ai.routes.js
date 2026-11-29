import { Router } from 'express';
import * as aiController from '../controllers/ai.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { aiLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createSessionSchema,
  generateQuizSchema,
  sendMessageSchema,
  sessionIdParamSchema,
  summarizeLessonSchema,
} from '../validators/ai.validator.js';

const router = Router();

router.use(protect);

router.get('/sessions', aiController.listSessions);
router.post('/sessions', validate(createSessionSchema), aiController.createSession);
router.get('/sessions/:sessionId', validate(sessionIdParamSchema), aiController.getSession);
router.post(
  '/sessions/:sessionId/messages',
  aiLimiter,
  validate(sendMessageSchema),
  aiController.sendMessage
);
router.delete('/sessions/:sessionId', validate(sessionIdParamSchema), aiController.deleteSession);

router.post(
  '/generate-quiz',
  authorize('instructor', 'admin'),
  aiLimiter,
  validate(generateQuizSchema),
  aiController.generateQuiz
);

router.post(
  '/summarize-lesson',
  aiLimiter,
  validate(summarizeLessonSchema),
  aiController.summarizeLesson
);

export default router;
