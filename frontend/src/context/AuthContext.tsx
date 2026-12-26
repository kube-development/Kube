import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { tokenStorage } from '../services/api/apiClient';
import { loginRequest, logoutRequest } from '../services/api/authApi';
import type { AuthUser } from '../services/api/authApi';
import { AuthContext } from './authContextStore';

const USER_KEY = 'kube_auth_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const token = tokenStorage.get();
    const rawUser = localStorage.getItem(USER_KEY);
    if (!token || !rawUser) return null;
    try {
      return JSON.parse(rawUser) as AuthUser;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleUnauthorized = () => {
      tokenStorage.clear();
      localStorage.removeItem(USER_KEY);
      setUser(null);
    };
    window.addEventListener('kube:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('kube:unauthorized', handleUnauthorized);
  }, []);

  const login = async (username: string, password: string) => {
    const result = await loginRequest(username, password);
    tokenStorage.set(result.token);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    setUser(result.user);
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch {
      // حتی اگر سرور در دسترس نباشد، نشست کاربر در مرورگر باید بسته شود
    } finally {
      tokenStorage.clear();
      localStorage.removeItem(USER_KEY);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}