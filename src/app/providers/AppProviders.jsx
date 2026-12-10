import { lazy, Suspense } from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { store } from '@/app/store';
import { queryClient } from '@/app/queryClient';
import { PreferencesProvider } from '@/context/PreferencesProvider';
import { ToastProvider } from '@/context/ToastProvider';
import { AuthProvider } from '@/features/auth/AuthProvider';

// Devtools are downloaded only in development (dynamic import → separate chunk).
const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((module) => ({ default: module.ReactQueryDevtools })),
    )
  : () => null;

/**
 * Every app-wide provider in one place (component composition).
 *  Redux        → cart + wishlist (client state)
 *  React Query  → products, categories, orders (server state)
 *  Preferences  → theme + currency (Context)
 *  Auth         → signed-in user (Context)
 *  Toast        → notifications (Context)
 */
export function AppProviders({ children }) {
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <PreferencesProvider>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </PreferencesProvider>
        <Suspense fallback={null}>
          <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-right" />
        </Suspense>
      </QueryClientProvider>
    </ReduxProvider>
  );
}
