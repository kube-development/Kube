export class ApiError extends Error {
  status: number;
  code?: string;
  duplicateField?: string;

  constructor(status: number, message: string, code?: string, duplicateField?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.duplicateField = duplicateField;
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'kube_auth_token';

export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clear: (): void => localStorage.removeItem(TOKEN_KEY),
};

function translateError(status: number, serverMessage?: string): string {
  if (serverMessage && typeof serverMessage === 'string') return serverMessage;
  switch (status) {
    case 400:
      return 'اطلاعات واردشده معتبر نیست. لطفاً فیلدها را بررسی کنید.';
    case 401:
      return 'نام کاربری یا رمز عبور اشتباه است (یا نشست شما منقضی شده است).';
    case 403:
      return 'شما مجوز دسترسی به این بخش را ندارید.';
    case 404:
      return 'اطلاعات درخواستی یافت نشد.';
    case 409:
      return 'تداخل در ثبت اطلاعات (کد تکراری یا محدودیت پایگاه‌داده).';
    default:
      return 'خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.';
  }
}

interface RequestConfig extends RequestInit {
  attachAuth?: boolean;
  timeoutMs?: number;
}

export async function apiRequest<T>(endpoint: string, config: RequestConfig = {}): Promise<T> {
  const { attachAuth = true, timeoutMs = 10000, headers: customHeaders, ...rest } = config;

  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);

  const headers = new Headers(customHeaders);
  if (rest.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (attachAuth) {
    const token = tokenStorage.get();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...rest,
      headers,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // اگر روی صفحه‌ای غیر از لاگین خطای 401 گرفتیم، نشست را پاک می‌کنیم
      if (response.status === 401 && endpoint !== '/api/auth/login') {
        tokenStorage.clear();
        window.dispatchEvent(new Event('kube:unauthorized'));
      }

      const serverMsg = data?.message || data?.error?.message || (typeof data?.error === 'string' ? data.error : undefined);
      throw new ApiError(
        response.status,
        translateError(response.status, serverMsg),
        data?.code || data?.error?.code,
        data?.duplicateField || data?.error?.duplicateField
      );
    }

    return data as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(408, 'پاسخ‌گویی سرور بیش از حد طول کشید. اتصال شبکه را بررسی کنید.');
    }
    throw new ApiError(0, 'اتصال به سرور برقرار نشد. مطمئن شوید بک‌اند روی پورت 5000 روشن است.');
  } finally {
    window.clearTimeout(timerId);
  }
}