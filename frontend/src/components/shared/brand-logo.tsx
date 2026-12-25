import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  iconOnly?: boolean;
  centered?: boolean;
  className?: string;
}

const IMAGE_SIZE: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-12 w-12 rounded-2xl',
  lg: 'h-20 w-20 rounded-3xl',
};

export function BrandLogo({
  size = 'md',
  showTagline = false,
  iconOnly = false,
  centered = false,
  className,
}: BrandLogoProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        'flex items-center gap-3',
        centered && 'flex-col text-center',
        iconOnly && 'justify-center',
        className,
      )}
    >
      <img
        src="/nazem-logo.png"
        alt={t('appName')}
        className={cn(
          'shrink-0 object-contain shadow-[var(--shadow-sm)] ring-1 ring-[var(--border)]',
          IMAGE_SIZE[size],
        )}
      />
      {!iconOnly && (
        <div className="min-w-0">
          <span
            className={cn(
              'block truncate font-bold tracking-tight text-[var(--text)]',
              size === 'lg' ? 'text-2xl' : 'text-[15px] leading-tight',
            )}
          >
            {t('appName')}
          </span>
          {showTagline && (
            <p className="truncate text-[11px] text-[var(--muted)]">{t('tagline')}</p>
          )}
        </div>
      )}
    </div>
  );
}
