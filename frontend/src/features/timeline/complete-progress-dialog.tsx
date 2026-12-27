import { Check, X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { TaskIcon } from '../../components/shared';
import { Button, Input } from '../../components/ui';
import { cn } from '../../lib/cn';
import type { TimeBlockResponse } from '../../types/generated/api.types';
import { formatDurationLabel } from './timeline-utils';

interface CompleteProgressDialogProps {
  block: TimeBlockResponse | null;
  saving: boolean;
  onClose: () => void;
  onSaveProgress: (block: TimeBlockResponse, percent: number, markDone: boolean) => void;
}

const PRESETS = [10, 25, 50, 75, 100] as const;

function getDurationMinutes(block: TimeBlockResponse): number {
  if (!block.startAt || !block.endAt) return 60;
  return Math.max(
    15,
    Math.round((new Date(block.endAt).getTime() - new Date(block.startAt).getTime()) / 60_000),
  );
}

export function CompleteProgressDialog({
  block,
  saving,
  onClose,
  onSaveProgress,
}: CompleteProgressDialogProps) {
  const { t } = useTranslation();
  const [percent, setPercent] = useState(100);
  const [markDone, setMarkDone] = useState(true);

  useEffect(() => {
    if (!block) return;
    setPercent(
      block.task.progressPercent && block.task.progressPercent > 0
        ? block.task.progressPercent
        : 100,
    );
    setMarkDone(block.task.status !== 'IN_PROGRESS');
  }, [block]);

  useEffect(() => {
    if (!block) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [block, onClose]);

  if (!block) return null;

  const duration = getDurationMinutes(block);
  const accent = block.task.color || '#6366f1';

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSaveProgress(block, percent, percent >= 100 ? true : markDone);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t('timeline.progressLabel')}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
      />
      <div className="relative z-10 w-full max-w-sm rounded-t-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 pb-7 shadow-[0_24px_64px_rgba(0,0,0,0.55)] sm:rounded-3xl sm:pb-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              style={{ backgroundColor: `${accent}22`, color: accent }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            >
              <TaskIcon name={block.task.iconValue} className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--text)]">
                {block.task.title}
              </p>
              <p className="text-[11px] text-[var(--muted)] tabular-nums">
                {t('timeline.progressLabel')} · {formatDurationLabel(duration)}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label={t('timeline.cancel')}>
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--muted)]">{t('timeline.progressHeading')}</span>
              <span className="font-bold text-[var(--accent)] tabular-nums">
                {percent}% · {formatDurationLabel(Math.round((duration * percent) / 100))}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={percent}
              aria-label={t('timeline.progressLabel')}
              onChange={(e) => setPercent(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-[var(--accent)]"
            />

            <div className="grid grid-cols-5 gap-1">
              {PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setPercent(pct)}
                  className={cn(
                    'cursor-pointer rounded-lg border py-1 text-[11px] font-semibold tabular-nums transition-colors',
                    percent === pct
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]',
                  )}
                >
                  {pct}%
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="block text-[10px] font-medium text-[var(--muted)]">%</span>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  className="h-8 text-xs tabular-nums"
                  value={percent}
                  onChange={(e) =>
                    setPercent(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                  }
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[10px] font-medium text-[var(--muted)]">
                  {t('timeline.progressMinutes')}
                </span>
                <Input
                  type="number"
                  min={0}
                  max={duration}
                  className="h-8 text-xs tabular-nums"
                  value={Math.round((duration * percent) / 100)}
                  onChange={(e) => {
                    const mins = Math.max(0, Math.min(duration, Number(e.target.value) || 0));
                    setPercent(duration > 0 ? Math.round((mins / duration) * 100) : 0);
                  }}
                />
              </label>
            </div>
          </div>

          {percent < 100 && (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] transition-colors hover:border-[var(--border-strong)]">
              <input
                type="checkbox"
                checked={markDone}
                onChange={(e) => setMarkDone(e.target.checked)}
                className="h-4 w-4 shrink-0 rounded border-[var(--border-strong)] accent-[var(--accent)]"
              />
              <span className="font-medium">{t('timeline.markAsDone')}</span>
            </label>
          )}

          <Button type="submit" className="w-full" loading={saving}>
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>
              {percent >= 100
                ? t('timeline.complete100')
                : markDone
                  ? t('timeline.doneWithPercent', { percent })
                  : `${t('timeline.saveProgress')} (${percent}%)`}
            </span>
          </Button>

          <div className="text-center">
            <Link
              to="/settings"
              onClick={onClose}
              className="text-[11px] text-[var(--muted)] hover:text-[var(--accent)] hover:underline"
            >
              {t('timeline.disableProgressPrompt')}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
