import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ListUsersParams,
  changeOwnPassword,
  createUser,
  fetchUsers,
  updateUser,
} from './api';
import { ChangePasswordValues, CreateUserValues, UpdateUserValues } from './types';

const usersKey = (params: ListUsersParams) => ['users', 'list', params] as const;

export function useUsers(params: ListUsersParams) {
  return useQuery({
    queryKey: usersKey(params),
    queryFn: () => fetchUsers(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: CreateUserValues) => createUser(values),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: UpdateUserValues }) =>
      updateUser(id, values),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
}

export function useChangeOwnPassword() {
  return useMutation({
    mutationFn: (values: ChangePasswordValues) => changeOwnPassword(values),
  });
}
