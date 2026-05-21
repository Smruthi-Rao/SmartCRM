import { z } from 'zod';

const nullableTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional();

export const createAccountSchema = z.object({
  name: z.string().trim().min(1).max(128),
  industry: nullableTrimmedString(64),
  website: nullableTrimmedString(255),
  phone: nullableTrimmedString(32),
  address: nullableTrimmedString(500),
});

export const updateAccountSchema = createAccountSchema.partial();

export const accountIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const listAccountsQuerySchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
export type ListAccountsQuery = z.infer<typeof listAccountsQuerySchema>;
