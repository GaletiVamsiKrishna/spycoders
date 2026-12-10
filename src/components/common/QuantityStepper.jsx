import { Minus, Plus } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * A "controlled" stepper: it does not own the number. The parent passes `value`
 * and is told about changes through `onChange` (one-way data flow).
 */
export function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'md', label = 'Quantity' }) {
  const buttonClass = cn(
    'grid place-items-center text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800',
    size === 'sm' ? 'size-8' : 'size-10',
  );

  return (
    <div
      className="inline-flex items-center rounded-md border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900"
      role="group"
      aria-label={label}
    >
      <button type="button" className={buttonClass} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus className="size-4" />
      </button>
      <span className={cn('min-w-8 text-center font-semibold tabular-nums', size === 'sm' ? 'text-sm' : '')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={buttonClass} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="size-4" />
      </button>
    </div>
  );
}
