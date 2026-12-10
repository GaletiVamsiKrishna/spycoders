import { Link } from 'react-router-dom';

/** Icon + label link used for Account / Wishlist / Cart, with an optional count bubble. */
export function HeaderIconLink({ to, icon: Icon, label, count }) {
  return (
    <Link
      to={to}
      aria-label={count !== undefined ? `${label} (${count} items)` : label}
      className="relative flex flex-col items-center gap-0.5 rounded-md px-2 py-1 text-slate-700 hover:text-brand-700 dark:text-slate-200 dark:hover:text-brand-500"
    >
      <Icon className="size-6" aria-hidden="true" />
      <span className="hidden text-[11px] font-medium sm:block">{label}</span>
      {/* count can be 0, so compare explicitly — `{count && …}` would render a stray "0" */}
      {count !== undefined && (
        <span
          className="absolute -top-1 right-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-700 px-1 text-[10px] font-bold text-white"
          aria-hidden="true"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
