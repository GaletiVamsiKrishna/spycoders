import { NavLink, Outlet } from 'react-router-dom';
import { Package, User } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { cn } from '@/utils/cn';

const ACCOUNT_LINKS = [
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/orders', label: 'Order History', icon: Package },
];

/** Nested layout for /profile and /orders (both protected). */
export function AccountLayout() {
  const { user } = useAuth();
  return (
    <div className="grid gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="h-fit rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
        <p className="px-3 pt-2 pb-3 text-sm">
          Signed in as <span className="block truncate font-semibold text-slate-900 dark:text-white">{user.name}</span>
        </p>
        <nav aria-label="Account sections" className="flex gap-1 md:flex-col">
          {ACCOUNT_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 items-center gap-2 rounded-md px-3 py-2 text-sm',
                  isActive ? 'bg-brand-50 font-semibold text-brand-700 dark:bg-slate-800 dark:text-brand-500' : 'hover:bg-slate-100 dark:hover:bg-slate-800',
                )
              }
            >
              <Icon className="size-4" aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
