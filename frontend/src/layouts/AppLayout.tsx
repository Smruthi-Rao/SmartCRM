import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { api } from '../lib/api';
import { useAuthStore } from '../stores/authStore';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', adminOnly: false },
  { to: '/accounts', label: 'Accounts', adminOnly: false },
  { to: '/contacts', label: 'Contacts', adminOnly: false },
  { to: '/deals', label: 'Deals', adminOnly: false },
  { to: '/activities', label: 'Activities', adminOnly: false },
  { to: '/users', label: 'Users', adminOnly: true },
];

export function AppLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);
  const visibleNav = navItems.filter((i) => !i.adminOnly || user?.role === 'ADMIN');

  async function onLogout() {
    try {
      await api.post('/auth/logout');
    } catch {
      // even if the server call fails, clear local state
    }
    clear();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex h-screen">
      <aside className="w-56 bg-slate-900 text-slate-100 p-4 flex flex-col gap-2">
        <h1 className="text-xl font-semibold mb-4">Sales CRM</h1>
        {visibleNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              clsx(
                'px-3 py-2 rounded hover:bg-slate-800',
                isActive && 'bg-brand-600 hover:bg-brand-600',
              )
            }
          >
            {item.label}
          </NavLink>
        ))}

        <div className="mt-auto pt-4 border-t border-slate-800 text-sm">
          {user && (
            <Link
              to="/profile"
              className="block px-2 pb-2 -mx-2 rounded hover:bg-slate-800 transition-colors"
            >
              <div className="font-medium text-slate-100">
                {user.firstName} {user.lastName}
              </div>
              <div className="text-xs text-slate-400">{user.email}</div>
              <div className="text-xs text-slate-500 mt-0.5">{user.role}</div>
            </Link>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="w-full text-left px-3 py-2 rounded hover:bg-slate-800 text-slate-300"
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 bg-slate-50 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
