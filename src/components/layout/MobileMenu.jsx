import { useEffect, useRef } from 'react';
import { Moon, Sun, X } from 'lucide-react';
import { usePreferences } from '@/context/PreferencesContext';
import { cn } from '@/utils/cn';
import { CategoryNav } from './CategoryNav';
import { Logo } from './Logo';
import { NavigationList } from './NavBar';
import { NAV_LINKS } from './navigation';

/** Slide-in drawer for small screens (< 1024px). Closes on Escape, backdrop click or navigation. */
export function MobileMenu({ isOpen, onClose }) {
  const closeButtonRef = useRef(null);
  const { theme, toggleTheme } = usePreferences();

  useEffect(() => {
    if (!isOpen) return undefined;
    closeButtonRef.current?.focus(); // focus management: move focus into the drawer
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; // stop the page scrolling behind the drawer
    const onKeyDown = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div className={cn('fixed inset-0 z-50 lg:hidden', !isOpen && 'pointer-events-none')} aria-hidden={!isOpen}>
      <div
        className={cn('absolute inset-0 bg-slate-900/50 transition-opacity', isOpen ? 'opacity-100' : 'opacity-0')}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!isOpen}
        className={cn(
          'absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col overflow-y-auto bg-white shadow-xl transition-transform dark:bg-slate-900',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
          <Logo />
          <button ref={closeButtonRef} type="button" onClick={onClose} className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>
        <nav aria-label="Mobile">
          <NavigationList
            links={NAV_LINKS}
            onNavigate={onClose}
            className="border-b border-slate-200 py-2 dark:border-slate-800"
            linkClassName={({ isActive }) =>
              cn('block px-4 py-2.5 text-sm', isActive ? 'font-semibold text-brand-700' : 'text-slate-700 dark:text-slate-300')
            }
          />
        </nav>
        <p className="px-4 pt-4 text-xs font-semibold tracking-wide text-slate-500 uppercase">Categories</p>
        <CategoryNav onNavigate={onClose} />
        <button type="button" onClick={toggleTheme} className="m-4 mt-auto flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
          {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          {theme === 'dark' ? 'Light theme' : 'Dark theme'}
        </button>
      </aside>
    </div>
  );
}
