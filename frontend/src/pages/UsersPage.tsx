import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import clsx from 'clsx';
import { useAuthStore } from '../stores/authStore';
import { useUsers, useUpdateUser } from '../features/users/hooks';
import { UserFormDialog } from '../features/users/UserFormDialog';
import { ROLE_LABELS, User } from '../features/users/types';

export function UsersPage() {
  const me = useAuthStore((s) => s.user);
  const [search, setSearch] = useState('');
  const [includeInactive, setIncludeInactive] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading, isError, error } = useUsers({
    search: search || undefined,
    includeInactive,
  });
  const update = useUpdateUser();

  if (me?.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  function openInvite() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(user: User) {
    setEditing(user);
    setDialogOpen(true);
  }

  async function toggleActive(user: User) {
    if (me && user.id === me.id) {
      alert('You cannot deactivate yourself.');
      return;
    }
    await update.mutateAsync({ id: user.id, values: { isActive: !user.isActive } });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Users</h2>
        <button
          onClick={openInvite}
          className="px-4 py-2 rounded bg-brand-600 hover:bg-brand-700 text-white font-medium"
        >
          Invite user
        </button>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="search"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input w-72"
        />
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={includeInactive}
            onChange={(e) => setIncludeInactive(e.target.checked)}
            className="h-4 w-4"
          />
          Show deactivated
        </label>
      </div>

      {isLoading && <div className="text-slate-500">Loading…</div>}
      {isError && (
        <div className="text-red-600">{(error as Error)?.message ?? 'Failed to load users'}</div>
      )}

      {data && (
        <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600 text-left">
              <tr>
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Role</Th>
                <Th>Status</Th>
                <Th>Last login</Th>
                <Th className="text-right pr-4">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No users match.
                  </td>
                </tr>
              )}
              {data.items.map((u) => {
                const isMe = me?.id === u.id;
                return (
                  <tr
                    key={u.id}
                    className={clsx(
                      'border-t border-slate-100 hover:bg-slate-50',
                      !u.isActive && 'opacity-60',
                    )}
                  >
                    <Td className="font-medium text-slate-900">
                      {u.firstName} {u.lastName}
                      {isMe && <span className="text-xs text-slate-400 ml-2">(you)</span>}
                    </Td>
                    <Td>{u.email}</Td>
                    <Td>{ROLE_LABELS[u.role]}</Td>
                    <Td>
                      <span
                        className={clsx(
                          'inline-block px-2 py-0.5 rounded-full text-xs font-medium',
                          u.isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600',
                        )}
                      >
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </Td>
                    <Td>{u.lastLoginAt ? u.lastLoginAt.slice(0, 10) : '—'}</Td>
                    <Td className="text-right pr-4">
                      <button
                        onClick={() => openEdit(u)}
                        className="text-brand-600 hover:underline mr-3"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => toggleActive(u)}
                        className="text-slate-600 hover:underline disabled:opacity-50"
                        disabled={isMe || update.isPending}
                      >
                        {u.isActive ? 'Deactivate' : 'Reactivate'}
                      </button>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <UserFormDialog
        open={dialogOpen}
        user={editing}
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
