export type AccentThemeId = 'violet' | 'ocean' | 'emerald' | 'sunset' | 'rose' | 'amber' | 'mono';

export interface AccentThemeOption {
  id: AccentThemeId;
  labelEn: string;
  labelAr: string;
  swatch: string;
  swatch2: string;
  logoFilter: string;
}

export const ACCENT_THEME_OPTIONS: readonly AccentThemeOption[] = [
  {
    id: 'ocean',
    labelEn: 'Ocean',
    labelAr: 'محيطي',
    swatch: '#0284c7',
    swatch2: '#06b6d4',
    logoFilter: 'hue-rotate(-55deg) saturate(1.1)',
  },
  {
    id: 'violet',
    labelEn: 'Violet',
    labelAr: 'بنفسجي',
    swatch: '#6366f1',
    swatch2: '#a855f7',
    logoFilter: 'none',
  },
  {
    id: 'emerald',
    labelEn: 'Emerald',
    labelAr: 'زمردي',
    swatch: '#10b981',
    swatch2: '#14b8a6',
    logoFilter: 'hue-rotate(-105deg) saturate(1.05)',
  },
  {
    id: 'sunset',
    labelEn: 'Sunset',
    labelAr: 'غروب',
    swatch: '#f97316',
    swatch2: '#ef4444',
    logoFilter: 'hue-rotate(115deg) saturate(1.2)',
  },
  {
    id: 'rose',
    labelEn: 'Rose',
    labelAr: 'وردي',
    swatch: '#ec4899',
    swatch2: '#f43f5e',
    logoFilter: 'hue-rotate(65deg) saturate(1.15)',
  },
  {
    id: 'amber',
    labelEn: 'Amber',
    labelAr: 'ذهبي',
    swatch: '#f59e0b',
    swatch2: '#eab308',
    logoFilter: 'hue-rotate(140deg) saturate(1.15)',
  },
  {
    id: 'mono',
    labelEn: 'Slate',
    labelAr: 'رمادي',
    swatch: '#64748b',
    swatch2: '#94a3b8',
    logoFilter: 'grayscale(1) contrast(1.08)',
  },
] as const;

export function getAccentThemeOption(id: string | undefined): AccentThemeOption {
  return ACCENT_THEME_OPTIONS.find((item) => item.id === id) ?? ACCENT_THEME_OPTIONS[0];
}
