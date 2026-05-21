import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ListDealsParams,
  createDeal,
  deleteDeal,
  fetchDeal,
  fetchDeals,
  updateDeal,
  updateDealStage,
} from './api';
import { Deal, DealFormValues, DealListResponse, DealStage } from './types';

const dealsKey = (params: ListDealsParams) => ['deals', 'list', params] as const;
const dealKey = (id: string) => ['deals', 'detail', id] as const;

export function useDeals(params: ListDealsParams) {
  return useQuery({
    queryKey: dealsKey(params),
    queryFn: () => fetchDeals(params),
    placeholderData: (prev) => prev,
  });
}

export function useDeal(id: string | undefined) {
  return useQuery({
    queryKey: dealKey(id ?? ''),
    queryFn: () => fetchDeal(id!),
    enabled: !!id,
  });
}

export function useCreateDeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: DealFormValues) => createDeal(values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['deals'] });
      qc.invalidateQueries({ queryKey: ['accounts'] });
    },
  });
}

export function useUpdateDeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: DealFormValues }) =>
      updateDeal(id, values),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['deals'] }),
  });
}

export function useUpdateDealStage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: DealStage }) => updateDealStage(id, stage),
    // Optimistic update so the card snaps to the new column immediately.
    onMutate: async ({ id, stage }) => {
      await qc.cancelQueries({ queryKey: ['deals'] });
      const listSnapshots = qc.getQueriesData<DealListResponse>({
        queryKey: ['deals', 'list'],
      });
      listSnapshots.forEach(([key, data]) => {
        if (!data) return;
        qc.setQueryData<DealListResponse>(key, {
          ...data,
          items: data.items.map((d) => (d.id === id ? { ...d, stage } : d)),
        });
      });
      return { listSnapshots };
    },
    onError: (_err, _vars, ctx) => {
      ctx?.listSnapshots.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['deals'] });
    },
  });
}

export function useDeleteDeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDeal(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['deals'] });
      qc.invalidateQueries({ queryKey: ['accounts'] });
    },
  });
}

export function formatAmount(amount: Deal['amount'], currency: string): string {
  const n = Number(amount);
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString()}`;
  }
}
