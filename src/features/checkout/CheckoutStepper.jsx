import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { CHECKOUT_STEPS } from './checkoutReducer';

export function CheckoutStepper({ currentStep, onStepClick, canVisit }) {
  const currentIndex = CHECKOUT_STEPS.findIndex((step) => step.id === currentStep);

  return (
    <ol className="mb-6 flex items-center gap-2" aria-label="Checkout progress">
      {CHECKOUT_STEPS.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <li key={step.id} className="flex flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => onStepClick(step.id)}
              disabled={!canVisit(step.id) || isCurrent}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex items-center gap-2 text-sm disabled:cursor-default"
            >
              <span
                className={cn(
                  'grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold',
                  isDone && 'border-brand-700 bg-brand-700 text-white',
                  isCurrent && 'border-brand-700 text-brand-700 dark:text-brand-500',
                  !isDone && !isCurrent && 'border-slate-300 text-slate-400 dark:border-slate-600',
                )}
              >
                {isDone ? <Check className="size-4" aria-hidden="true" /> : index + 1}
              </span>
              <span className={cn('hidden font-medium sm:inline', isCurrent ? 'text-slate-900 dark:text-white' : 'text-slate-500')}>
                {step.label}
              </span>
            </button>
            {index < CHECKOUT_STEPS.length - 1 && (
              <span className={cn('h-0.5 flex-1 rounded', isDone ? 'bg-brand-700' : 'bg-slate-200 dark:bg-slate-700')} aria-hidden="true" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
