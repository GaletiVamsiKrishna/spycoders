import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

/** [Topic 6] Rendered by the catch-all route path="*". */
export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center py-16 text-center">
      <p className="text-7xl font-extrabold text-brand-700 dark:text-brand-500">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Page not found</h1>
      <p className="mt-2 max-w-md text-slate-600 dark:text-slate-400">
        We couldn&apos;t find <code className="rounded bg-slate-100 px-1 font-mono text-sm dark:bg-slate-800">{pathname}</code>. It may have moved or never existed.
      </p>
      <div className="mt-6 flex gap-3">
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="size-4" aria-hidden="true" /> Go back
        </Button>
        <Button to="/">
          <Home className="size-4" aria-hidden="true" /> Home
        </Button>
      </div>
    </div>
  );
}
