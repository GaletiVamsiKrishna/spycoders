import { PRODUCT_GRID_LAYOUTS } from '@/components/product/gridLayouts';
import { cn } from '@/utils/cn';

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-md bg-slate-200 dark:bg-slate-800', className)} aria-hidden="true" />;
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <Skeleton className="aspect-square w-full" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-1/2" />
      <div className="mt-3 flex items-center justify-between">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="size-8" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8, layout = 'grid' }) {
  return (
    <div className={PRODUCT_GRID_LAYOUTS[layout]} role="status" aria-label="Loading products">
      {/* Array.from creates placeholders; index keys are fine for static, never-reordered lists */}
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}
