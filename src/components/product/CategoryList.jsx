import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { Skeleton } from '@/components/common/Skeleton';

function CategoryTile({ category }) {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="flex w-28 shrink-0 grow snap-start flex-col items-center rounded-lg border border-slate-200 bg-white p-3 transition hover:border-brand-500 hover:shadow-sm sm:w-32 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="h-22 w-full sm:h-26 overflow-hidden rounded-md">
        <ImageWithFallback src={category.image} alt="" className="size-full object-contain" />
      </div>
      <span className="mt-2 text-center text-xs font-medium text-slate-700 dark:text-slate-200">{category.shortName}</span>
    </Link>
  );
}

/**
 * Horizontally scrolling "Shop by Category" row.
 * [Topic 16] useRef gives direct access to the scroll container DOM node, so the arrow
 * buttons can call element.scrollBy() — something React state cannot do.
 */
export function CategoryList({ categories, isLoading }) {
  const scrollerRef = useRef(null);

  function scroll(direction) {
    scrollerRef.current?.scrollBy({ left: direction * 300, behavior: 'smooth' });
  }

  return (
    <div className="relative">
      <div ref={scrollerRef} className="scrollbar-none flex snap-x gap-3 overflow-x-auto pb-1">
        {isLoading
          ? Array.from({ length: 8 }, (_, index) => <Skeleton key={index} className="h-36 w-28 shrink-0 sm:w-32" />)
          : categories.map((category) => <CategoryTile key={category.slug} category={category} />)}
      </div>
      <button
        type="button"
        onClick={() => scroll(-1)}
        aria-label="Scroll categories left"
        className="absolute top-1/2 -left-3 hidden size-8 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white shadow-sm hover:text-brand-700 sm:grid dark:border-slate-700 dark:bg-slate-800"
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        aria-label="Scroll categories right"
        className="absolute top-1/2 -right-3 hidden size-8 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white shadow-sm hover:text-brand-700 sm:grid dark:border-slate-700 dark:bg-slate-800"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
