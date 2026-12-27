import FlipClockCountdown from '@leenguyen/react-flip-clock-countdown';
import '@leenguyen/react-flip-clock-countdown/dist/index.css';
import { Check, Maximize2, Minimize2, Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TaskIcon } from '../../components/shared';
import { Button } from '../../components/ui';
import { cn } from '../../lib/cn';

interface FocusFlipClockProps {
  remainingSeconds: number;
  statusLabel: string;
  active: boolean;
  hasActiveSession?: boolean;
  taskTitle?: string | null;
  taskIcon?: string | null;
  syncKey: string;
  onStartOrResume?: () => void;
  onPause?: () => void;
  onComplete?: () => void;
}

export function FocusFlipClock({
  remainingSeconds,
  statusLabel,
  active,
  hasActiveSession = false,
  taskTitle,
  taskIcon,
  syncKey,
  onStartOrResume,
  onPause,
  onComplete,
}: FocusFlipClockProps) {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [maximized, setMaximized] = useState(false);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const showHours = remainingSeconds >= 3600;

  // Compute target timestamp whenever the session starts, pauses, resumes, or changes duration.
  const targetTime = useMemo(
    () => Date.now() + remainingSeconds * 1000,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [syncKey, active],
  );

  useEffect(() => {
    if (!maximized) return;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        setMaximized(false);
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => undefined);
        }
      }
    };
    const onFsChange = (): void => {
      if (!document.fullscreenElement) {
        // Keep overlay controlled cleanly when user exits browser fullscreen with Esc.
        setMaximized(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [maximized]);

  const enterMaximize = (): void => {
    setMaximized(true);
    window.setTimeout(() => {
      const el = overlayRef.current;
      if (el && el.requestFullscreen) {
        void el.requestFullscreen().catch(() => undefined);
      }
    }, 20);
  };

  const exitMaximize = (): void => {
    setMaximized(false);
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
  };

  const renderClock = (large: boolean) => {
    const w = large ? (showHours ? 72 : 96) : showHours ? 44 : 56;
    const h = large ? (showHours ? 104 : 138) : showHours ? 62 : 78;
    const fontSize = large ? (showHours ? 54 : 74) : showHours ? 32 : 42;

    return (
      <div
        dir="ltr"
        className={cn(
          'relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d0f17] shadow-[0_24px_64px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]',
          large ? 'px-6 py-8 sm:px-12 sm:py-12' : 'px-5 py-7 sm:px-8 sm:py-8',
          active && 'ring-1 ring-[var(--accent)]/45',
        )}
      >
        {/* Subtle physical sheen across top half */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.04] to-transparent"
        />

        <FlipClockCountdown
          key={`${syncKey}-${active ? 'run' : 'stop'}-${large ? 'lg' : 'md'}`}
          to={active ? targetTime : Date.now() + remainingSeconds * 1000}
          renderMap={[false, showHours, true, true]}
          labels={['', t('focus.hours'), t('focus.minutes'), t('focus.seconds')]}
          showLabels
          showSeparators
          hideOnComplete={false}
          stopOnHiddenVisibility={false}
          duration={0.55}
          digitBlockStyle={{
            width: w,
            height: h,
            fontSize,
            fontWeight: 700,
            borderRadius: large ? 18 : 13,
            background: 'linear-gradient(180deg, #1b1f2e 0%, #141723 50%, #10131d 100%)',
            color: '#f8fafc',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 8px 20px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
          labelStyle={{
            fontSize: large ? 12 : 10,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.14em',
            color: 'var(--muted)',
          }}
          separatorStyle={{
            color: 'var(--accent)',
            size: large ? 9 : 6,
          }}
          dividerStyle={{
            color: '#07080d',
            height: large ? 3 : 2,
          }}
        />
      </div>
    );
  };

  return (
    <>
      <div className="relative flex flex-col items-center gap-4 py-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title={isArabic ? 'تكبير الساعة' : 'Maximize clock'}
          aria-label={isArabic ? 'تكبير الساعة' : 'Maximize clock'}
          onClick={enterMaximize}
          className="absolute -end-2 -top-2 z-10 h-8 w-8 rounded-full text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
        </Button>

        {renderClock(false)}

        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider',
            active
              ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--muted)]',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              active ? 'animate-pulse bg-[var(--accent)]' : 'bg-[var(--muted)]',
            )}
          />
          {statusLabel}
        </span>
      </div>

      {/* Fullscreen Zen Flip Clock Overlay */}
      {maximized && (
        <div
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label={t('focus.styleFlip')}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-[#05060a] p-6"
        >
          {/* Ambient soft radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,var(--glow-a),transparent_70%)]"
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exitMaximize}
            className="absolute end-6 top-6 z-10"
          >
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
            <span>{isArabic ? 'تصغير' : 'Exit fullscreen'}</span>
          </Button>

          {taskTitle && (
            <div className="relative z-10 flex items-center gap-2 rounded-full border border-white/10 bg-[#11131c] px-4 py-2 text-sm font-medium text-white shadow-md">
              <TaskIcon name={taskIcon} className="h-4 w-4 text-[var(--accent)]" />
              <span>{taskTitle}</span>
            </div>
          )}

          <div className="relative z-10 max-w-full overflow-x-auto px-2 py-2">
            {renderClock(true)}
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
            {active ? (
              onPause && (
                <Button variant="secondary" size="lg" onClick={onPause}>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>{t('focus.pause')}</span>
                </Button>
              )
            ) : (
              onStartOrResume && (
                <Button size="lg" onClick={onStartOrResume}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{hasActiveSession ? t('focus.resume') : t('focus.start')}</span>
                </Button>
              )
            )}
            {hasActiveSession && onComplete && (
              <Button variant="outline" size="lg" onClick={onComplete}>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{t('focus.complete')}</span>
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
