import { BellRing, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isPushSupported, subscribeToPush } from '../../lib/push-notifications';
import { useAuthStore } from '../../stores/auth.store';
import { useToastStore } from '../../stores/toast.store';
import { Button } from '../ui';

const DISMISS_KEY = 'nazem_push_prompt_dismissed';

export function NotificationPrompt() {
  const { t } = useTranslation();
  const accessToken = useAuthStore((state) => state.accessToken);
  const showToast = useToastStore((state) => state.showToast);

  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!accessToken || !isPushSupported()) {
      setVisible(false);
      return;
    }

    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      dismissed = false;
    }

    if (dismissed || Notification.permission !== 'default') {
      setVisible(false);
      return;
    }

    // Small gentle delay so the user settles into their workspace first.
    const timer = window.setTimeout(() => setVisible(true), 2500);
    return () => window.clearTimeout(timer);
  }, [accessToken]);

  if (!visible || !accessToken) {
    return null;
  }

  const handleDismiss = (): void => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors.
    }
  };

  const handleEnable = async (): Promise<void> => {
    setBusy(true);
    try {
      const result = await subscribeToPush(accessToken);
      if (result.ok) {
        setVisible(false);
        showToast({ message: t('settings.pushEnabled'), variant: 'success' });
      } else if (result.reason === 'denied') {
        handleDismiss();
      } else {
        if (Notification.permission === 'granted') {
          setVisible(false);
        }
        showToast({
          message:
            result.reason === 'unconfigured'
              ? t('settings.pushUnconfigured')
              : t('settings.pushFailed'),
          variant: 'warning',
        });
      }
    } catch {
      showToast({ message: t('settings.pushFailed'), variant: 'warning' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-label={t('notifications.promptTitle')}
      className="fixed bottom-24 start-4 end-4 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/35 bg-[var(--surface)] px-4 py-3 shadow-[0_18px_48px_rgba(0,0,0,0.5)] sm:bottom-4 sm:end-4 sm:start-auto"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <BellRing className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[var(--text)]">
            {t('notifications.promptTitle')}
          </p>
          <p className="truncate text-[11px] text-[var(--muted)]">
            {t('notifications.promptDesc')}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Button size="sm" loading={busy} onClick={() => void handleEnable()}>
          {t('notifications.promptEnable')}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('pwa.dismiss')}
          onClick={handleDismiss}
          className="h-7 w-7 text-[var(--muted)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
