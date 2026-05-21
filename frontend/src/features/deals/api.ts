import { api } from '../../lib/api';
import { Deal, DealFormValues, DealListResponse, DealStage } from './types';

export interface ListDealsParams {
  search?: string;
  stage?: DealStage;
  accountId?: string;
  contactId?: string;
  ownerId?: string;
  page?: number;
  pageSize?: number;
}

function toPayload(values: DealFormValues) {
  const trim = (v: string) => v.trim();
  return {
    name: trim(values.name),
    amount: Number(values.amount),
    currency: trim(values.currency) || 'USD',
    stage: values.stage,
    probability: values.probability === '' ? undefined : Number(values.probability),
    expectedClose:
      values.expectedClose === '' ? null : new Date(values.expectedClose).toISOString(),
    accountId: values.accountId === '' ? null : values.accountId,
    contactId: values.contactId === '' ? null : values.contactId,
  };
}

export async function fetchDeals(params: ListDealsParams): Promise<DealListResponse> {
  const { data } = await api.get<DealListResponse>('/deals', { params });
  return data;
}

export async function fetchDeal(id: string): Promise<Deal> {
  const { data } = await api.get<{ deal: Deal }>(`/deals/${id}`);
  return data.deal;
}

export async function createDeal(values: DealFormValues): Promise<Deal> {
  const { data } = await api.post<{ deal: Deal }>('/deals', toPayload(values));
  return data.deal;
}

export async function updateDeal(id: string, values: DealFormValues): Promise<Deal> {
  const { data } = await api.patch<{ deal: Deal }>(`/deals/${id}`, toPayload(values));
  return data.deal;
}

export async function updateDealStage(id: string, stage: DealStage): Promise<Deal> {
  const { data } = await api.patch<{ deal: Deal }>(`/deals/${id}/stage`, { stage });
  return data.deal;
}

export async function deleteDeal(id: string): Promise<void> {
  await api.delete(`/deals/${id}`);
}
