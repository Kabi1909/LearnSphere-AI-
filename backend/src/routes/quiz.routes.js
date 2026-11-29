import { Router } from 'express';
import * as quizController from '../controllers/quiz.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  quizIdParamSchema,
  submitQuizSchema,
  updateQuizSchema,
} from '../validators/quiz.validator.js';

const router = Router();

router.use(protect);

router.get('/:quizId', validate(quizIdParamSchema), quizController.getQuizById);
router.patch(
  '/:quizId',
  authorize('instructor', 'admin'),
  validate(updateQuizSchema),
  quizController.updateQuiz
);
router.delete(
  '/:quizId',
  authorize('instructor', 'admin'),
  validate(quizIdParamSchema),
  quizController.deleteQuiz
);
router.post(
  '/:quizId/submit',
  authorize('student'),
  validate(submitQuizSchema),
  quizController.submitQuiz
);
router.get(
  '/:quizId/attempts/my',
  authorize('student'),
  validate(quizIdParamSchema),
  quizController.getMyQuizAttempts
);
router.get(
  '/:quizId/attempts',
  authorize('instructor', 'admin'),
  validate(quizIdParamSchema),
  quizController.getAllQuizAttempts
);

export default router;
