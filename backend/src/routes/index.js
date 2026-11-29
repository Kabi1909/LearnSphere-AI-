import { Router } from 'express';
import { hasCloudinary, hasGemini } from '../config/env.js';
import adminRoutes from './admin.routes.js';
import aiRoutes from './ai.routes.js';
import analyticsRoutes from './analytics.routes.js';
import authRoutes from './auth.routes.js';
import courseRoutes from './course.routes.js';
import enrollmentRoutes from './enrollment.routes.js';
import lessonRoutes from './lesson.routes.js';
import notificationRoutes from './notification.routes.js';
import quizRoutes from './quiz.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'LearnSphere AI API is healthy',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      integrations: {
        gemini: hasGemini ? 'configured' : 'demo-fallback',
        cloudinary: hasCloudinary ? 'configured' : 'local-fallback',
      },
    },
  });
});

router.use('/auth', authRoutes);
router.use('/admin/users', adminRoutes);
router.use('/courses', courseRoutes);
router.use('/lessons', lessonRoutes);
router.use('/enrollments', enrollmentRoutes);
router.use('/quizzes', quizRoutes);
router.use('/ai', aiRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/notifications', notificationRoutes);

export default router;
