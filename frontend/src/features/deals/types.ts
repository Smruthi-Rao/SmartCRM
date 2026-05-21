export type DealStage = 'LEAD' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';

export const DEAL_STAGES: DealStage[] = [
  'LEAD',
  'QUALIFIED',
  'PROPOSAL',
  'NEGOTIATION',
  'WON',
  'LOST',
];

export const DEAL_STAGE_LABELS: Record<DealStage, string> = {
  LEAD: 'Lead',
  QUALIFIED: 'Qualified',
  PROPOSAL: 'Proposal',
  NEGOTIATION: 'Negotiation',
  WON: 'Won',
  LOST: 'Lost',
};

export const DEFAULT_PROBABILITY: Record<DealStage, number> = {
  LEAD: 10,
  QUALIFIED: 25,
  PROPOSAL: 50,
  NEGOTIATION: 75,
  WON: 100,
  LOST: 0,
};

export interface Deal {
  id: string;
  name: string;
  // Prisma Decimal is serialized as a string over JSON
  amount: string;
  currency: string;
  stage: DealStage;
  probability: number;
  expectedClose: string | null;
  closedAt: string | null;
  accountId: string | null;
  contactId: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner: { id: string; firstName: string; lastName: string; email: string };
  account: { id: string; name: string } | null;
  contact: { id: string; firstName: string; lastName: string } | null;
}

export interface DealListResponse {
  items: Deal[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DealFormValues {
  name: string;
  amount: string;
  currency: string;
  stage: DealStage;
  probability: string;
  expectedClose: string;
  accountId: string;
  contactId: string;
}
