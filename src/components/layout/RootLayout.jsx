import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useHeightCssVar } from '@/hooks/useHeightCssVar';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { PageLoader } from '@/components/common/PageLoader';
import { CategorySidebar } from './CategorySidebar';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileMenu } from './MobileMenu';
import { NavBar } from './NavBar';
// The Teaching Panel is a classroom tool: only bundled into development builds.
const TeachingPanel = import.meta.env.DEV ? lazy(() => import('@/features/teaching/TeachingPanel')) : null;

/**
 * [Topic 6] Parent layout route. Header/NavBar/CategorySidebar/Footer stay mounted while <Outlet/>
 * renders the matching child route.
 */
export function RootLayout() {
  const { pathname } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);
  const chromeRef = useRef(null);
  useHeightCssVar(chromeRef, '--header-height');

  // Scroll to the top whenever the route changes (an effect that depends on pathname).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-70 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow">
        Skip to content
      </a>
      {/* Desktop: header + nav bar stay pinned; their measured height feeds --header-height */}
      <div ref={chromeRef} className="z-40 lg:sticky lg:top-0">
        <Header onOpenMenu={() => setIsMenuOpen(true)} />
        <NavBar />
      </div>
      <MobileMenu isOpen={isMenuOpen} onClose={closeMenu} />

      <CategorySidebar />

      {/* A fixed side nav takes no space in the page flow, so reserve its width here (w-64 → pl-64) */}
      <div className="flex flex-1 flex-col lg:pl-64">
        <main id="main" className="mx-auto w-full max-w-[104rem] flex-1 px-4 py-4 md:py-6 lg:px-6">
          {/* key={pathname}: navigating to another page resets a crashed boundary */}
          <ErrorBoundary key={pathname}>
            {/* [Topic 21] Suspense shows PageLoader while a lazy page's JS chunk downloads */}
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>

        <Footer />
      </div>
      {TeachingPanel && (
        <Suspense fallback={null}>
          <TeachingPanel />
        </Suspense>
      )}
    </div>
  );
}
