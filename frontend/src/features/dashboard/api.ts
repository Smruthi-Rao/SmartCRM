import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { ActivityType } from '../activities/types';
import { DealStage } from '../deals/types';

export interface DashboardStats {
  pipeline: {
    openDealCount: number;
    amount: string;
    weightedAmount: string;
  };
  byStage: { stage: DealStage; count: number; amount: string }[];
  closingThisMonth: { count: number; amount: string };
  winRate: { windowDays: number; won: number; lost: number; rate: number | null };
  tasks: { open: number; overdue: number };
  recentActivities: {
    id: string;
    type: ActivityType;
    subject: string;
    dueAt: string | null;
    completedAt: string | null;
    createdAt: string;
    user: { firstName: string; lastName: string };
    contact: { id: string; firstName: string; lastName: string } | null;
    deal: { id: string; name: string } | null;
  }[];
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get<DashboardStats>('/dashboard/stats');
  return data;
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: fetchDashboardStats,
    refetchOnMount: 'always',
  });
}
