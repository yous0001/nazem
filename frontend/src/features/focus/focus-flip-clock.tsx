import FlipClockCountdown from '@leenguyen/react-flip-clock-countdown';
import '@leenguyen/react-flip-clock-countdown/dist/index.css';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';

interface FocusFlipClockProps {
  remainingSeconds: number;
  statusLabel: string;
  active: boolean;
  /** Unique key representing the active session / pause transition so target time syncs cleanly */
  syncKey: string;
}

export function FocusFlipClock({
  remainingSeconds,
  statusLabel,
  active,
  syncKey,
}: FocusFlipClockProps) {
  const { t } = useTranslation();
  const showHours = remainingSeconds >= 3600;

  // Compute target timestamp whenever the session starts, pauses, resumes, or changes duration.
  const targetTime = useMemo(
    () => Date.now() + remainingSeconds * 1000,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [syncKey, active],
  );

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <div
        dir="ltr"
        className={cn(
          'rounded-3xl border border-[var(--border-strong)] bg-[var(--surface-subtle)]/70 px-4 py-6 shadow-[var(--shadow-md)] sm:px-8 sm:py-8',
          active && 'ring-1 ring-[var(--accent)]/40',
        )}
      >
        <FlipClockCountdown
          key={`${syncKey}-${active ? 'run' : 'stop'}`}
          to={active ? targetTime : Date.now() + remainingSeconds * 1000}
          renderMap={[false, showHours, true, true]}
          labels={['', t('focus.hours'), t('focus.minutes'), t('focus.seconds')]}
          showLabels
          showSeparators
          hideOnComplete={false}
          stopOnHiddenVisibility={false}
          duration={0.5}
          digitBlockStyle={{
            width: showHours ? 38 : 48,
            height: showHours ? 56 : 70,
            fontSize: showHours ? 28 : 36,
            fontWeight: 700,
            borderRadius: 12,
            background: 'var(--surface)',
            color: 'var(--text)',
            border: '1px solid var(--border-strong)',
            boxShadow: 'var(--shadow-sm)',
          }}
          labelStyle={{
            fontSize: 10,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--muted)',
          }}
          separatorStyle={{
            color: 'var(--accent)',
            size: 6,
          }}
          dividerStyle={{
            color: 'var(--border-strong)',
            height: 1,
          }}
        />
      </div>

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
  );
}
