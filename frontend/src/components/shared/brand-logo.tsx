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
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-20 w-20',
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
        'group flex items-center gap-2.5',
        centered && 'flex-col gap-3 text-center',
        iconOnly && 'justify-center',
        className,
      )}
    >
      <img
        src="/nazem-logo.png"
        alt={t('appName')}
        className={cn(
          'shrink-0 object-contain drop-shadow-[0_4px_12px_rgba(124,58,237,0.28)] transition-transform duration-200 group-hover:scale-105',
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
