import { create } from 'zustand';
import i18n, { applyDocumentDirection, type SupportedLanguage } from '../lib/i18n';

export type ThemeMode = 'light' | 'dark' | 'system';

const SIDEBAR_STORAGE_KEY = 'nazem_sidebar_collapsed';

function readInitialCollapsed(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

interface UiState {
  language: SupportedLanguage;
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  setLanguage: (language: SupportedLanguage) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleSidebar: () => void;
}

export function applyTheme(theme: ThemeMode): void {
  const prefersDark =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', isDark);
}

export const useUiStore = create<UiState>((set) => ({
  language: 'en',
  theme: 'system',
  sidebarCollapsed: readInitialCollapsed(),
  setLanguage: (language: SupportedLanguage) => {
    void i18n.changeLanguage(language);
    applyDocumentDirection(language);
    set({ language });
  },
  setTheme: (theme: ThemeMode) => {
    applyTheme(theme);
    set({ theme });
  },
  toggleSidebar: () => {
    set((state) => {
      const next = !state.sidebarCollapsed;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage failures in restricted browsing contexts.
      }
      return { sidebarCollapsed: next };
    });
  },
}));
