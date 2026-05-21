import { DealStage, Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import {
  CreateDealInput,
  ListDealsQuery,
  UpdateDealInput,
  UpdateDealStageInput,
} from './deals.schemas';

export interface Actor {
  userId: string;
  role: Role | string;
}

const CLOSED_STAGES: DealStage[] = [DealStage.WON, DealStage.LOST];

const DEFAULT_PROBABILITY: Record<DealStage, number> = {
  LEAD: 10,
  QUALIFIED: 25,
  PROPOSAL: 50,
  NEGOTIATION: 75,
  WON: 100,
  LOST: 0,
};

function isPrivileged(role: Actor['role']): boolean {
  return role === Role.ADMIN || role === Role.MANAGER;
}

function ownershipFilter(actor: Actor): Prisma.DealWhereInput {
  return isPrivileged(actor.role) ? {} : { ownerId: actor.userId };
}

const dealSelect = {
  id: true,
  name: true,
  amount: true,
  currency: true,
  stage: true,
  probability: true,
  expectedClose: true,
  closedAt: true,
  accountId: true,
  contactId: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
  owner: { select: { id: true, firstName: true, lastName: true, email: true } },
  account: { select: { id: true, name: true } },
  contact: { select: { id: true, firstName: true, lastName: true } },
} satisfies Prisma.DealSelect;

async function validateRelations(input: Pick<CreateDealInput, 'accountId' | 'contactId'>) {
  if (input.accountId) {
    const account = await prisma.account.findUnique({
      where: { id: input.accountId },
      select: { id: true },
    });
    if (!account) throw new AppError('Account not found', 400);
  }
  if (input.contactId) {
    const contact = await prisma.contact.findUnique({
      where: { id: input.contactId },
      select: { id: true },
    });
    if (!contact) throw new AppError('Contact not found', 400);
  }
}

export async function listDeals(actor: Actor, query: ListDealsQuery) {
  const { search, stage, ownerId, accountId, contactId, page, pageSize } = query;
  const where: Prisma.DealWhereInput = {
    ...ownershipFilter(actor),
    ...(stage ? { stage } : {}),
    ...(ownerId && isPrivileged(actor.role) ? { ownerId } : {}),
    ...(accountId ? { accountId } : {}),
    ...(contactId ? { contactId } : {}),
    ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.deal.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: dealSelect,
    }),
    prisma.deal.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

async function findDealForActor(actor: Actor, id: string) {
  const deal = await prisma.deal.findUnique({ where: { id }, select: dealSelect });
  if (!deal) throw new AppError('Deal not found', 404);
  if (!isPrivileged(actor.role) && deal.ownerId !== actor.userId) {
    throw new AppError('Deal not found', 404);
  }
  return deal;
}

export function getDeal(actor: Actor, id: string) {
  return findDealForActor(actor, id);
}

export async function createDeal(actor: Actor, input: CreateDealInput) {
  await validateRelations(input);

  const stage = input.stage ?? DealStage.LEAD;
  const probability = input.probability ?? DEFAULT_PROBABILITY[stage];
  const closedAt = CLOSED_STAGES.includes(stage) ? new Date() : null;

  return prisma.deal.create({
    data: {
      name: input.name,
      amount: new Prisma.Decimal(input.amount),
      currency: input.currency ?? 'USD',
      stage,
      probability,
      expectedClose: input.expectedClose ?? null,
      closedAt,
      accountId: input.accountId ?? null,
      contactId: input.contactId ?? null,
      ownerId: actor.userId,
    },
    select: dealSelect,
  });
}

export async function updateDeal(actor: Actor, id: string, input: UpdateDealInput) {
  const existing = await findDealForActor(actor, id);
  await validateRelations(input);

  const nextStage = input.stage ?? existing.stage;
  const wasClosed = CLOSED_STAGES.includes(existing.stage);
  const willBeClosed = CLOSED_STAGES.includes(nextStage);

  let closedAt: Date | null | undefined = undefined;
  if (input.stage && willBeClosed && !wasClosed) closedAt = new Date();
  else if (input.stage && !willBeClosed && wasClosed) closedAt = null;

  return prisma.deal.update({
    where: { id },
    data: {
      name: input.name,
      amount: input.amount !== undefined ? new Prisma.Decimal(input.amount) : undefined,
      currency: input.currency,
      stage: input.stage,
      probability: input.probability,
      expectedClose: input.expectedClose,
      accountId: input.accountId,
      contactId: input.contactId,
      ...(closedAt !== undefined ? { closedAt } : {}),
    },
    select: dealSelect,
  });
}

export async function updateDealStage(actor: Actor, id: string, input: UpdateDealStageInput) {
  const existing = await findDealForActor(actor, id);

  const wasClosed = CLOSED_STAGES.includes(existing.stage);
  const willBeClosed = CLOSED_STAGES.includes(input.stage);

  let closedAt: Date | null | undefined = undefined;
  if (willBeClosed && !wasClosed) closedAt = new Date();
  else if (!willBeClosed && wasClosed) closedAt = null;

  // Only auto-bump probability if user hasn't customized it from the previous stage default.
  const wasDefaultProb = existing.probability === DEFAULT_PROBABILITY[existing.stage];
  const probability = wasDefaultProb ? DEFAULT_PROBABILITY[input.stage] : existing.probability;

  return prisma.deal.update({
    where: { id },
    data: {
      stage: input.stage,
      probability,
      ...(closedAt !== undefined ? { closedAt } : {}),
    },
    select: dealSelect,
  });
}

export async function deleteDeal(actor: Actor, id: string): Promise<void> {
  await findDealForActor(actor, id);
  await prisma.deal.delete({ where: { id } });
}
