import { lazy } from 'react';
import { Route, Routes, useSearchParams } from 'react-router-dom';
import { RootLayout } from '@/components/layout/RootLayout';
import { AccountLayout } from '@/components/layout/AccountLayout';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import HomePage from '@/pages/Home/HomePage'; // eager: the landing page should paint immediately

/**
 * [Topic 21] Code splitting with React.lazy + dynamic import().
 * Each page below becomes its own JS chunk, downloaded only when the user first visits it.
 * <Suspense> in RootLayout shows <PageLoader/> while a chunk is loading.
 */
const ShopPage = lazy(() => import('@/pages/Shop/ShopPage'));
const CategoryPage = lazy(() => import('@/pages/Category/CategoryPage'));
const ProductDetailsPage = lazy(() => import('@/pages/ProductDetails/ProductDetailsPage'));
const WishlistPage = lazy(() => import('@/pages/Wishlist/WishlistPage'));
const CartPage = lazy(() => import('@/pages/Cart/CartPage'));
const CheckoutPage = lazy(() => import('@/pages/Checkout/CheckoutPage'));
const LoginPage = lazy(() => import('@/pages/Login/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/Register/RegisterPage'));
const ProfilePage = lazy(() => import('@/pages/Profile/ProfilePage'));
const OrdersPage = lazy(() => import('@/pages/Orders/OrdersPage'));
const TrackOrderPage = lazy(() => import('@/pages/TrackOrder/TrackOrderPage'));
const ContactPage = lazy(() => import('@/pages/Contact/ContactPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFound/NotFoundPage'));

/**
 * The URL (?q=…) only SEEDS the Shop page's filter state. Giving ShopPage a `key` made
 * from the preset + query means a new header search remounts the page with fresh state.
 */
function ShopRoute({ preset = 'all' }) {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  return <ShopPage key={`${preset}:${query}`} preset={preset} initialQuery={query} />;
}

/**
 * [Topic 6] All application routes.
 * Nesting <Route>s = nesting layouts: RootLayout → AccountLayout → page.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopRoute />} />
        <Route path="deals" element={<ShopRoute preset="deals" />} />
        <Route path="new-arrivals" element={<ShopRoute preset="new" />} />
        <Route path="best-sellers" element={<ShopRoute preset="best" />} />

        {/* Dynamic segments → read with useParams() */}
        <Route path="category/:categorySlug" element={<CategoryPage />} />
        <Route path="product/:productId" element={<ProductDetailsPage />} />
        <Route path="wishlist" element={<WishlistPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="track-order" element={<TrackOrderPage />} />
        <Route path="contact" element={<ContactPage />} />

        {/* Protected routes: redirect to /login when signed out */}
        <Route element={<ProtectedRoute />}>
          <Route path="checkout" element={<CheckoutPage />} />
          <Route element={<AccountLayout />}>
            <Route path="profile" element={<ProfilePage />} />
            <Route path="orders" element={<OrdersPage />} />
          </Route>
        </Route>

        {/* Catch-all: any unknown URL */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
