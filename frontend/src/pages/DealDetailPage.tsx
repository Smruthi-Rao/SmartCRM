import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import clsx from 'clsx';
import {
  useDeal,
  useDeleteDeal,
  useUpdateDealStage,
  formatAmount,
} from '../features/deals/hooks';
import { DealFormDialog } from '../features/deals/DealFormDialog';
import { DEAL_STAGES, DEAL_STAGE_LABELS, Deal } from '../features/deals/types';
import { useActivities } from '../features/activities/hooks';
import { ActivityFormDialog } from '../features/activities/ActivityFormDialog';
import { ActivityTimeline } from '../features/activities/ActivityTimeline';
import { Activity } from '../features/activities/types';

export function DealDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dealQuery = useDeal(id);
  const activitiesQuery = useActivities({ dealId: id, pageSize: 100 });
  const del = useDeleteDeal();
  const updateStage = useUpdateDealStage();

  const [editOpen, setEditOpen] = useState(false);
  const [activityDialog, setActivityDialog] = useState<{
    open: boolean;
    editing: Activity | null;
  }>({ open: false, editing: null });

  if (dealQuery.isLoading) return <div className="text-slate-500">Loading…</div>;
  if (dealQuery.isError || !dealQuery.data)
    return <div className="text-red-600">Deal not found.</div>;

  const deal: Deal = dealQuery.data;

  async function onDelete() {
    if (!confirm(`Delete deal "${deal.name}"?`)) return;
    await del.mutateAsync(deal.id);
    navigate('/deals');
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="text-sm text-slate-500">
        <Link to="/deals" className="hover:underline">
          Deals
        </Link>{' '}
        / <span className="text-slate-700">{deal.name}</span>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">{deal.name}</h2>
          <div className="text-2xl font-semibold text-emerald-700 mt-1">
            {formatAmount(deal.amount, deal.currency)}
          </div>
          <div className="text-sm text-slate-500 mt-1">
            Owned by {deal.owner.firstName} {deal.owner.lastName}
            {deal.expectedClose && <> · Expected close {deal.expectedClose.slice(0, 10)}</>}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setEditOpen(true)}
            className="px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-1.5 rounded border border-red-300 text-red-700 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">Stage</div>
        <div className="flex flex-wrap gap-1">
          {DEAL_STAGES.map((stage) => {
            const active = deal.stage === stage;
            return (
              <button
                key={stage}
                onClick={() => updateStage.mutate({ id: deal.id, stage })}
                disabled={active || updateStage.isPending}
                className={clsx(
                  'px-3 py-1.5 rounded-full text-sm border transition-colors',
                  active
                    ? 'bg-brand-600 border-brand-600 text-white cursor-default'
                    : 'bg-white border-slate-300 text-slate-700 hover:border-brand-400 hover:text-brand-700',
                )}
              >
                {DEAL_STAGE_LABELS[stage]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <dl className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <InfoRow label="Probability">{deal.probability}%</InfoRow>
          <InfoRow label="Account">
            {deal.account ? (
              <Link
                to={`/accounts/${deal.account.id}`}
                className="text-brand-600 hover:underline"
              >
                {deal.account.name}
              </Link>
            ) : (
              '—'
            )}
          </InfoRow>
          <InfoRow label="Primary contact">
            {deal.contact ? (
              <Link
                to={`/contacts/${deal.contact.id}`}
                className="text-brand-600 hover:underline"
              >
                {deal.contact.firstName} {deal.contact.lastName}
              </Link>
            ) : (
              '—'
            )}
          </InfoRow>
          <InfoRow label={deal.closedAt ? 'Closed' : 'Created'}>
            {(deal.closedAt ?? deal.createdAt).slice(0, 10)}
          </InfoRow>
        </dl>
      </div>

      <Section
        title={`Activity (${activitiesQuery.data?.total ?? 0})`}
        action={
          <button
            onClick={() => setActivityDialog({ open: true, editing: null })}
            className="text-sm px-3 py-1.5 rounded bg-brand-600 hover:bg-brand-700 text-white"
          >
            Log activity
          </button>
        }
      >
        <ActivityTimeline
          activities={activitiesQuery.data?.items ?? []}
          onEdit={(activity) => setActivityDialog({ open: true, editing: activity })}
          hideLinks
        />
      </Section>

      <DealFormDialog open={editOpen} deal={deal} onClose={() => setEditOpen(false)} />
      <ActivityFormDialog
        open={activityDialog.open}
        activity={activityDialog.editing}
        defaultDealId={deal.id}
        onClose={() => setActivityDialog({ open: false, editing: null })}
      />
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="text-sm text-slate-800 mt-1">{children}</dd>
    </div>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-slate-800">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}
