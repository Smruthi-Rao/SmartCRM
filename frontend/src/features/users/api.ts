import { api } from '../../lib/api';
import {
  ChangePasswordValues,
  CreateUserValues,
  Role,
  UpdateUserValues,
  User,
} from './types';

export interface ListUsersParams {
  search?: string;
  role?: Role;
  includeInactive?: boolean;
}

export async function fetchUsers(params: ListUsersParams): Promise<{ items: User[] }> {
  const { data } = await api.get<{ items: User[] }>('/users', { params });
  return data;
}

export async function createUser(values: CreateUserValues): Promise<User> {
  const { data } = await api.post<{ user: User }>('/users', values);
  return data.user;
}

export async function updateUser(id: string, values: UpdateUserValues): Promise<User> {
  const { data } = await api.patch<{ user: User }>(`/users/${id}`, values);
  return data.user;
}

export async function changeOwnPassword(values: ChangePasswordValues): Promise<void> {
  await api.post('/users/me/password', values);
}
