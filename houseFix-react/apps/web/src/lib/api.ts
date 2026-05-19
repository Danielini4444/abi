import { useAuth } from './auth';

export class ApiError extends Error {
  constructor(public status: number, message: string, public body?: unknown) {
    super(message);
  }
}

type FetchOptions = RequestInit & { auth?: 'access' | 'pending2fa' | 'none' };

async function rawFetch<T>(path: string, init?: FetchOptions): Promise<T> {
  const { auth = 'access', ...rest } = init ?? {};
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(rest.headers as Record<string, string> | undefined ?? {}),
  };
  if (rest.body && typeof rest.body === 'string' && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth === 'access') {
    const access = useAuth.getState().access;
    if (access) headers.Authorization = `Bearer ${access}`;
  } else if (auth === 'pending2fa') {
    const pending = useAuth.getState().pending2fa;
    if (pending) headers.Authorization = `Bearer ${pending}`;
  }

  const res = await fetch(path, { ...rest, headers, credentials: 'include' });
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = (isJson && ((body as any).error || (body as any).message)) || `HTTP ${res.status}`;
    throw new ApiError(res.status, msg, body);
  }
  return body as T;
}

let refreshInflight: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (refreshInflight) return refreshInflight;
  refreshInflight = (async () => {
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'X-Refresh': '1' },
        credentials: 'include',
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { access: string; user: any };
      useAuth.getState().setSession(data.access, data.user);
      return true;
    } catch {
      return false;
    } finally {
      refreshInflight = null;
    }
  })();
  return refreshInflight;
}

export async function apiFetch<T = unknown>(path: string, init?: FetchOptions): Promise<T> {
  try {
    return await rawFetch<T>(path, init);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401 && (init?.auth ?? 'access') === 'access') {
      const ok = await tryRefresh();
      if (ok) return rawFetch<T>(path, init);
      useAuth.getState().clear();
    }
    throw e;
  }
}
