import { Link, NavLink } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CategoryIcon } from '@/components/product/CategoryIcon';
import { Skeleton } from '@/components/common/Skeleton';
import { useCategories } from '@/features/products/productQueries';
import { cn } from '@/utils/cn';

/**
 * Reusable category list — used by CategorySidebar (desktop) and the
 * MobileMenu drawer (one component, two places).
 * Both call useCategories(); React Query de-duplicates them into ONE request because
 * they share the same query key.
 */
export function CategoryNav({ onNavigate }) {
  const { data: categories = [], isPending, isError } = useCategories();

  if (isError) {
    return <p className="px-4 py-3 text-sm text-red-600">Couldn&apos;t load categories.</p>;
  }

  return (
    <>
      <ul className="flex-1 overflow-y-auto py-1">
        {isPending
          ? Array.from({ length: 9 }, (_, index) => (
              <li key={index} className="px-4 py-2.5">
                <Skeleton className="h-4 w-36" />
              </li>
            ))
          : categories.map((category) => (
              <li key={category.slug}>
                <NavLink
                  to={`/category/${category.slug}`}
                  onClick={onNavigate}
                  // [Topic 6] NavLink passes { isActive } so we can style the current category
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-slate-800',
                      isActive ? 'bg-brand-50 font-semibold text-brand-700 dark:bg-slate-800 dark:text-brand-500' : 'text-slate-700 dark:text-slate-300',
                    )
                  }
                >
                  <CategoryIcon name={category.icon} className="size-4 text-slate-500" />
                  {category.name}
                </NavLink>
              </li>
            ))}
      </ul>
      <Link
        to="/shop"
        onClick={onNavigate}
        className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500 hover:text-brand-700 dark:border-slate-800"
      >
        View All Categories <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </>
  );
}
