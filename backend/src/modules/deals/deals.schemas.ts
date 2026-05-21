import { z } from 'zod';
import { DealStage } from '@prisma/client';

const stageEnum = z.nativeEnum(DealStage);

const isoDateOrNull = z
  .union([z.string().datetime(), z.string().length(0), z.null()])
  .transform((v) => (v && typeof v === 'string' && v.length > 0 ? new Date(v) : null))
  .optional();

export const createDealSchema = z.object({
  name: z.string().trim().min(1).max(200),
  amount: z.coerce.number().min(0).max(1_000_000_000),
  currency: z
    .string()
    .trim()
    .length(3)
    .transform((v) => v.toUpperCase())
    .optional(),
  stage: stageEnum.optional(),
  probability: z.coerce.number().int().min(0).max(100).optional(),
  expectedClose: isoDateOrNull,
  accountId: z.string().uuid().nullable().optional(),
  contactId: z.string().uuid().nullable().optional(),
});

export const updateDealSchema = createDealSchema.partial();

export const updateDealStageSchema = z.object({
  stage: stageEnum,
});

export const dealIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const listDealsQuerySchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  stage: stageEnum.optional(),
  ownerId: z.string().uuid().optional(),
  accountId: z.string().uuid().optional(),
  contactId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(50),
});

export type CreateDealInput = z.infer<typeof createDealSchema>;
export type UpdateDealInput = z.infer<typeof updateDealSchema>;
export type UpdateDealStageInput = z.infer<typeof updateDealStageSchema>;
export type ListDealsQuery = z.infer<typeof listDealsQuerySchema>;
