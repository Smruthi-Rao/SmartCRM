import { useState } from 'react';
import clsx from 'clsx';
import { useActivities } from '../features/activities/hooks';
import { ActivityFormDialog } from '../features/activities/ActivityFormDialog';
import { ActivityTimeline } from '../features/activities/ActivityTimeline';
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LABELS,
  Activity,
  ActivityStatusFilter,
  ActivityType,
} from '../features/activities/types';

export function ActivitiesPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState<ActivityType | ''>('');
  const [status, setStatus] = useState<ActivityStatusFilter>('open');
  const [editing, setEditing] = useState<Activity | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading, isError, error } = useActivities({
    search: search || undefined,
    type: type || undefined,
    status,
    pageSize: 200,
  });

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(activity: Activity) {
    setEditing(activity);
    setDialogOpen(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Activities</h2>
        <button
          onClick={openCreate}
          className="px-4 py-2 rounded bg-brand-600 hover:bg-brand-700 text-white font-medium"
        >
          Log activity
        </button>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <input
          type="search"
          placeholder="Search subject or notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input w-72"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as ActivityType | '')}
          className="input"
        >
          <option value="">All types</option>
          {ACTIVITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {ACTIVITY_TYPE_LABELS[t]}
            </option>
          ))}
        </select>

        <div className="ml-auto inline-flex rounded border border-slate-300 overflow-hidden text-sm">
          <StatusToggle current={status} value="open" onChange={setStatus}>
            Open
          </StatusToggle>
          <StatusToggle current={status} value="completed" onChange={setStatus}>
            Completed
          </StatusToggle>
          <StatusToggle current={status} value="all" onChange={setStatus}>
            All
          </StatusToggle>
        </div>
      </div>

      {isLoading && <div className="text-slate-500">Loading…</div>}
      {isError && (
        <div className="text-red-600">
          {(error as Error)?.message ?? 'Failed to load activities'}
        </div>
      )}

      {data && (
        <ActivityTimeline
          activities={data.items}
          onEdit={openEdit}
          emptyMessage={
            status === 'open' ? 'No open activities. Nice.' : 'No activities match these filters.'
          }
        />
      )}

      <ActivityFormDialog
        open={dialogOpen}
        activity={editing}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  );
}

function StatusToggle({
  current,
  value,
  onChange,
  children,
}: {
  current: ActivityStatusFilter;
  value: ActivityStatusFilter;
  onChange: (v: ActivityStatusFilter) => void;
  children: React.ReactNode;
}) {
  const active = current === value;
  return (
    <button
      onClick={() => onChange(value)}
      className={clsx(
        'px-3 py-1.5',
        active ? 'bg-brand-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50',
      )}
    >
      {children}
    </button>
  );
}
