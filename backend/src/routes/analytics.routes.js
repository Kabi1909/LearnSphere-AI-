import { Router } from 'express';
import * as analyticsController from '../controllers/analytics.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';

const router = Router();

router.use(protect);

router.get('/admin', authorize('admin'), analyticsController.getAdminAnalytics);
router.get('/instructor', authorize('instructor', 'admin'), analyticsController.getInstructorAnalytics);
router.get('/student', authorize('student'), analyticsController.getStudentAnalytics);

export default router;
