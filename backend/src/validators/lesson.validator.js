import { z } from 'zod';
import { coerceBoolean, objectIdSchema } from './common.validator.js';

export const courseLessonsParamSchema = {
  params: z.object({
    courseId: objectIdSchema,
  }),
};

export const lessonIdParamSchema = {
  params: z.object({
    lessonId: objectIdSchema,
  }),
};

export const createLessonSchema = {
  params: z.object({
    courseId: objectIdSchema,
  }),
  body: z.object({
    moduleTitle: z.string().trim().max(120).optional().default('General'),
    title: z.string().trim().min(2, 'Lesson title is required').max(180),
    order: z.coerce.number().int().min(1).optional(),
    contentType: z.enum(['article', 'video', 'pdf', 'mixed']).optional().default('article'),
    content: z.string().optional().default(''),
    videoUrl: z.string().trim().optional().default(''),
    durationMinutes: z.coerce.number().min(0).max(1000).optional().default(0),
    isPreview: coerceBoolean.optional().default(false),
  }),
};

export const updateLessonSchema = {
  params: z.object({
    lessonId: objectIdSchema,
  }),
  body: z.object({
    moduleTitle: z.string().trim().max(120).optional(),
    title: z.string().trim().min(2).max(180).optional(),
    order: z.coerce.number().int().min(1).optional(),
    contentType: z.enum(['article', 'video', 'pdf', 'mixed']).optional(),
    content: z.string().optional(),
    videoUrl: z.string().trim().optional(),
    durationMinutes: z.coerce.number().min(0).max(1000).optional(),
    isPreview: coerceBoolean.optional(),
  }),
};

export const reorderLessonsSchema = {
  params: z.object({
    courseId: objectIdSchema,
  }),
  body: z.object({
    lessonIds: z.array(objectIdSchema).min(1, 'Provide at least one lesson ID'),
  }),
};

export const deleteMaterialSchema = {
  params: z.object({
    lessonId: objectIdSchema,
    materialId: objectIdSchema,
  }),
};
