import { z } from 'zod';
import { coerceTags, objectIdSchema } from './common.validator.js';

export const listCoursesSchema = {
  query: z.object({
    search: z.string().trim().optional().default(''),
    category: z.string().trim().optional().default(''),
    level: z.enum(['', 'all', 'beginner', 'intermediate', 'advanced']).optional().default(''),
    status: z.enum(['', 'all', 'draft', 'published', 'archived']).optional().default(''),
    sort: z.enum(['newest', 'popular', 'title']).optional().default('newest'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
};

export const courseIdParamSchema = {
  params: z.object({
    courseId: objectIdSchema,
  }),
};

export const createCourseSchema = {
  body: z.object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
    category: z.string().trim().min(2, 'Category is required').max(80),
    level: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
    tags: coerceTags.optional().default([]),
    status: z.enum(['draft', 'published', 'archived']).optional().default('draft'),
  }),
};

export const updateCourseSchema = {
  params: z.object({
    courseId: objectIdSchema,
  }),
  body: z.object({
    title: z.string().trim().min(3).max(160).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    category: z.string().trim().min(2).max(80).optional(),
    level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
    tags: coerceTags.optional(),
    status: z.enum(['draft', 'published', 'archived']).optional(),
  }),
};

export const updateCourseStatusSchema = {
  params: z.object({
    courseId: objectIdSchema,
  }),
  body: z.object({
    status: z.enum(['draft', 'published', 'archived']),
  }),
};
