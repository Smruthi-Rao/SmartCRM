import { api } from '../../lib/api';
import { Account, AccountFormValues, AccountListResponse } from './types';

export interface ListAccountsParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

function toPayload(values: AccountFormValues) {
  const trim = (v: string) => v.trim();
  const orNull = (v: string) => {
    const t = trim(v);
    return t === '' ? null : t;
  };
  return {
    name: trim(values.name),
    industry: orNull(values.industry),
    website: orNull(values.website),
    phone: orNull(values.phone),
    address: orNull(values.address),
  };
}

export async function fetchAccounts(params: ListAccountsParams): Promise<AccountListResponse> {
  const { data } = await api.get<AccountListResponse>('/accounts', { params });
  return data;
}

export async function fetchAccount(id: string): Promise<Account> {
  const { data } = await api.get<{ account: Account }>(`/accounts/${id}`);
  return data.account;
}

export async function createAccount(values: AccountFormValues): Promise<Account> {
  const { data } = await api.post<{ account: Account }>('/accounts', toPayload(values));
  return data.account;
}

export async function updateAccount(id: string, values: AccountFormValues): Promise<Account> {
  const { data } = await api.patch<{ account: Account }>(`/accounts/${id}`, toPayload(values));
  return data.account;
}

export async function deleteAccount(id: string): Promise<void> {
  await api.delete(`/accounts/${id}`);
}
