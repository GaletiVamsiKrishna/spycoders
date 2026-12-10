import { Component } from 'react';
import { RefreshCw, TriangleAlert } from 'lucide-react';

/**
 * [Topic 15] Error Boundary — catches errors thrown while RENDERING its children and shows
 * a fallback UI instead of a blank white screen.
 *
 * This is the ONE class component in SpyCoders: React only supports error boundaries via
 * the class lifecycle methods getDerivedStateFromError / componentDidCatch (no Hook yet).
 *
 * It does NOT catch errors in event handlers, async code (promises, setTimeout) or
 * the boundary itself — use try/catch and error state for those.
 */
export class ErrorBoundary extends Component {
  state = { error: null };

  // Render phase: switch to the fallback UI.
  static getDerivedStateFromError(error) {
    return { error };
  }

  // Commit phase: the place to log to a monitoring service (Sentry, etc.).
  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary] caught:', error, info.componentStack);
    }
  }

  reset = () => {
    this.props.onReset?.();
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div role="alert" className="mx-auto my-10 max-w-lg rounded-xl border border-red-200 bg-white p-8 text-center shadow-sm dark:border-red-900/60 dark:bg-slate-900">
        <TriangleAlert className="mx-auto size-10 text-red-600" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">This part of the page crashed</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The rest of SpyCoders still works. You can try again or go back to the home page.
        </p>
        {import.meta.env.DEV && (
          <pre className="mt-4 overflow-auto rounded bg-red-50 p-3 text-left text-xs text-red-800 dark:bg-red-950/40 dark:text-red-200">
            {this.state.error.message}
          </pre>
        )}
        <div className="mt-6 flex justify-center gap-2">
          <button
            type="button"
            onClick={this.reset}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
          >
            <RefreshCw className="size-4" aria-hidden="true" /> Try again
          </button>
          {/* A plain <a> (not <Link>) because this boundary may sit outside the router. */}
          <a href="/" className="inline-flex h-10 items-center rounded-md border border-slate-300 px-4 text-sm font-medium hover:border-brand-600 dark:border-slate-600">
            Go home
          </a>
        </div>
      </div>
    );
  }
}
