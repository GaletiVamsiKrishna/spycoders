import { Link } from 'react-router-dom';

export function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="SpyCoders home">
      <svg viewBox="0 0 64 64" className="size-9" aria-hidden="true">
        <rect width="64" height="64" rx="14" className="fill-brand-700" />
        <path
          d="M42 20c-2-3-6-5-11-5-7 0-12 4-12 9 0 12 24 7 24 18 0 5-5 9-12 9-5 0-10-2-12-6"
          fill="none"
          stroke="#fff"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Spy<span className="text-brand-700 dark:text-brand-500">Coders</span>
      </span>
    </Link>
  );
}
