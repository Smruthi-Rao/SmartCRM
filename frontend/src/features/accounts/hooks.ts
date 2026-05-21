import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ListAccountsParams,
  createAccount,
  deleteAccount,
  fetchAccount,
  fetchAccounts,
  updateAccount,
} from './api';
import { AccountFormValues } from './types';

const accountsKey = (params: ListAccountsParams) => ['accounts', 'list', params] as const;
const accountKey = (id: string) => ['accounts', 'detail', id] as const;

export function useAccounts(params: ListAccountsParams) {
  return useQuery({
    queryKey: accountsKey(params),
    queryFn: () => fetchAccounts(params),
    placeholderData: (prev) => prev,
  });
}

export function useAccount(id: string | undefined) {
  return useQuery({
    queryKey: accountKey(id ?? ''),
    queryFn: () => fetchAccount(id!),
    enabled: !!id,
  });
}

export function useCreateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: AccountFormValues) => createAccount(values),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['accounts'] }),
  });
}

export function useUpdateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: AccountFormValues }) =>
      updateAccount(id, values),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['accounts'] }),
  });
}

export function useDeleteAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAccount(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounts'] });
      qc.invalidateQueries({ queryKey: ['contacts'] }); // accountId may dangle
    },
  });
}
