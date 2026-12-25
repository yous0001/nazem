import { Languages, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';
import { useUiStore } from '../../stores/ui.store';
import { Button } from '../ui';

export interface ThemeLangControlsProps {
  className?: string;
  compact?: boolean;
}

export function ThemeLangControls({ className, compact = false }: ThemeLangControlsProps) {
  const { t } = useTranslation();
  const language = useUiStore((state) => state.language);
  const setLanguage = useUiStore((state) => state.setLanguage);
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);

  const nextLanguage = language === 'en' ? 'ar' : 'en';
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setLanguage(nextLanguage)}
        className={cn(!compact && 'flex-1')}
      >
        <Languages className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t('languageToggle')}</span>
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label={t('themeToggle')}
        onClick={() => setTheme(nextTheme)}
        className="h-8 w-8"
      >
        {theme === 'dark' ? (
          <Sun className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Moon className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </Button>
    </div>
  );
}
