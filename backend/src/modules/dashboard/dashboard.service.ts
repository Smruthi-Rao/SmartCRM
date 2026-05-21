import { DealStage, Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';

export interface Actor {
  userId: string;
  role: Role | string;
}

function isPrivileged(role: Actor['role']): boolean {
  return role === Role.ADMIN || role === Role.MANAGER;
}

function dealOwnerFilter(actor: Actor): Prisma.DealWhereInput {
  return isPrivileged(actor.role) ? {} : { ownerId: actor.userId };
}

function activityOwnerFilter(actor: Actor): Prisma.ActivityWhereInput {
  return isPrivileged(actor.role) ? {} : { userId: actor.userId };
}

const ALL_STAGES: DealStage[] = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];
const OPEN_STAGES: DealStage[] = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION'];
const WIN_RATE_WINDOW_DAYS = 90;

export async function getDashboardStats(actor: Actor) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const winRateSince = new Date(now);
  winRateSince.setDate(winRateSince.getDate() - WIN_RATE_WINDOW_DAYS);

  const ownerFilter = dealOwnerFilter(actor);
  const activityFilter = activityOwnerFilter(actor);

  const [stageGroups, openDeals, closingThisMonth, winLossSince, openTasks, overdue, recent] =
    await Promise.all([
      // Aggregate amount + count per stage for the stacked breakdown
      prisma.deal.groupBy({
        by: ['stage'],
        where: ownerFilter,
        _sum: { amount: true },
        _count: { _all: true },
      }),
      // Open deals (for weighted pipeline we need probability per row)
      prisma.deal.findMany({
        where: { ...ownerFilter, stage: { in: OPEN_STAGES } },
        select: { amount: true, probability: true },
      }),
      // Deals expected to close this month and still open
      prisma.deal.aggregate({
        where: {
          ...ownerFilter,
          stage: { in: OPEN_STAGES },
          expectedClose: { gte: monthStart, lt: monthEnd },
        },
        _sum: { amount: true },
        _count: { _all: true },
      }),
      // Win rate over the last N days
      prisma.deal.groupBy({
        by: ['stage'],
        where: {
          ...ownerFilter,
          stage: { in: [DealStage.WON, DealStage.LOST] },
          closedAt: { gte: winRateSince },
        },
        _count: { _all: true },
      }),
      // Open tasks
      prisma.activity.count({
        where: { ...activityFilter, type: 'TASK', completedAt: null },
      }),
      // Overdue activities (any type, has dueAt in the past, not completed)
      prisma.activity.count({
        where: { ...activityFilter, completedAt: null, dueAt: { lt: now } },
      }),
      // Recent activities feed
      prisma.activity.findMany({
        where: activityFilter,
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          type: true,
          subject: true,
          dueAt: true,
          completedAt: true,
          createdAt: true,
          user: { select: { firstName: true, lastName: true } },
          contact: { select: { id: true, firstName: true, lastName: true } },
          deal: { select: { id: true, name: true } },
        },
      }),
    ]);

  const stageMap = new Map(stageGroups.map((s) => [s.stage, s]));
  const byStage = ALL_STAGES.map((stage) => {
    const row = stageMap.get(stage);
    return {
      stage,
      count: row?._count._all ?? 0,
      amount: row?._sum.amount ? row._sum.amount.toString() : '0',
    };
  });

  const pipelineAmount = openDeals.reduce(
    (acc, d) => acc.add(d.amount),
    new Prisma.Decimal(0),
  );
  const weightedPipeline = openDeals.reduce(
    (acc, d) => acc.add(d.amount.mul(d.probability).div(100)),
    new Prisma.Decimal(0),
  );

  const wonCount = winLossSince.find((g) => g.stage === 'WON')?._count._all ?? 0;
  const lostCount = winLossSince.find((g) => g.stage === 'LOST')?._count._all ?? 0;
  const winRate = wonCount + lostCount > 0 ? wonCount / (wonCount + lostCount) : null;

  return {
    pipeline: {
      openDealCount: openDeals.length,
      amount: pipelineAmount.toString(),
      weightedAmount: weightedPipeline.toFixed(2),
    },
    byStage,
    closingThisMonth: {
      count: closingThisMonth._count._all ?? 0,
      amount: closingThisMonth._sum.amount ? closingThisMonth._sum.amount.toString() : '0',
    },
    winRate: {
      windowDays: WIN_RATE_WINDOW_DAYS,
      won: wonCount,
      lost: lostCount,
      rate: winRate,
    },
    tasks: {
      open: openTasks,
      overdue,
    },
    recentActivities: recent,
  };
}
