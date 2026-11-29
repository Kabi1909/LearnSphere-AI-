import { Router } from 'express';
import * as lessonController from '../controllers/lesson.controller.js';
import { optionalAuth, protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { lessonMediaUpload, materialUpload } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  deleteMaterialSchema,
  lessonIdParamSchema,
  updateLessonSchema,
} from '../validators/lesson.validator.js';

const router = Router();

router.get('/:lessonId', optionalAuth, validate(lessonIdParamSchema), lessonController.getLessonById);

router.patch(
  '/:lessonId',
  protect,
  authorize('instructor', 'admin'),
  lessonMediaUpload.fields([{ name: 'video', maxCount: 1 }]),
  validate(updateLessonSchema),
  lessonController.updateLesson
);

router.delete(
  '/:lessonId',
  protect,
  authorize('instructor', 'admin'),
  validate(lessonIdParamSchema),
  lessonController.deleteLesson
);

router.post(
  '/:lessonId/materials',
  protect,
  authorize('instructor', 'admin'),
  validate(lessonIdParamSchema),
  materialUpload.single('file'),
  lessonController.addMaterial
);

router.delete(
  '/:lessonId/materials/:materialId',
  protect,
  authorize('instructor', 'admin'),
  validate(deleteMaterialSchema),
  lessonController.removeMaterial
);

export default router;
