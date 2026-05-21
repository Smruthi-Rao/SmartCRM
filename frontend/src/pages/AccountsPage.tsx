import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccounts, useDeleteAccount } from '../features/accounts/hooks';
import { AccountFormDialog } from '../features/accounts/AccountFormDialog';
import { Account } from '../features/accounts/types';

const PAGE_SIZE = 20;

export function AccountsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Account | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading, isError, error } = useAccounts({
    search: search || undefined,
    page,
    pageSize: PAGE_SIZE,
  });
  const del = useDeleteAccount();

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(account: Account) {
    setEditing(account);
    setDialogOpen(true);
  }

  async function onDelete(account: Account) {
    if (!confirm(`Delete ${account.name}? Linked contacts/deals will keep their records.`)) return;
    await del.mutateAsync(account.id);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Accounts</h2>
        <button
          onClick={openCreate}
          className="px-4 py-2 rounded bg-brand-600 hover:bg-brand-700 text-white font-medium"
        >
          New account
        </button>
      </div>

      <div className="flex gap-2">
        <input
          type="search"
          placeholder="Search by name or industry…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="input w-72"
        />
      </div>

      <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600 text-left">
            <tr>
              <Th>Name</Th>
              <Th>Industry</Th>
              <Th>Website</Th>
              <Th>Phone</Th>
              <Th>Contacts</Th>
              <Th>Deals</Th>
              <Th className="text-right pr-4">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  Loading…
                </td>
              </tr>
            )}
            {isError && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-red-600">
                  {(error as Error)?.message ?? 'Failed to load accounts'}
                </td>
              </tr>
            )}
            {data?.items.length === 0 && !isLoading && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  No accounts yet.
                </td>
              </tr>
            )}
            {data?.items.map((a) => (
              <tr key={a.id} className="border-t border-slate-100 hover:bg-slate-50">
                <Td className="font-medium">
                  <Link to={`/accounts/${a.id}`} className="text-brand-600 hover:underline">
                    {a.name}
                  </Link>
                </Td>
                <Td>{a.industry ?? '—'}</Td>
                <Td>
                  {a.website ? (
                    <a
                      href={a.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-600 hover:underline"
                    >
                      {a.website.replace(/^https?:\/\//, '')}
                    </a>
                  ) : (
                    '—'
                  )}
                </Td>
                <Td>{a.phone ?? '—'}</Td>
                <Td>{a._count.contacts}</Td>
                <Td>{a._count.deals}</Td>
                <Td className="text-right pr-4">
                  <button
                    onClick={() => openEdit(a)}
                    className="text-brand-600 hover:underline mr-3"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(a)}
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

      {data && data.total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>
            Page {data.page} of {totalPages} — {data.total} total
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 rounded border border-slate-300 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1 rounded border border-slate-300 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <AccountFormDialog
        open={dialogOpen}
        account={editing}
        onClose={() => setDialogOpen(false)}
      />
    </div>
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
