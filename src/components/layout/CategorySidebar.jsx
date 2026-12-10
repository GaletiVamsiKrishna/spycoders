import { CategoryNav } from './CategoryNav';

/**
 * Category side nav, shown on every page from the `lg` breakpoint up (smaller screens use
 * MobileMenu). RootLayout renders it once, outside <Outlet/>, so it stays mounted — and keeps
 * its scroll position — while pages change.
 *
 * It is position: fixed: it starts under the sticky header (--header-height is measured by
 * useHeightCssVar) and ends at the bottom of the window, so its height is always the window
 * height minus the header. RootLayout pads the page content by the same width (w-64 / pl-64).
 */
export function CategorySidebar() {
  return (
    <aside
      className="fixed top-(--header-height) bottom-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white px-2 lg:flex dark:border-slate-800 dark:bg-slate-900"
      aria-label="Product categories"
    >
      <h2 className="px-4 pt-6 pb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">Categories</h2>
      <CategoryNav />
    </aside>
  );
}
