import { api } from '../../lib/api';
import { Contact, ContactFormValues, ContactListResponse } from './types';

export interface ListContactsParams {
  search?: string;
  accountId?: string;
  page?: number;
  pageSize?: number;
}

function toPayload(values: ContactFormValues) {
  const trim = (v: string) => v.trim();
  const orNull = (v: string) => {
    const t = trim(v);
    return t === '' ? null : t;
  };
  return {
    firstName: trim(values.firstName),
    lastName: trim(values.lastName),
    email: orNull(values.email),
    phone: orNull(values.phone),
    title: orNull(values.title),
    accountId: values.accountId === '' ? null : values.accountId,
  };
}

export async function fetchContacts(params: ListContactsParams): Promise<ContactListResponse> {
  const { data } = await api.get<ContactListResponse>('/contacts', { params });
  return data;
}

export async function fetchContact(id: string): Promise<Contact> {
  const { data } = await api.get<{ contact: Contact }>(`/contacts/${id}`);
  return data.contact;
}

export async function createContact(values: ContactFormValues): Promise<Contact> {
  const { data } = await api.post<{ contact: Contact }>('/contacts', toPayload(values));
  return data.contact;
}

export async function updateContact(id: string, values: ContactFormValues): Promise<Contact> {
  const { data } = await api.patch<{ contact: Contact }>(`/contacts/${id}`, toPayload(values));
  return data.contact;
}

export async function deleteContact(id: string): Promise<void> {
  await api.delete(`/contacts/${id}`);
}
