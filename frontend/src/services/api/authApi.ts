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

export async function loginRequest(username: string, password: string): Promise<LoginResult> {
  const raw = await apiRequest<Record<string, any>>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
    attachAuth: false,
  });

  // سازگار با ساختارهای رایج پاسخ بک‌اند (مستقیم یا داخل کلید data)
  const payload = raw?.data ?? raw;
  const token: string = payload?.token ?? payload?.accessToken ?? '';
  const rawUser = payload?.user ?? payload;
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