import { Check, Palette } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui';
import { ACCENT_THEME_OPTIONS, type AccentThemeId } from '../../lib/accent-themes';
import { cn } from '../../lib/cn';
import { useUiStore } from '../../stores/ui.store';

interface AccentThemeCardProps {
  value: AccentThemeId;
  onChange: (theme: AccentThemeId) => void;
}

export function AccentThemeCard({ value, onChange }: AccentThemeCardProps) {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const setAccentTheme = useUiStore((state) => state.setAccentTheme);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('settings.accentThemeTitle')}</span>
        </CardTitle>
        <CardDescription>{t('settings.accentThemeDesc')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {ACCENT_THEME_OPTIONS.map((option) => {
            const active = value === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setAccentTheme(option.id);
                  onChange(option.id);
                }}
                className={cn(
                  'group flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-3 transition-all hover:-translate-y-0.5',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-[var(--shadow-sm)]'
                    : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]',
                )}
              >
                <span
                  style={{
                    background: `linear-gradient(135deg, ${option.swatch} 0%, ${option.swatch2} 100%)`,
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white shadow-sm transition-transform group-hover:scale-105"
                >
                  {active && <Check className="h-4 w-4" aria-hidden="true" />}
                </span>
                <span className="text-xs font-medium text-[var(--text)]">
                  {isArabic ? option.labelAr : option.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
