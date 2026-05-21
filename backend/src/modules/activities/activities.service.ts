import { Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import {
  CreateActivityInput,
  ListActivitiesQuery,
  ToggleCompleteInput,
  UpdateActivityInput,
} from './activities.schemas';

export interface Actor {
  userId: string;
  role: Role | string;
}

function isPrivileged(role: Actor['role']): boolean {
  return role === Role.ADMIN || role === Role.MANAGER;
}

function ownershipFilter(actor: Actor): Prisma.ActivityWhereInput {
  return isPrivileged(actor.role) ? {} : { userId: actor.userId };
}

const activitySelect = {
  id: true,
  type: true,
  subject: true,
  notes: true,
  dueAt: true,
  completedAt: true,
  userId: true,
  contactId: true,
  dealId: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { id: true, firstName: true, lastName: true, email: true } },
  contact: { select: { id: true, firstName: true, lastName: true } },
  deal: { select: { id: true, name: true } },
} satisfies Prisma.ActivitySelect;

async function validateRelations(input: Pick<CreateActivityInput, 'contactId' | 'dealId'>) {
  if (input.contactId) {
    const contact = await prisma.contact.findUnique({
      where: { id: input.contactId },
      select: { id: true },
    });
    if (!contact) throw new AppError('Contact not found', 400);
  }
  if (input.dealId) {
    const deal = await prisma.deal.findUnique({
      where: { id: input.dealId },
      select: { id: true },
    });
    if (!deal) throw new AppError('Deal not found', 400);
  }
}

export async function listActivities(actor: Actor, query: ListActivitiesQuery) {
  const { search, type, status, contactId, dealId, accountId, userId, page, pageSize } = query;

  const statusFilter: Prisma.ActivityWhereInput =
    status === 'open'
      ? { completedAt: null }
      : status === 'completed'
        ? { completedAt: { not: null } }
        : {};

  const accountFilter: Prisma.ActivityWhereInput = accountId
    ? {
        OR: [{ contact: { accountId } }, { deal: { accountId } }],
      }
    : {};

  const where: Prisma.ActivityWhereInput = {
    ...ownershipFilter(actor),
    ...(type ? { type } : {}),
    ...statusFilter,
    ...(contactId ? { contactId } : {}),
    ...(dealId ? { dealId } : {}),
    ...accountFilter,
    ...(userId && isPrivileged(actor.role) ? { userId } : {}),
    ...(search
      ? {
          OR: [
            { subject: { contains: search, mode: 'insensitive' } },
            { notes: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  // Order: open tasks first (by dueAt asc nulls last), then everything by createdAt desc.
  const [items, total] = await Promise.all([
    prisma.activity.findMany({
      where,
      orderBy: [{ completedAt: 'asc' }, { dueAt: 'asc' }, { createdAt: 'desc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: activitySelect,
    }),
    prisma.activity.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

async function findActivityForActor(actor: Actor, id: string) {
  const activity = await prisma.activity.findUnique({
    where: { id },
    select: activitySelect,
  });
  if (!activity) throw new AppError('Activity not found', 404);
  if (!isPrivileged(actor.role) && activity.userId !== actor.userId) {
    throw new AppError('Activity not found', 404);
  }
  return activity;
}

export function getActivity(actor: Actor, id: string) {
  return findActivityForActor(actor, id);
}

export async function createActivity(actor: Actor, input: CreateActivityInput) {
  await validateRelations(input);
  return prisma.activity.create({
    data: {
      type: input.type,
      subject: input.subject,
      notes: input.notes ?? null,
      dueAt: input.dueAt ?? null,
      completedAt: input.completedAt ?? null,
      contactId: input.contactId ?? null,
      dealId: input.dealId ?? null,
      userId: actor.userId,
    },
    select: activitySelect,
  });
}

export async function updateActivity(actor: Actor, id: string, input: UpdateActivityInput) {
  await findActivityForActor(actor, id);
  await validateRelations(input);
  return prisma.activity.update({
    where: { id },
    data: {
      type: input.type,
      subject: input.subject,
      notes: input.notes,
      dueAt: input.dueAt,
      completedAt: input.completedAt,
      contactId: input.contactId,
      dealId: input.dealId,
    },
    select: activitySelect,
  });
}

export async function toggleComplete(
  actor: Actor,
  id: string,
  input: ToggleCompleteInput,
) {
  await findActivityForActor(actor, id);
  return prisma.activity.update({
    where: { id },
    data: { completedAt: input.completed ? new Date() : null },
    select: activitySelect,
  });
}

export async function deleteActivity(actor: Actor, id: string): Promise<void> {
  await findActivityForActor(actor, id);
  await prisma.activity.delete({ where: { id } });
}
