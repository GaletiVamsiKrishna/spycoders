import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { Heart, Menu, Moon, ShoppingCart, Sun } from 'lucide-react';
import { selectCartCount } from '@/features/cart/cartSelectors';
import { selectWishlistCount } from '@/features/wishlist/wishlistSlice';
import { usePreferences } from '@/context/PreferencesContext';
import { AccountMenu } from './AccountMenu';
import { HeaderIconLink } from './HeaderIconLink';
import { Logo } from './Logo';
import { SearchBar } from './SearchBar';

/**
 * [Topic 3] Composition: Header is assembled from smaller components.
 * [Topic 19] useSelector subscribes to just the counts it needs; when the cart changes,
 *            only components whose selected value changed re-render.
 */
export function Header({ onOpenMenu }) {
  const cartCount = useSelector(selectCartCount);
  const wishlistCount = useSelector(selectWishlistCount);
  const { theme, toggleTheme } = usePreferences();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';

  return (
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 md:flex-nowrap md:gap-8 md:py-4 lg:grid lg:grid-cols-[1fr_25rem_1fr] lg:px-6 xl:grid-cols-[1fr_36rem_1fr]">
        <button
          type="button"
          onClick={onOpenMenu}
          className="-ml-1 rounded-md p-1.5 text-slate-700 hover:bg-slate-100 lg:hidden dark:text-slate-200 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="size-6" />
        </button>

        {/* Desktop: equal 1fr columns on both sides keep the search bar exactly centred */}
        <Logo />

        <div className="order-last w-full md:order-none md:flex-1">
          {/* key = the URL query: when it changes, React remounts SearchBar with fresh state */}
          <SearchBar key={urlQuery} initialQuery={urlQuery} />
        </div>

        <nav aria-label="Account" className="ml-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="hidden flex-col items-center gap-0.5 rounded-md px-2 py-1 text-slate-700 hover:text-brand-700 sm:flex dark:text-slate-200"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="size-6" aria-hidden="true" /> : <Moon className="size-6" aria-hidden="true" />}
            <span className="text-[11px] font-medium">Theme</span>
          </button>
          <AccountMenu />
          <HeaderIconLink to="/wishlist" icon={Heart} label="Wishlist" count={wishlistCount > 0 ? wishlistCount : undefined} />
          <HeaderIconLink to="/cart" icon={ShoppingCart} label="Cart" count={cartCount} />
        </nav>
      </div>
    </header>
  );
}
