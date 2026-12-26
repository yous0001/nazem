import { create } from 'zustand';
import { type AccentThemeId, getAccentThemeOption } from '../lib/accent-themes';
import i18n, { applyDocumentDirection, type SupportedLanguage } from '../lib/i18n';

export type ThemeMode = 'light' | 'dark' | 'system';

const SIDEBAR_STORAGE_KEY = 'nazem_sidebar_collapsed';
const ACCENT_STORAGE_KEY = 'nazem_accent_theme';

function readInitialCollapsed(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function readInitialAccent(): AccentThemeId {
  try {
    const raw =
      typeof window !== 'undefined' ? window.localStorage.getItem(ACCENT_STORAGE_KEY) : null;
    return getAccentThemeOption(raw ?? undefined).id;
  } catch {
    return 'violet';
  }
}

export function applyAccentTheme(accent: AccentThemeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.accent = accent;
  const option = getAccentThemeOption(accent);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', option.swatch);
  }
}

interface UiState {
  language: SupportedLanguage;
  theme: ThemeMode;
  accentTheme: AccentThemeId;
  sidebarCollapsed: boolean;
  setLanguage: (language: SupportedLanguage) => void;
  setTheme: (theme: ThemeMode) => void;
  setAccentTheme: (accent: AccentThemeId) => void;
  toggleSidebar: () => void;
}

export function applyTheme(theme: ThemeMode): void {
  const prefersDark =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', isDark);
}

const initialAccent = readInitialAccent();
applyAccentTheme(initialAccent);

export const useUiStore = create<UiState>((set) => ({
  language: 'en',
  theme: 'system',
  accentTheme: initialAccent,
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
  setAccentTheme: (accentTheme: AccentThemeId) => {
    applyAccentTheme(accentTheme);
    try {
      window.localStorage.setItem(ACCENT_STORAGE_KEY, accentTheme);
    } catch {
      // Ignore storage errors.
    }
    set({ accentTheme });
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
