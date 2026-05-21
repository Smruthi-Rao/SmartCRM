export type ActivityType = 'CALL' | 'EMAIL' | 'MEETING' | 'NOTE' | 'TASK';

export const ACTIVITY_TYPES: ActivityType[] = ['CALL', 'EMAIL', 'MEETING', 'NOTE', 'TASK'];

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  CALL: 'Call',
  EMAIL: 'Email',
  MEETING: 'Meeting',
  NOTE: 'Note',
  TASK: 'Task',
};

export const ACTIVITY_TYPE_ICONS: Record<ActivityType, string> = {
  CALL: '📞',
  EMAIL: '✉️',
  MEETING: '📅',
  NOTE: '📝',
  TASK: '✅',
};

export type ActivityStatusFilter = 'open' | 'completed' | 'all';

export interface Activity {
  id: string;
  type: ActivityType;
  subject: string;
  notes: string | null;
  dueAt: string | null;
  completedAt: string | null;
  userId: string;
  contactId: string | null;
  dealId: string | null;
  createdAt: string;
  updatedAt: string;
  user: { id: string; firstName: string; lastName: string; email: string };
  contact: { id: string; firstName: string; lastName: string } | null;
  deal: { id: string; name: string } | null;
}

export interface ActivityListResponse {
  items: Activity[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ActivityFormValues {
  type: ActivityType;
  subject: string;
  notes: string;
  dueAt: string;
  contactId: string;
  dealId: string;
}
