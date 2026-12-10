import { BrowserRouter } from 'react-router-dom';
import { AppProviders } from '@/app/providers/AppProviders';
import { AppRoutes } from '@/app/router';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

/**
 * [Topic 1] The root of our Single-Page Application.
 * BrowserRouter swaps pages in JavaScript using the History API — the browser never
 * reloads the page; React just renders a different component tree.
 */
export default function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppProviders>
    </ErrorBoundary>
  );
}
