import { Router } from 'express';
import { z } from 'zod';
import * as enrollmentController from '../controllers/enrollment.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { objectIdSchema } from '../validators/common.validator.js';
import { courseIdParamSchema } from '../validators/course.validator.js';

const router = Router();

router.use(protect, authorize('student'));

router.get('/my', enrollmentController.getMyEnrollments);
router.post('/:courseId', validate(courseIdParamSchema), enrollmentController.enrollInCourse);
router.get('/:courseId/progress', validate(courseIdParamSchema), enrollmentController.getCourseProgress);

router.patch(
  '/:courseId/lessons/:lessonId/complete',
  validate({
    params: z.object({
      courseId: objectIdSchema,
      lessonId: objectIdSchema,
    }),
    body: z.object({
      completed: z.boolean().optional().default(true),
    }),
  }),
  enrollmentController.toggleLessonComplete
);

export default router;
