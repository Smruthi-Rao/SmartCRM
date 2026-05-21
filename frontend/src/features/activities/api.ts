import { api } from '../../lib/api';
import {
  Activity,
  ActivityFormValues,
  ActivityListResponse,
  ActivityStatusFilter,
  ActivityType,
} from './types';

export interface ListActivitiesParams {
  search?: string;
  type?: ActivityType;
  status?: ActivityStatusFilter;
  contactId?: string;
  dealId?: string;
  accountId?: string;
  userId?: string;
  page?: number;
  pageSize?: number;
}

function toPayload(values: ActivityFormValues) {
  const trim = (v: string) => v.trim();
  return {
    type: values.type,
    subject: trim(values.subject),
    notes: trim(values.notes) === '' ? null : trim(values.notes),
    dueAt: values.dueAt === '' ? null : new Date(values.dueAt).toISOString(),
    contactId: values.contactId === '' ? null : values.contactId,
    dealId: values.dealId === '' ? null : values.dealId,
  };
}

export async function fetchActivities(
  params: ListActivitiesParams,
): Promise<ActivityListResponse> {
  const { data } = await api.get<ActivityListResponse>('/activities', { params });
  return data;
}

export async function createActivity(values: ActivityFormValues): Promise<Activity> {
  const { data } = await api.post<{ activity: Activity }>('/activities', toPayload(values));
  return data.activity;
}

export async function updateActivity(
  id: string,
  values: ActivityFormValues,
): Promise<Activity> {
  const { data } = await api.patch<{ activity: Activity }>(
    `/activities/${id}`,
    toPayload(values),
  );
  return data.activity;
}

export async function toggleActivityComplete(id: string, completed: boolean): Promise<Activity> {
  const { data } = await api.patch<{ activity: Activity }>(`/activities/${id}/complete`, {
    completed,
  });
  return data.activity;
}

export async function deleteActivity(id: string): Promise<void> {
  await api.delete(`/activities/${id}`);
}
