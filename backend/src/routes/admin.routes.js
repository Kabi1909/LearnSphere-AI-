import { Router } from 'express';
import * as adminController from '../controllers/admin.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  listUsersSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
  userIdParamSchema,
} from '../validators/admin.validator.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/', validate(listUsersSchema), adminController.listUsers);
router.get('/:userId', validate(userIdParamSchema), adminController.getUserById);
router.patch('/:userId/role', validate(updateUserRoleSchema), adminController.updateUserRole);
router.patch('/:userId/status', validate(updateUserStatusSchema), adminController.updateUserStatus);
router.delete('/:userId', validate(userIdParamSchema), adminController.deleteUser);

export default router;
