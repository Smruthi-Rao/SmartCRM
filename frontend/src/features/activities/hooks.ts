import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ListActivitiesParams,
  createActivity,
  deleteActivity,
  fetchActivities,
  toggleActivityComplete,
  updateActivity,
} from './api';
import { Activity, ActivityFormValues, ActivityListResponse } from './types';

const activitiesKey = (params: ListActivitiesParams) => ['activities', params] as const;

export function useActivities(params: ListActivitiesParams) {
  return useQuery({
    queryKey: activitiesKey(params),
    queryFn: () => fetchActivities(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: ActivityFormValues) => createActivity(values),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['activities'] }),
  });
}

export function useUpdateActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: ActivityFormValues }) =>
      updateActivity(id, values),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['activities'] }),
  });
}

export function useToggleActivityComplete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      toggleActivityComplete(id, completed),
    onMutate: async ({ id, completed }) => {
      await qc.cancelQueries({ queryKey: ['activities'] });
      const snapshots = qc.getQueriesData<ActivityListResponse>({ queryKey: ['activities'] });
      const nowIso = new Date().toISOString();
      snapshots.forEach(([key, data]) => {
        if (!data) return;
        qc.setQueryData<ActivityListResponse>(key, {
          ...data,
          items: data.items.map((a) =>
            a.id === id ? { ...a, completedAt: completed ? nowIso : null } : a,
          ),
        });
      });
      return { snapshots };
    },
    onError: (_err, _vars, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['activities'] }),
  });
}

export function useDeleteActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteActivity(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['activities'] }),
  });
}

export function isOverdue(activity: Activity): boolean {
  if (!activity.dueAt || activity.completedAt) return false;
  return new Date(activity.dueAt) < new Date();
}
