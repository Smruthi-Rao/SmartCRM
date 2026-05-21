import { z } from 'zod';
import { ActivityType } from '@prisma/client';

const typeEnum = z.nativeEnum(ActivityType);

const isoDateOrNull = z
  .union([z.string().datetime(), z.string().length(0), z.null()])
  .transform((v) => (v && typeof v === 'string' && v.length > 0 ? new Date(v) : null))
  .optional();

export const createActivitySchema = z
  .object({
    type: typeEnum,
    subject: z.string().trim().min(1).max(200),
    notes: z
      .string()
      .trim()
      .max(5000)
      .transform((v) => (v === '' ? null : v))
      .nullable()
      .optional(),
    dueAt: isoDateOrNull,
    completedAt: isoDateOrNull,
    contactId: z.string().uuid().nullable().optional(),
    dealId: z.string().uuid().nullable().optional(),
  })
  .refine((v) => v.contactId || v.dealId || v.type === 'NOTE' || v.type === 'TASK', {
    message: 'Activity must be linked to a contact or deal (unless type is NOTE/TASK)',
    path: ['contactId'],
  });

export const updateActivitySchema = z.object({
  type: typeEnum.optional(),
  subject: z.string().trim().min(1).max(200).optional(),
  notes: z
    .string()
    .trim()
    .max(5000)
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional(),
  dueAt: isoDateOrNull,
  completedAt: isoDateOrNull,
  contactId: z.string().uuid().nullable().optional(),
  dealId: z.string().uuid().nullable().optional(),
});

export const toggleCompleteSchema = z.object({
  completed: z.boolean(),
});

export const activityIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const listActivitiesQuerySchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  type: typeEnum.optional(),
  status: z.enum(['open', 'completed', 'all']).default('all'),
  contactId: z.string().uuid().optional(),
  dealId: z.string().uuid().optional(),
  /** Filters activities linked to a contact OR deal under this account. */
  accountId: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(50),
});

export type CreateActivityInput = z.infer<typeof createActivitySchema>;
export type UpdateActivityInput = z.infer<typeof updateActivitySchema>;
export type ToggleCompleteInput = z.infer<typeof toggleCompleteSchema>;
export type ListActivitiesQuery = z.infer<typeof listActivitiesQuerySchema>;
