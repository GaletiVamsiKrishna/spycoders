import { useCallback, useMemo, useState } from 'react';
import * as authService from '@/services/authService';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }) {
  // Lazy initialiser: read the saved session once, on first render.
  const [user, setUser] = useState(() => authService.getSession()?.user ?? null);

  const login = useCallback(async (credentials) => {
    const session = await authService.login(credentials);
    setUser(session.user);
    return session.user;
  }, []);

  const register = useCallback(async (details) => {
    const session = await authService.register(details);
    setUser(session.user);
    return session.user;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (changes) => {
      const session = await authService.updateProfile(user.id, changes);
      setUser(session.user);
      return session.user;
    },
    [user],
  );

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, register, logout, updateProfile }),
    [user, login, register, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
