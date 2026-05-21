import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAccount, useDeleteAccount } from '../features/accounts/hooks';
import { AccountFormDialog } from '../features/accounts/AccountFormDialog';
import { useContacts } from '../features/contacts/hooks';
import { useDeals, formatAmount } from '../features/deals/hooks';
import { useActivities } from '../features/activities/hooks';
import { ActivityFormDialog } from '../features/activities/ActivityFormDialog';
import { ActivityTimeline } from '../features/activities/ActivityTimeline';
import { Activity } from '../features/activities/types';
import { DEAL_STAGE_LABELS } from '../features/deals/types';

export function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const accountQuery = useAccount(id);
  const contactsQuery = useContacts({ accountId: id, pageSize: 100 });
  const dealsQuery = useDeals({ accountId: id, pageSize: 100 });
  const activitiesQuery = useActivities({ accountId: id, pageSize: 100 });
  const del = useDeleteAccount();

  const [editOpen, setEditOpen] = useState(false);
  const [activityDialog, setActivityDialog] = useState<{
    open: boolean;
    editing: Activity | null;
  }>({ open: false, editing: null });

  if (accountQuery.isLoading) return <div className="text-slate-500">Loading…</div>;
  if (accountQuery.isError || !accountQuery.data)
    return <div className="text-red-600">Account not found.</div>;

  const account = accountQuery.data;
  const activities = activitiesQuery.data?.items ?? [];

  async function onDelete() {
    if (!confirm(`Delete ${account.name}? Linked contacts/deals will keep their records.`))
      return;
    await del.mutateAsync(account.id);
    navigate('/accounts');
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="text-sm text-slate-500">
        <Link to="/accounts" className="hover:underline">
          Accounts
        </Link>{' '}
        / <span className="text-slate-700">{account.name}</span>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">{account.name}</h2>
          <div className="text-sm text-slate-500 mt-1">
            {account.industry ?? 'No industry'} · Owned by{' '}
            {account.owner.firstName} {account.owner.lastName}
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

      <InfoCard>
        <InfoRow label="Website">
          {account.website ? (
            <a
              href={account.website}
              target="_blank"
              rel="noreferrer"
              className="text-brand-600 hover:underline"
            >
              {account.website}
            </a>
          ) : (
            '—'
          )}
        </InfoRow>
        <InfoRow label="Phone">{account.phone ?? '—'}</InfoRow>
        <InfoRow label="Address">
          {account.address ? (
            <span className="whitespace-pre-wrap">{account.address}</span>
          ) : (
            '—'
          )}
        </InfoRow>
      </InfoCard>

      <Section title={`Contacts (${contactsQuery.data?.total ?? 0})`}>
        {contactsQuery.data && contactsQuery.data.items.length > 0 ? (
          <ul className="bg-white border border-slate-200 rounded divide-y divide-slate-100">
            {contactsQuery.data.items.map((c) => (
              <li key={c.id} className="px-4 py-2 flex justify-between text-sm">
                <Link
                  to={`/contacts/${c.id}`}
                  className="text-brand-600 hover:underline font-medium"
                >
                  {c.firstName} {c.lastName}
                </Link>
                <span className="text-slate-500">
                  {c.title ?? ''}
                  {c.title && c.email ? ' · ' : ''}
                  {c.email ?? ''}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyHint>No contacts linked to this account.</EmptyHint>
        )}
      </Section>

      <Section title={`Deals (${dealsQuery.data?.total ?? 0})`}>
        {dealsQuery.data && dealsQuery.data.items.length > 0 ? (
          <ul className="bg-white border border-slate-200 rounded divide-y divide-slate-100">
            {dealsQuery.data.items.map((d) => (
              <li
                key={d.id}
                className="px-4 py-2 flex items-center justify-between text-sm"
              >
                <Link
                  to={`/deals/${d.id}`}
                  className="text-brand-600 hover:underline font-medium"
                >
                  {d.name}
                </Link>
                <span className="text-slate-500">
                  {DEAL_STAGE_LABELS[d.stage]} · {formatAmount(d.amount, d.currency)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyHint>No deals linked to this account.</EmptyHint>
        )}
      </Section>

      <Section
        title={`Activity (${activities.length})`}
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
          activities={activities}
          onEdit={(activity) => setActivityDialog({ open: true, editing: activity })}
        />
      </Section>

      <AccountFormDialog
        open={editOpen}
        account={account}
        onClose={() => setEditOpen(false)}
      />
      <ActivityFormDialog
        open={activityDialog.open}
        activity={activityDialog.editing}
        onClose={() => setActivityDialog({ open: false, editing: null })}
      />
    </div>
  );
}

function InfoCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
      <dl className="grid grid-cols-1 md:grid-cols-3 gap-4">{children}</dl>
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

function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-sm text-slate-500 text-center py-6 bg-white border border-slate-200 rounded">
      {children}
    </div>
  );
}
