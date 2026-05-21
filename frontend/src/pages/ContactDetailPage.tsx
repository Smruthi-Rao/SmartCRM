import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useContact, useDeleteContact } from '../features/contacts/hooks';
import { ContactFormDialog } from '../features/contacts/ContactFormDialog';
import { useDeals, formatAmount } from '../features/deals/hooks';
import { useActivities } from '../features/activities/hooks';
import { ActivityFormDialog } from '../features/activities/ActivityFormDialog';
import { ActivityTimeline } from '../features/activities/ActivityTimeline';
import { Activity } from '../features/activities/types';
import { DEAL_STAGE_LABELS } from '../features/deals/types';

export function ContactDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const contactQuery = useContact(id);
  const dealsQuery = useDeals({ contactId: id, pageSize: 100 });
  const activitiesQuery = useActivities({ contactId: id, pageSize: 100 });
  const del = useDeleteContact();

  const [editOpen, setEditOpen] = useState(false);
  const [activityDialog, setActivityDialog] = useState<{
    open: boolean;
    editing: Activity | null;
  }>({ open: false, editing: null });

  if (contactQuery.isLoading) return <div className="text-slate-500">Loading…</div>;
  if (contactQuery.isError || !contactQuery.data)
    return <div className="text-red-600">Contact not found.</div>;

  const contact = contactQuery.data;

  async function onDelete() {
    if (!confirm(`Delete ${contact.firstName} ${contact.lastName}?`)) return;
    await del.mutateAsync(contact.id);
    navigate('/contacts');
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="text-sm text-slate-500">
        <Link to="/contacts" className="hover:underline">
          Contacts
        </Link>{' '}
        /{' '}
        <span className="text-slate-700">
          {contact.firstName} {contact.lastName}
        </span>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">
            {contact.firstName} {contact.lastName}
          </h2>
          <div className="text-sm text-slate-500 mt-1">
            {contact.title ?? 'No title'}
            {contact.account && (
              <>
                {' · '}
                <Link to={`/accounts/${contact.account.id}`} className="hover:underline">
                  {contact.account.name}
                </Link>
              </>
            )}
            {' · Owned by '}
            {contact.owner.firstName} {contact.owner.lastName}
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
        <dl className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InfoRow label="Email">
            {contact.email ? (
              <a href={`mailto:${contact.email}`} className="text-brand-600 hover:underline">
                {contact.email}
              </a>
            ) : (
              '—'
            )}
          </InfoRow>
          <InfoRow label="Phone">
            {contact.phone ? (
              <a href={`tel:${contact.phone}`} className="text-brand-600 hover:underline">
                {contact.phone}
              </a>
            ) : (
              '—'
            )}
          </InfoRow>
          <InfoRow label="Account">
            {contact.account ? (
              <Link
                to={`/accounts/${contact.account.id}`}
                className="text-brand-600 hover:underline"
              >
                {contact.account.name}
              </Link>
            ) : (
              '—'
            )}
          </InfoRow>
        </dl>
      </div>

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
          <EmptyHint>No deals linked to this contact.</EmptyHint>
        )}
      </Section>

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

      <ContactFormDialog
        open={editOpen}
        contact={contact}
        onClose={() => setEditOpen(false)}
      />
      <ActivityFormDialog
        open={activityDialog.open}
        activity={activityDialog.editing}
        defaultContactId={contact.id}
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

function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-sm text-slate-500 text-center py-6 bg-white border border-slate-200 rounded">
      {children}
    </div>
  );
}
