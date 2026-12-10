import { createContext, useContext } from 'react';

/** Any component can show a toast: const toast = useToast(); toast.success('Saved'). */
export const ToastContext = createContext(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>.');
  return context;
}
