import { createContext, useContext } from 'react';

/**
 * [Topic 18/20] The signed-in user is app-wide, read by many components (header,
 * protected routes, checkout, profile) and changes rarely → a good fit for Context.
 */
export const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}
