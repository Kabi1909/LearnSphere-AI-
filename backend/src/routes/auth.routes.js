import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { optionalAuth, protect } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimit.middleware.js';
import { imageUpload } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/refresh', authLimiter, authController.refresh);
router.post('/logout', optionalAuth, authController.logout);

router.get('/me', protect, authController.getMe);
router.patch(
  '/me',
  protect,
  imageUpload.single('avatar'),
  validate(updateProfileSchema),
  authController.updateMe
);
router.patch(
  '/change-password',
  protect,
  validate(changePasswordSchema),
  authController.changePassword
);

export default router;
