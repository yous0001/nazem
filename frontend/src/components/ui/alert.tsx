import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { type ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

const VARIANT_CONFIG: Record<AlertVariant, { classes: string; Icon: typeof Info }> = {
  info: {
    classes: 'bg-[var(--info-soft)] text-[var(--info)] border-[var(--info)]/20',
    Icon: Info,
  },
  success: {
    classes: 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/20',
    Icon: CheckCircle2,
  },
  warning: {
    classes: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/20',
    Icon: AlertTriangle,
  },
  danger: {
    classes: 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/20',
    Icon: AlertCircle,
  },
};

export interface AlertProps {
  variant?: AlertVariant;
  children: ReactNode;
  className?: string;
}

export function Alert({ variant = 'info', children, className }: AlertProps) {
  const { classes, Icon } = VARIANT_CONFIG[variant];
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium',
        classes,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
