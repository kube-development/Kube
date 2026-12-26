import { apiRequest } from './apiClient';

export type UserRole = 'admin' | 'clerk';

export interface AuthUser {
  id: string | number;
  username: string;
  fullName: string;
  role: UserRole;
}

export interface LoginResult {
  token: string;
  user: AuthUser;
}

interface BackendUserShape {
  id?: string | number;
  username?: string;
  fullName?: string;
  full_name?: string;
  name?: string;
  role?: string;
}

interface BackendLoginShape extends BackendUserShape {
  token?: string;
  accessToken?: string;
  user?: BackendUserShape;
  data?: BackendLoginShape;
}

export async function loginRequest(username: string, password: string): Promise<LoginResult> {
  const raw = await apiRequest<BackendLoginShape>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
    attachAuth: false,
  });

  // سازگار با ساختارهای رایج پاسخ بک‌اند (مستقیم یا داخل کلید data)
  const payload: BackendLoginShape = raw?.data ?? raw;
  const token = payload?.token ?? payload?.accessToken ?? '';
  const rawUser: BackendUserShape = payload?.user ?? payload;
  const rawRole = String(rawUser?.role || '').trim().toLowerCase();
  const role: UserRole = rawRole === 'admin' ? 'admin' : 'clerk';

  if (!token) {
    throw new Error('توکن احراز هویت از سرور دریافت نشد.');
  }

  return {
    token,
    user: {
      id: rawUser?.id ?? '',
      username: rawUser?.username ?? username,
      fullName: rawUser?.fullName ?? rawUser?.full_name ?? rawUser?.name ?? username,
      role,
    },
  };
}

export async function logoutRequest(): Promise<void> {
  await apiRequest('/api/auth/logout', { method: 'POST' });
}