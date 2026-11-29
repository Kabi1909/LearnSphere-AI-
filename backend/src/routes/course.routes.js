import { Router } from 'express';
import * as courseController from '../controllers/course.controller.js';
import * as enrollmentController from '../controllers/enrollment.controller.js';
import * as lessonController from '../controllers/lesson.controller.js';
import * as quizController from '../controllers/quiz.controller.js';
import { optionalAuth, protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { imageUpload, lessonMediaUpload } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  courseIdParamSchema,
  createCourseSchema,
  listCoursesSchema,
  updateCourseSchema,
  updateCourseStatusSchema,
} from '../validators/course.validator.js';
import {
  courseLessonsParamSchema,
  createLessonSchema,
  reorderLessonsSchema,
} from '../validators/lesson.validator.js';
import { createQuizSchema } from '../validators/quiz.validator.js';

const router = Router();

router.get('/', optionalAuth, validate(listCoursesSchema), courseController.listCourses);
router.get('/my-courses', protect, authorize('instructor', 'admin'), courseController.listMyCourses);
router.get('/:courseId', optionalAuth, validate(courseIdParamSchema), courseController.getCourseDetail);

router.post(
  '/',
  protect,
  authorize('instructor', 'admin'),
  imageUpload.single('thumbnail'),
  validate(createCourseSchema),
  courseController.createCourse
);

router.patch(
  '/:courseId',
  protect,
  authorize('instructor', 'admin'),
  imageUpload.single('thumbnail'),
  validate(updateCourseSchema),
  courseController.updateCourse
);

router.patch(
  '/:courseId/status',
  protect,
  authorize('instructor', 'admin'),
  validate(updateCourseStatusSchema),
  courseController.updateCourseStatus
);

router.delete(
  '/:courseId',
  protect,
  authorize('instructor', 'admin'),
  validate(courseIdParamSchema),
  courseController.deleteCourse
);

// Nested course lessons
router.get(
  '/:courseId/lessons',
  protect,
  validate(courseLessonsParamSchema),
  lessonController.getCourseLessons
);

router.post(
  '/:courseId/lessons',
  protect,
  authorize('instructor', 'admin'),
  lessonMediaUpload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'materials', maxCount: 5 },
  ]),
  validate(createLessonSchema),
  lessonController.createLesson
);

router.patch(
  '/:courseId/lessons/reorder',
  protect,
  authorize('instructor', 'admin'),
  validate(reorderLessonsSchema),
  lessonController.reorderLessons
);

// Nested course students
router.get(
  '/:courseId/students',
  protect,
  authorize('instructor', 'admin'),
  validate(courseIdParamSchema),
  enrollmentController.getCourseStudents
);

// Nested course quizzes
router.get(
  '/:courseId/quizzes',
  protect,
  validate(courseIdParamSchema),
  quizController.getCourseQuizzes
);

router.post(
  '/:courseId/quizzes',
  protect,
  authorize('instructor', 'admin'),
  validate(createQuizSchema),
  quizController.createQuiz
);

export default router;
