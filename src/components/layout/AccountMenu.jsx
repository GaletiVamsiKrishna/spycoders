import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, User, UserCircle } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useClickOutside } from '@/hooks/useClickOutside';
import { HeaderIconLink } from './HeaderIconLink';

/**
 * [Topic 5] Conditional rendering: logged-out users see a link to /login;
 * logged-in users see their first name and a dropdown menu.
 */
export function AccountMenu() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useClickOutside(menuRef, () => setIsOpen(false), isOpen);

  if (!user) {
    return <HeaderIconLink to="/login" icon={User} label="Account" />;
  }

  function handleLogout() {
    setIsOpen(false);
    logout();
    toast.info('You have been logged out');
    navigate('/');
  }

  const firstName = user.name.split(' ')[0];
  const itemClass =
    'flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800';

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`Account menu for ${firstName}`}
        className="flex flex-col items-center gap-0.5 rounded-md px-2 py-1 text-slate-700 hover:text-brand-700 dark:text-slate-200"
      >
        <UserCircle className="size-6 text-brand-700 dark:text-brand-500" aria-hidden="true" />
        <span className="hidden max-w-16 truncate text-[11px] font-medium sm:block">Hi, {firstName}</span>
      </button>
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-52 animate-fade-in rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <p className="truncate px-3 py-2 text-xs text-slate-500">{user.email}</p>
          <Link role="menuitem" to="/profile" className={itemClass} onClick={() => setIsOpen(false)}>
            <User className="size-4" aria-hidden="true" /> My profile
          </Link>
          <Link role="menuitem" to="/orders" className={itemClass} onClick={() => setIsOpen(false)}>
            <Package className="size-4" aria-hidden="true" /> My orders
          </Link>
          <button role="menuitem" type="button" className={`${itemClass} text-red-600`} onClick={handleLogout}>
            <LogOut className="size-4" aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
