import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { findUser, loadSession, saveSession, userById, type SessionUser } from '../lib/auth';

interface Auth {
  user: SessionUser | null;
  isAdmin: boolean;
  login: (email: string, password: string) => SessionUser | null;
  loginAs: (userId: string) => SessionUser | null;
  logout: () => void;
  /** Modal de login abierto encima de la sesión actual (para cambiar de cuenta). */
  loginOpen: boolean;
  setLoginOpen: (open: boolean) => void;
}

const Ctx = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => loadSession());
  const [loginOpen, setLoginOpen] = useState(false);

  const apply = useCallback((u: SessionUser | null) => {
    if (u) {
      saveSession(u);
      setUser(u);
      setLoginOpen(false);
    }
    return u;
  }, []);

  const login = useCallback((email: string, password: string) => apply(findUser(email, password)), [apply]);
  const loginAs = useCallback((id: string) => apply(userById(id)), [apply]);
  const logout = useCallback(() => {
    saveSession(null);
    setUser(null);
    setLoginOpen(false);
  }, []);

  const value = useMemo(
    () => ({ user, isAdmin: user?.role === 'admin', login, loginAs, logout, loginOpen, setLoginOpen }),
    [user, login, loginAs, logout, loginOpen],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): Auth {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
