import { getPublicEnv } from './env';

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiRequestOptions extends RequestInit {
  accessToken?: string | null;
}

type TokenRefresher = () => Promise<string | null>;
let tokenRefresher: TokenRefresher | null = null;

export function setTokenRefresher(refresher: TokenRefresher | null): void {
  tokenRefresher = refresher;
}

async function doFetch(url: string, init: ApiRequestOptions | undefined, token: string | null | undefined): Promise<Response> {
  const { headers, ...rest } = init ?? {};
  const isFormData = rest.body instanceof FormData;
  const requestHeaders: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(headers as Record<string, string> | undefined),
  };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  return fetch(url, {
    credentials: 'include',
    ...rest,
    headers: requestHeaders,
  });
}

export async function apiRequest<T>(path: string, init?: ApiRequestOptions): Promise<T> {
  const { apiBaseUrl } = getPublicEnv();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${apiBaseUrl}${normalizedPath}`;
  const canRefresh =
    Boolean(init?.accessToken) &&
    Boolean(tokenRefresher) &&
    !normalizedPath.startsWith('/auth/');

  let response = await doFetch(url, init, init?.accessToken);

  if (response.status === 401 && canRefresh && tokenRefresher) {
    const nextToken = await tokenRefresher();
    if (nextToken) {
      response = await doFetch(url, init, nextToken);
    }
  }

  if (!response.ok) {
    let code = 'REQUEST_FAILED';
    let message = `Request failed with status ${response.status}`;

    try {
      const data: unknown = await response.json();
      if (typeof data === 'object' && data !== null) {
        const record = data as Record<string, unknown>;
        if (typeof record.code === 'string') {
          code = record.code;
        }
        if (typeof record.message === 'string') {
          message = record.message;
        } else if (Array.isArray(record.message)) {
          message = record.message.join(', ');
        }
      }
    } catch {
      // Keep default fallback error message when response body is not JSON.
    }

    throw new ApiError(response.status, code, message);
  }

  return (await response.json()) as T;
}
