import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';

export const listUsersSchema = {
  query: z.object({
    search: z.string().trim().optional().default(''),
    role: z.enum(['all', 'admin', 'instructor', 'student']).optional().default('all'),
    status: z.enum(['all', 'active', 'suspended']).optional().default('all'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(15),
  }),
};

export const userIdParamSchema = {
  params: z.object({
    userId: objectIdSchema,
  }),
};

export const updateUserRoleSchema = {
  params: z.object({
    userId: objectIdSchema,
  }),
  body: z.object({
    role: z.enum(['admin', 'instructor', 'student']),
  }),
};

export const updateUserStatusSchema = {
  params: z.object({
    userId: objectIdSchema,
  }),
  body: z.object({
    isActive: z.boolean(),
  }),
};
