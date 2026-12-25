import { create } from 'zustand';
import { apiRequest } from '../lib/api-client';
import type { AuthResponse, UserResponse } from '../types/generated/api.types';

let bootstrapPromise: Promise<void> | null = null;

interface AuthState {
  user: UserResponse | null;
  accessToken: string | null;
  initialized: boolean;
  setSession: (auth: AuthResponse) => void;
  updateUser: (user: UserResponse) => void;
  clearSession: () => void;
  bootstrap: () => Promise<void>;
  logout: () => Promise<void>;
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

  bootstrap: async () => {
    if (get().initialized) {
      return;
    }
    if (!bootstrapPromise) {
      bootstrapPromise = apiRequest<AuthResponse>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({}),
      })
        .then((auth) => {
          set({ user: auth.user, accessToken: auth.accessToken, initialized: true });
        })
        .catch(() => {
          set({ user: null, accessToken: null, initialized: true });
        })
        .finally(() => {
          bootstrapPromise = null;
        });
    }
    await bootstrapPromise;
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
