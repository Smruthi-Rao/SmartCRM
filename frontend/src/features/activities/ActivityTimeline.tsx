import clsx from 'clsx';
import { useDeleteActivity, useToggleActivityComplete, isOverdue } from './hooks';
import { ACTIVITY_TYPE_ICONS, ACTIVITY_TYPE_LABELS, Activity } from './types';

interface Props {
  activities: Activity[];
  onEdit: (activity: Activity) => void;
  /** Hide the linked-record line (e.g. when shown inside that record's detail page). */
  hideLinks?: boolean;
  emptyMessage?: string;
}

export function ActivityTimeline({
  activities,
  onEdit,
  hideLinks,
  emptyMessage = 'No activities yet.',
}: Props) {
  const toggle = useToggleActivityComplete();
  const del = useDeleteActivity();

  if (activities.length === 0) {
    return (
      <div className="text-sm text-slate-500 text-center py-8 bg-white border border-slate-200 rounded">
        {emptyMessage}
      </div>
    );
  }

  const groups = groupByDay(activities);

  return (
    <div className="flex flex-col gap-4">
      {groups.map(({ label, items }) => (
        <div key={label}>
          <div className="text-xs uppercase tracking-wide text-slate-500 mb-2 px-1">{label}</div>
          <div className="bg-white border border-slate-200 rounded divide-y divide-slate-100">
            {items.map((a) => {
              const overdue = isOverdue(a);
              const done = !!a.completedAt;
              return (
                <div
                  key={a.id}
                  className={clsx(
                    'flex gap-3 p-3',
                    done && 'opacity-60',
                    overdue && !done && 'bg-red-50/40',
                  )}
                >
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={(e) =>
                      toggle.mutate({ id: a.id, completed: e.target.checked })
                    }
                    className="mt-1 h-4 w-4"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm">
                      <span aria-hidden>{ACTIVITY_TYPE_ICONS[a.type]}</span>
                      <span className="font-medium text-slate-900 truncate">{a.subject}</span>
                      <span className="text-xs text-slate-500">
                        {ACTIVITY_TYPE_LABELS[a.type]}
                      </span>
                      {overdue && !done && (
                        <span className="text-xs text-red-600 font-medium">Overdue</span>
                      )}
                    </div>
                    {a.notes && (
                      <div className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">
                        {a.notes}
                      </div>
                    )}
                    <div className="text-xs text-slate-500 mt-1 flex gap-2 flex-wrap">
                      {a.dueAt && <span>Due {formatDateTime(a.dueAt)}</span>}
                      {done && a.completedAt && (
                        <span>Done {formatDateTime(a.completedAt)}</span>
                      )}
                      <span>
                        by {a.user.firstName} {a.user.lastName}
                      </span>
                      {!hideLinks && (a.contact || a.deal) && (
                        <span className="text-slate-400">
                          ·
                          {a.contact && (
                            <span className="ml-1">
                              {a.contact.firstName} {a.contact.lastName}
                            </span>
                          )}
                          {a.contact && a.deal && <span className="mx-1">/</span>}
                          {a.deal && <span>{a.deal.name}</span>}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <button
                      onClick={() => onEdit(a)}
                      className="text-brand-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Delete activity?')) del.mutate(a.id);
                      }}
                      className="text-red-600 hover:underline disabled:opacity-50"
                      disabled={del.isPending}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function groupByDay(activities: Activity[]): { label: string; items: Activity[] }[] {
  // Sort key: open items with dueAt first (ascending due), then by createdAt desc.
  const sorted = [...activities].sort((a, b) => {
    const aOpen = !a.completedAt;
    const bOpen = !b.completedAt;
    if (aOpen !== bOpen) return aOpen ? -1 : 1;
    const aKey = a.dueAt ?? a.createdAt;
    const bKey = b.dueAt ?? b.createdAt;
    if (aOpen) return new Date(aKey).getTime() - new Date(bKey).getTime();
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const today = startOfDay(new Date());
  const tomorrow = addDays(today, 1);
  const yesterday = addDays(today, -1);

  const buckets = new Map<string, Activity[]>();
  for (const a of sorted) {
    const ref = a.dueAt ?? a.createdAt;
    const day = startOfDay(new Date(ref));
    let label: string;
    if (day.getTime() === today.getTime()) label = 'Today';
    else if (day.getTime() === tomorrow.getTime()) label = 'Tomorrow';
    else if (day.getTime() === yesterday.getTime()) label = 'Yesterday';
    else if (day < today)
      label = day.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    else
      label = day.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

    if (!buckets.has(label)) buckets.set(label, []);
    buckets.get(label)!.push(a);
  }

  return Array.from(buckets.entries()).map(([label, items]) => ({ label, items }));
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
