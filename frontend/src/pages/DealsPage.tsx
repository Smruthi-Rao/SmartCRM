import { useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { useDeals, useDeleteDeal, formatAmount } from '../features/deals/hooks';
import { DealFormDialog } from '../features/deals/DealFormDialog';
import { KanbanBoard } from '../features/deals/KanbanBoard';
import { DEAL_STAGE_LABELS, Deal } from '../features/deals/types';

type ViewMode = 'kanban' | 'list';

export function DealsPage() {
  const [view, setView] = useState<ViewMode>('kanban');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Deal | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // For the kanban we pull a large page (board view shows everything at once).
  // For the list view we'd ideally paginate; with shared data we just cap at 200.
  const { data, isLoading, isError, error } = useDeals({
    search: search || undefined,
    pageSize: 200,
  });
  const del = useDeleteDeal();

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(deal: Deal) {
    setEditing(deal);
    setDialogOpen(true);
  }

  async function onDelete(deal: Deal) {
    if (!confirm(`Delete deal "${deal.name}"?`)) return;
    await del.mutateAsync(deal.id);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Deals</h2>
        <button
          onClick={openCreate}
          className="px-4 py-2 rounded bg-brand-600 hover:bg-brand-700 text-white font-medium"
        >
          New deal
        </button>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <input
          type="search"
          placeholder="Search by name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input w-72"
        />
        <div className="ml-auto inline-flex rounded border border-slate-300 overflow-hidden text-sm">
          <ViewToggle current={view} value="kanban" onChange={setView}>
            Kanban
          </ViewToggle>
          <ViewToggle current={view} value="list" onChange={setView}>
            List
          </ViewToggle>
        </div>
      </div>

      {isLoading && <div className="text-slate-500">Loading…</div>}
      {isError && (
        <div className="text-red-600">{(error as Error)?.message ?? 'Failed to load deals'}</div>
      )}

      {data && view === 'kanban' && <KanbanBoard deals={data.items} />}

      {data && view === 'list' && (
        <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600 text-left">
              <tr>
                <Th>Name</Th>
                <Th>Stage</Th>
                <Th>Amount</Th>
                <Th>Probability</Th>
                <Th>Account</Th>
                <Th>Contact</Th>
                <Th>Expected close</Th>
                <Th>Owner</Th>
                <Th className="text-right pr-4">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    No deals yet.
                  </td>
                </tr>
              )}
              {data.items.map((d) => (
                <tr key={d.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <Td className="font-medium">
                    <Link to={`/deals/${d.id}`} className="text-brand-600 hover:underline">
                      {d.name}
                    </Link>
                  </Td>
                  <Td>{DEAL_STAGE_LABELS[d.stage]}</Td>
                  <Td>{formatAmount(d.amount, d.currency)}</Td>
                  <Td>{d.probability}%</Td>
                  <Td>
                    {d.account ? (
                      <Link
                        to={`/accounts/${d.account.id}`}
                        className="text-brand-600 hover:underline"
                      >
                        {d.account.name}
                      </Link>
                    ) : (
                      '—'
                    )}
                  </Td>
                  <Td>
                    {d.contact ? (
                      <Link
                        to={`/contacts/${d.contact.id}`}
                        className="text-brand-600 hover:underline"
                      >
                        {d.contact.firstName} {d.contact.lastName}
                      </Link>
                    ) : (
                      '—'
                    )}
                  </Td>
                  <Td>{d.expectedClose ? d.expectedClose.slice(0, 10) : '—'}</Td>
                  <Td>
                    {d.owner.firstName} {d.owner.lastName}
                  </Td>
                  <Td className="text-right pr-4">
                    <button
                      onClick={() => openEdit(d)}
                      className="text-brand-600 hover:underline mr-3"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(d)}
                      className="text-red-600 hover:underline disabled:opacity-50"
                      disabled={del.isPending}
                    >
                      Delete
                    </button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <DealFormDialog open={dialogOpen} deal={editing} onClose={() => setDialogOpen(false)} />
    </div>
  );
}

function ViewToggle({
  current,
  value,
  onChange,
  children,
}: {
  current: ViewMode;
  value: ViewMode;
  onChange: (v: ViewMode) => void;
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

function Th({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <th className={`px-4 py-2 font-medium ${className}`}>{children}</th>;
}

function Td({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={`px-4 py-2 text-slate-700 ${className}`}>{children}</td>;
}
