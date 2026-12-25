import { create } from 'zustand';
import { ApiError, apiRequest, setTokenRefresher } from '../lib/api-client';
import type { AuthResponse, UserResponse } from '../types/generated/api.types';

let refreshPromise: Promise<string | null> | null = null;

interface AuthState {
  user: UserResponse | null;
  accessToken: string | null;
  initialized: boolean;
  setSession: (auth: AuthResponse) => void;
  updateUser: (user: UserResponse) => void;
  clearSession: () => void;
  refreshSession: () => Promise<string | null>;
  bootstrap: () => Promise<void>;
  logout: () => Promise<void>;
}

async function performRefresh(): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  initialized: false,

  setSession: (auth: AuthResponse) => {
    set({
      user: auth.user,
      accessToken: auth.accessToken,
      initialized: true,
    });
  },

  updateUser: (user: UserResponse) => {
    set({ user });
  },

  clearSession: () => {
    set({ user: null, accessToken: null, initialized: true });
  },

  refreshSession: async () => {
    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const auth = await performRefresh();
          set({ user: auth.user, accessToken: auth.accessToken, initialized: true });
          return auth.accessToken;
        } catch (err) {
          // Retry once on transient network/5xx errors or concurrent rotation race.
          const isRetryable =
            !(err instanceof ApiError) ||
            err.statusCode >= 500 ||
            err.code === 'REFRESH_CONFLICT';
          if (isRetryable) {
            await new Promise((r) => setTimeout(r, 250));
            try {
              const auth = await performRefresh();
              set({ user: auth.user, accessToken: auth.accessToken, initialized: true });
              return auth.accessToken;
            } catch {
              // Fall through to clearing only if explicitly unauthorized.
            }
          }
          if (err instanceof ApiError && err.statusCode === 401 && err.code !== 'REFRESH_CONFLICT') {
            set({ user: null, accessToken: null, initialized: true });
          } else {
            set({ initialized: true });
          }
          return null;
        } finally {
          refreshPromise = null;
        }
      })();
    }
    return refreshPromise;
  },

  bootstrap: async () => {
    if (get().initialized) {
      return;
    }
    await get().refreshSession();
  },

  logout: async () => {
    const token = get().accessToken;
    try {
      if (token) {
        await apiRequest<{ status: string }>('/auth/logout', {
          method: 'POST',
          accessToken: token,
        });
      }
    } finally {
      set({ user: null, accessToken: null });
    }
  },
}));

setTokenRefresher(() => useAuthStore.getState().refreshSession());
