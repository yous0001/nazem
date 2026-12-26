interface FocusTimerRingProps {
  remainingSeconds: number;
  totalSeconds: number;
  statusLabel: string;
  active: boolean;
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function FocusTimerRing({
  remainingSeconds,
  totalSeconds,
  statusLabel,
  active,
}: FocusTimerRingProps) {
  const size = 248;
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress =
    totalSeconds > 0 ? Math.max(0, Math.min(1, remainingSeconds / totalSeconds)) : 1;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="relative mx-auto flex h-[248px] w-[248px] items-center justify-center">
      {active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-full bg-[var(--accent)]/15 blur-2xl"
        />
      )}
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="focus-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-2)" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#focus-ring-gradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-500 ease-linear"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-5xl font-bold tracking-tight text-[var(--text)] tabular-nums">
          {formatClock(remainingSeconds)}
        </span>
        <span className="mt-2 rounded-full bg-[var(--accent-soft)] px-3 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
          {statusLabel}
        </span>
      </div>
    </div>
  );
}
