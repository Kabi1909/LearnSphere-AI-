import { Router } from 'express';
import * as notificationController from '../controllers/notification.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  announceSchema,
  notificationIdParamSchema,
} from '../validators/notification.validator.js';

const router = Router();

router.use(protect);

router.get('/', notificationController.getNotifications);
router.patch('/read-all', notificationController.markAllAsRead);
router.patch('/:id/read', validate(notificationIdParamSchema), notificationController.markAsRead);
router.post(
  '/announce',
  authorize('instructor', 'admin'),
  validate(announceSchema),
  notificationController.announce
);
router.delete('/:id', validate(notificationIdParamSchema), notificationController.deleteNotification);

export default router;
