import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { ToastContext } from './ToastContext';

const VARIANTS = {
  success: { icon: CheckCircle2, className: 'text-emerald-600' },
  error: { icon: TriangleAlert, className: 'text-red-600' },
  info: { icon: Info, className: 'text-brand-600' },
};

function ToastItem({ toast, onDismiss }) {
  const { icon: Icon, className } = VARIANTS[toast.variant] ?? VARIANTS.info;

  // [Topic 12] Timer + cleanup: auto-dismiss after 3.5s; cleared if the toast is closed early.
  useEffect(() => {
    const timerId = setTimeout(() => onDismiss(toast.id), 3500);
    return () => clearTimeout(timerId);
  }, [toast.id, onDismiss]);

  return (
    <li
      role="status"
      className="pointer-events-auto flex w-80 max-w-[calc(100vw-2rem)] animate-toast-in items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900"
    >
      <Icon className={cn('mt-0.5 size-5 shrink-0', className)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
        aria-label="Dismiss notification"
      >
        <X className="size-4" />
      </button>
    </li>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1); // mutable counter that must NOT trigger re-renders

  // useCallback: stable function identity, so ToastItem's effect doesn't restart on every render.
  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback((variant, title, description) => {
    const id = nextId.current++;
    // Functional update + immutable array: keep at most 4 toasts.
    setToasts((current) => [...current.slice(-3), { id, variant, title, description }]);
  }, []);

  const api = useMemo(
    () => ({
      success: (title, description) => show('success', title, description),
      error: (title, description) => show('error', title, description),
      info: (title, description) => show('info', title, description),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ol
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed right-4 bottom-4 z-[60] flex flex-col gap-2"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </ol>
    </ToastContext.Provider>
  );
}
