import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ListContactsParams,
  createContact,
  deleteContact,
  fetchContact,
  fetchContacts,
  updateContact,
} from './api';
import { ContactFormValues } from './types';

const contactsKey = (params: ListContactsParams) => ['contacts', 'list', params] as const;
const contactKey = (id: string) => ['contacts', 'detail', id] as const;

export function useContacts(params: ListContactsParams) {
  return useQuery({
    queryKey: contactsKey(params),
    queryFn: () => fetchContacts(params),
    placeholderData: (prev) => prev,
  });
}

export function useContact(id: string | undefined) {
  return useQuery({
    queryKey: contactKey(id ?? ''),
    queryFn: () => fetchContact(id!),
    enabled: !!id,
  });
}

export function useCreateContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: ContactFormValues) => createContact(values),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['contacts'] }),
  });
}

export function useUpdateContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: ContactFormValues }) =>
      updateContact(id, values),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['contacts'] }),
  });
}

export function useDeleteContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteContact(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['contacts'] }),
  });
}
