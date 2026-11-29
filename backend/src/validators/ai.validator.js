import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';

export const createSessionSchema = {
  body: z.object({
    courseId: objectIdSchema.nullable().optional(),
    lessonId: objectIdSchema.nullable().optional(),
    title: z.string().trim().max(160).optional(),
  }),
};

export const sessionIdParamSchema = {
  params: z.object({
    sessionId: objectIdSchema,
  }),
};

export const sendMessageSchema = {
  params: z.object({
    sessionId: objectIdSchema,
  }),
  body: z.object({
    message: z.string().trim().min(1, 'Message cannot be empty').max(4000),
    courseId: objectIdSchema.nullable().optional(),
    lessonId: objectIdSchema.nullable().optional(),
  }),
};

export const generateQuizSchema = {
  body: z
    .object({
      courseId: objectIdSchema,
      lessonId: objectIdSchema.nullable().optional(),
      topic: z.string().trim().max(2000).optional().default(''),
      difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
      questionCount: z.coerce.number().int().min(3).max(15).default(5),
      questionType: z.enum(['mcq', 'true_false', 'mixed']).default('mixed'),
      saveAsDraft: z.boolean().optional().default(false),
      title: z.string().trim().max(160).optional(),
    })
    .refine((data) => Boolean(data.lessonId || data.topic?.trim() || data.courseId), {
      message: 'Course, lesson, or topic context is required',
    }),
};

export const summarizeLessonSchema = {
  body: z.object({
    lessonId: objectIdSchema,
  }),
};
