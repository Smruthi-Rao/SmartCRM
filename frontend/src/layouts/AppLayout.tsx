import { NavLink, Outlet } from 'react-router-dom';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/contacts', label: 'Contacts' },
  { to: '/deals', label: 'Deals' },
];

export function AppLayout() {
  return (
    <div className="flex h-full">
      <aside className="w-56 bg-slate-900 text-slate-100 p-4 flex flex-col gap-2">
        <h1 className="text-xl font-semibold mb-4">Sales CRM</h1>
        {navItems.map((item) => (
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
      </aside>
      <main className="flex-1 p-6 bg-slate-50 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
