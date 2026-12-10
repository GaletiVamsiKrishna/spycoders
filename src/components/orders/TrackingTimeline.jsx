import { Check } from 'lucide-react';
import { getOrderProgress, ORDER_STEPS } from '@/services/orderService';
import { cn } from '@/utils/cn';

const formatDateTime = (date) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);

/** Vertical status timeline. The current status is DERIVED from the order's age. */
export function TrackingTimeline({ order }) {
  const { currentIndex } = getOrderProgress(order);
  const placedAt = new Date(order.createdAt).getTime();

  return (
    <ol className="relative space-y-6">
      {ORDER_STEPS.map((step, index) => {
        const isComplete = index <= currentIndex;
        const time = new Date(placedAt + step.afterMinutes * 60000);
        return (
          <li key={step.key} className="relative flex gap-4">
            {index < ORDER_STEPS.length - 1 && (
              <span
                className={cn('absolute top-8 left-[15px] h-[calc(100%-8px)] w-0.5', index < currentIndex ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700')}
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                'z-10 grid size-8 shrink-0 place-items-center rounded-full border-2',
                isComplete ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white text-slate-400 dark:border-slate-600 dark:bg-slate-900',
              )}
            >
              {isComplete ? <Check className="size-4" aria-hidden="true" /> : <span className="text-xs">{index + 1}</span>}
            </span>
            <div>
              <p className={cn('font-medium', isComplete ? 'text-slate-900 dark:text-white' : 'text-slate-500')}>
                {step.label}
                {index === currentIndex && <span className="ml-2 rounded bg-brand-100 px-1.5 py-0.5 text-xs text-brand-800">Current</span>}
              </p>
              <p className="text-sm text-slate-500">
                {isComplete ? formatDateTime(time) : `Expected ${formatDateTime(time)}`}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
