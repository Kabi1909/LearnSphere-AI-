import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';

export const announceSchema = {
  body: z.object({
    title: z.string().trim().min(3).max(160),
    message: z.string().trim().min(3).max(1000),
    courseId: objectIdSchema.nullable().optional(),
    link: z.string().trim().max(300).optional().default(''),
  }),
};

export const notificationIdParamSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
};
