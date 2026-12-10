import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

/**
 * Layout route that guards its children.
 * [Topic 5] Conditional component return: render <Navigate> (a redirect) OR the page.
 * We remember where the user wanted to go in `state.from`, so LoginPage can send them back.
 */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
