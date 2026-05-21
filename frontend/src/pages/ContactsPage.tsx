import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContacts, useDeleteContact } from '../features/contacts/hooks';
import { ContactFormDialog } from '../features/contacts/ContactFormDialog';
import { Contact } from '../features/contacts/types';

const PAGE_SIZE = 20;

export function ContactsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading, isError, error } = useContacts({
    search: search || undefined,
    page,
    pageSize: PAGE_SIZE,
  });
  const del = useDeleteContact();

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(contact: Contact) {
    setEditing(contact);
    setDialogOpen(true);
  }

  async function onDelete(contact: Contact) {
    if (!confirm(`Delete ${contact.firstName} ${contact.lastName}?`)) return;
    await del.mutateAsync(contact.id);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Contacts</h2>
        <button
          onClick={openCreate}
          className="px-4 py-2 rounded bg-brand-600 hover:bg-brand-700 text-white font-medium"
        >
          New contact
        </button>
      </div>

      <div className="flex gap-2">
        <input
          type="search"
          placeholder="Search by name or email…"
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
              <Th>Email</Th>
              <Th>Account</Th>
              <Th>Phone</Th>
              <Th>Title</Th>
              <Th>Owner</Th>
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
                  {(error as Error)?.message ?? 'Failed to load contacts'}
                </td>
              </tr>
            )}
            {data?.items.length === 0 && !isLoading && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  No contacts yet.
                </td>
              </tr>
            )}
            {data?.items.map((c) => (
              <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
                <Td className="font-medium">
                  <Link to={`/contacts/${c.id}`} className="text-brand-600 hover:underline">
                    {c.firstName} {c.lastName}
                  </Link>
                </Td>
                <Td>{c.email ?? '—'}</Td>
                <Td>
                  {c.account ? (
                    <Link
                      to={`/accounts/${c.account.id}`}
                      className="text-brand-600 hover:underline"
                    >
                      {c.account.name}
                    </Link>
                  ) : (
                    '—'
                  )}
                </Td>
                <Td>{c.phone ?? '—'}</Td>
                <Td>{c.title ?? '—'}</Td>
                <Td>
                  {c.owner.firstName} {c.owner.lastName}
                </Td>
                <Td className="text-right pr-4">
                  <button
                    onClick={() => openEdit(c)}
                    className="text-brand-600 hover:underline mr-3"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(c)}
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

      <ContactFormDialog
        open={dialogOpen}
        contact={editing}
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
