import { Star } from 'lucide-react';

/** Five stars filled according to `value` (e.g. 4.3), plus an optional review count. */
export function Rating({ value, count, size = 'sm' }) {
  const starSize = size === 'sm' ? 'size-3.5' : 'size-4.5';
  return (
    <div className="flex items-center gap-1" aria-label={`Rated ${value} out of 5`}>
      <div className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${value >= star - 0.25 ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700'}`}
          />
        ))}
      </div>
      {count !== undefined && <span className="text-xs text-slate-500 dark:text-slate-400">({count})</span>}
    </div>
  );
}
