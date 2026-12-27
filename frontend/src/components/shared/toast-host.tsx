import { Undo2, X } from 'lucide-react';
import { useToastStore } from '../../stores/toast.store';
import { cn } from '../../lib/cn';
import { Button } from '../ui';

const VARIANT_STYLES = {
  info: 'border-[var(--border-strong)]',
  success: 'border-[var(--success)]/45',
  warning: 'border-[var(--warning)]/45',
  danger: 'border-[var(--danger)]/45',
} as const;

export function ToastHost() {
  const toasts = useToastStore((state) => state.toasts);
  const dismissToast = useToastStore((state) => state.dismissToast);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-24 start-4 end-4 z-50 mx-auto flex max-w-sm flex-col gap-2 sm:bottom-5 sm:end-5 sm:start-auto sm:mx-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            'pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border bg-[var(--surface)] px-4 py-3 shadow-[0_18px_48px_rgba(0,0,0,0.5)]',
            VARIANT_STYLES[toast.variant],
          )}
        >
          <p className="min-w-0 flex-1 text-xs font-medium text-[var(--text)]">{toast.message}</p>
          <div className="flex shrink-0 items-center gap-1">
            {toast.actionLabel && toast.onAction && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="h-7 gap-1 px-2.5 text-[11px]"
                onClick={() => {
                  toast.onAction?.();
                  dismissToast(toast.id);
                }}
              >
                <Undo2 className="h-3 w-3" aria-hidden="true" />
                <span>{toast.actionLabel}</span>
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Dismiss"
              className="h-7 w-7 text-[var(--muted)]"
              onClick={() => dismissToast(toast.id)}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
