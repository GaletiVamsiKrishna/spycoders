import { NavLink } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { NAV_LINKS } from './navigation';

/** [Topic 4] A reusable list component: renders any array of links. */
export function NavigationList({ links, className, linkClassName, onNavigate }) {
  return (
    <ul className={className}>
      {links.map((link) => (
        <li key={link.to}>
          <NavLink to={link.to} end={link.end} onClick={onNavigate} className={linkClassName}>
            {link.label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export function NavBar() {
  return (
    <nav aria-label="Main" className="hidden border-b border-slate-200 bg-white px-6 lg:block dark:border-slate-800 dark:bg-slate-900">
      <NavigationList
        links={NAV_LINKS}
        className="flex items-center justify-center gap-1"
        // [Topic 6] Active link styling via NavLink's isActive
        linkClassName={({ isActive }) =>
          cn(
            'relative block px-3 py-3.5 text-sm transition-colors hover:text-brand-700 dark:hover:text-brand-500',
            isActive
              ? 'font-medium text-brand-700 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-brand-700 dark:text-brand-500'
              : 'text-slate-700 dark:text-slate-300',
          )
        }
      />
    </nav>
  );
}
