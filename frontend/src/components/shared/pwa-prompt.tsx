import { Download, RefreshCw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  type BeforeInstallPromptEvent,
  activateWaitingWorker,
  isStandaloneMode,
  registerServiceWorker,
} from '../../lib/pwa';
import { Button } from '../ui';

const DISMISS_KEY = 'nazem_pwa_install_dismissed';

export function PwaPrompt() {
  const { t } = useTranslation();
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [updateRegistration, setUpdateRegistration] =
    useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    registerServiceWorker((registration) => {
      setUpdateRegistration(registration);
    });

    if (isStandaloneMode()) return;

    const handleBeforeInstall = (event: Event): void => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = (): void => {
      setInstallEvent(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstall = async (): Promise<void> => {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === 'accepted') {
      setInstallEvent(null);
    }
  };

  const handleDismiss = (): void => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage failures.
    }
  };

  if (updateRegistration) {
    return (
      <div
        role="status"
        className="fixed bottom-4 start-4 end-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface)] px-4 py-3 shadow-[0_18px_48px_rgba(0,0,0,0.5)] sm:end-4 sm:start-auto"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <RefreshCw className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <p className="truncate text-xs font-medium text-[var(--text)]">{t('pwa.updateReady')}</p>
        </div>
        <Button size="sm" onClick={() => activateWaitingWorker(updateRegistration)}>
          {t('pwa.updateNow')}
        </Button>
      </div>
    );
  }

  if (!installEvent || dismissed) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-label={t('pwa.installTitle')}
      className="fixed bottom-4 start-4 end-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 shadow-[0_18px_48px_rgba(0,0,0,0.5)] sm:end-4 sm:start-auto"
    >
      <div className="flex min-w-0 items-center gap-3">
        <img
          src="/icons/icon-192.png"
          alt="Nazem"
          className="h-9 w-9 shrink-0 rounded-xl border border-[var(--border)] object-cover"
        />
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[var(--text)]">
            {t('pwa.installTitle')}
          </p>
          <p className="truncate text-[11px] text-[var(--muted)]">{t('pwa.installDesc')}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Button size="sm" onClick={() => void handleInstall()}>
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('pwa.install')}</span>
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
