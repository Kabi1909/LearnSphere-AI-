import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';

const questionInputSchema = z
  .object({
    questionText: z.string().trim().min(3, 'Question text is required').max(1000),
    questionType: z.enum(['mcq', 'true_false']).default('mcq'),
    options: z.array(z.string().trim().min(1)).min(2).max(6),
    correctOptionIndex: z.coerce.number().int().min(0),
    explanation: z.string().trim().max(1000).optional().default(''),
    points: z.coerce.number().int().min(1).max(100).optional().default(1),
  })
  .refine((q) => q.correctOptionIndex < q.options.length, {
    message: 'correctOptionIndex must point to a valid option',
    path: ['correctOptionIndex'],
  });

export const createQuizSchema = {
  params: z.object({
    courseId: objectIdSchema,
  }),
  body: z.object({
    lessonId: objectIdSchema.nullable().optional(),
    title: z.string().trim().min(3, 'Quiz title is required').max(160),
    description: z.string().trim().max(1000).optional().default(''),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional().default('medium'),
    timeLimitMinutes: z.coerce.number().int().min(0).max(180).optional().default(15),
    passingScorePercent: z.coerce.number().min(0).max(100).optional().default(60),
    maxAttempts: z.coerce.number().int().min(0).max(50).optional().default(3),
    isPublished: z.boolean().optional().default(false),
    generatedByAI: z.boolean().optional().default(false),
    questions: z.array(questionInputSchema).min(1, 'At least one question is required').max(50),
  }),
};

export const updateQuizSchema = {
  params: z.object({
    quizId: objectIdSchema,
  }),
  body: z.object({
    lessonId: objectIdSchema.nullable().optional(),
    title: z.string().trim().min(3).max(160).optional(),
    description: z.string().trim().max(1000).optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    timeLimitMinutes: z.coerce.number().int().min(0).max(180).optional(),
    passingScorePercent: z.coerce.number().min(0).max(100).optional(),
    maxAttempts: z.coerce.number().int().min(0).max(50).optional(),
    isPublished: z.boolean().optional(),
    questions: z.array(questionInputSchema).min(1).max(50).optional(),
  }),
};

export const quizIdParamSchema = {
  params: z.object({
    quizId: objectIdSchema,
  }),
};

export const submitQuizSchema = {
  params: z.object({
    quizId: objectIdSchema,
  }),
  body: z.object({
    startedAt: z.string().datetime().optional(),
    answers: z
      .array(
        z.object({
          questionId: objectIdSchema,
          selectedOptionIndex: z.coerce.number().int().min(-1).max(10),
        })
      )
      .min(1, 'Answers are required'),
  }),
};
