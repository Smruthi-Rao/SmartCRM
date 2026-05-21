import { Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import {
  CreateContactInput,
  ListContactsQuery,
  UpdateContactInput,
} from './contacts.schemas';

export interface Actor {
  userId: string;
  role: Role | string;
}

function isPrivileged(role: Actor['role']): boolean {
  return role === Role.ADMIN || role === Role.MANAGER;
}

function ownershipFilter(actor: Actor): Prisma.ContactWhereInput {
  return isPrivileged(actor.role) ? {} : { ownerId: actor.userId };
}

const contactSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  title: true,
  accountId: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
  owner: { select: { id: true, firstName: true, lastName: true, email: true } },
  account: { select: { id: true, name: true } },
} satisfies Prisma.ContactSelect;

export async function listContacts(actor: Actor, query: ListContactsQuery) {
  const { search, accountId, page, pageSize } = query;
  const where: Prisma.ContactWhereInput = {
    ...ownershipFilter(actor),
    ...(accountId ? { accountId } : {}),
    ...(search
      ? {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.contact.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: contactSelect,
    }),
    prisma.contact.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

async function findContactForActor(actor: Actor, id: string) {
  const contact = await prisma.contact.findUnique({ where: { id }, select: contactSelect });
  if (!contact) throw new AppError('Contact not found', 404);
  if (!isPrivileged(actor.role) && contact.ownerId !== actor.userId) {
    throw new AppError('Contact not found', 404);
  }
  return contact;
}

export function getContact(actor: Actor, id: string) {
  return findContactForActor(actor, id);
}

export async function createContact(actor: Actor, input: CreateContactInput) {
  if (input.accountId) {
    const account = await prisma.account.findUnique({
      where: { id: input.accountId },
      select: { id: true },
    });
    if (!account) throw new AppError('Account not found', 400);
  }

  return prisma.contact.create({
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email ?? null,
      phone: input.phone ?? null,
      title: input.title ?? null,
      accountId: input.accountId ?? null,
      ownerId: actor.userId,
    },
    select: contactSelect,
  });
}

export async function updateContact(actor: Actor, id: string, input: UpdateContactInput) {
  await findContactForActor(actor, id); // ownership + existence check

  if (input.accountId) {
    const account = await prisma.account.findUnique({
      where: { id: input.accountId },
      select: { id: true },
    });
    if (!account) throw new AppError('Account not found', 400);
  }

  return prisma.contact.update({
    where: { id },
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      title: input.title,
      accountId: input.accountId,
    },
    select: contactSelect,
  });
}

export async function deleteContact(actor: Actor, id: string): Promise<void> {
  await findContactForActor(actor, id);
  await prisma.contact.delete({ where: { id } });
}
