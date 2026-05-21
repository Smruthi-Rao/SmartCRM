import { Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import {
  CreateAccountInput,
  ListAccountsQuery,
  UpdateAccountInput,
} from './accounts.schemas';

export interface Actor {
  userId: string;
  role: Role | string;
}

function isPrivileged(role: Actor['role']): boolean {
  return role === Role.ADMIN || role === Role.MANAGER;
}

function ownershipFilter(actor: Actor): Prisma.AccountWhereInput {
  return isPrivileged(actor.role) ? {} : { ownerId: actor.userId };
}

const accountSelect = {
  id: true,
  name: true,
  industry: true,
  website: true,
  phone: true,
  address: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
  owner: { select: { id: true, firstName: true, lastName: true, email: true } },
  _count: { select: { contacts: true, deals: true } },
} satisfies Prisma.AccountSelect;

export async function listAccounts(actor: Actor, query: ListAccountsQuery) {
  const { search, page, pageSize } = query;
  const where: Prisma.AccountWhereInput = {
    ...ownershipFilter(actor),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { industry: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.account.findMany({
      where,
      orderBy: { name: 'asc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: accountSelect,
    }),
    prisma.account.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

async function findAccountForActor(actor: Actor, id: string) {
  const account = await prisma.account.findUnique({ where: { id }, select: accountSelect });
  if (!account) throw new AppError('Account not found', 404);
  if (!isPrivileged(actor.role) && account.ownerId !== actor.userId) {
    throw new AppError('Account not found', 404);
  }
  return account;
}

export function getAccount(actor: Actor, id: string) {
  return findAccountForActor(actor, id);
}

export async function createAccount(actor: Actor, input: CreateAccountInput) {
  return prisma.account.create({
    data: {
      name: input.name,
      industry: input.industry ?? null,
      website: input.website ?? null,
      phone: input.phone ?? null,
      address: input.address ?? null,
      ownerId: actor.userId,
    },
    select: accountSelect,
  });
}

export async function updateAccount(actor: Actor, id: string, input: UpdateAccountInput) {
  await findAccountForActor(actor, id);

  return prisma.account.update({
    where: { id },
    data: {
      name: input.name,
      industry: input.industry,
      website: input.website,
      phone: input.phone,
      address: input.address,
    },
    select: accountSelect,
  });
}

export async function deleteAccount(actor: Actor, id: string): Promise<void> {
  await findAccountForActor(actor, id);
  await prisma.account.delete({ where: { id } });
}
