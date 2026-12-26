import { useQuery } from '@tanstack/react-query';
import { Check, Copy, LayoutGrid, Monitor, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { useToastStore } from '../../stores/toast.store';
import { formatDurationLabel, formatLocalDateKey, getDayBoundsIso } from '../timeline/timeline-utils';

interface WidgetBlockSummary {
  id: string;
  title: string;
  status: string;
  kind: string;
  startAt: string | null;
  endAt: string | null;
  color: string | null;
  iconValue: string | null;
}

interface WidgetTodayResponse {
  date: string;
  totalCount: number;
  completedCount: number;
  progressPct: number;
  plannedMinutes: number;
  nextBlocks: WidgetBlockSummary[];
}

interface WidgetsCardProps {
  accessToken: string;
}

const WIDGET_ENDPOINT = 'https://nazem-backend.vercel.app/api/v1/time-blocks/widget/today';

export function WidgetsCard({ accessToken }: WidgetsCardProps) {
  const { t } = useTranslation();
  const showToast = useToastStore((state) => state.showToast);
  const [copied, setCopied] = useState(false);

  const todayKey = formatLocalDateKey(new Date());
  const bounds = getDayBoundsIso(todayKey);

  const widgetQuery = useQuery({
    queryKey: ['widget-today', todayKey],
    queryFn: () =>
      apiRequest<WidgetTodayResponse>(
        `/time-blocks/widget/today?startAt=${encodeURIComponent(bounds.startAt)}&endAt=${encodeURIComponent(bounds.endAt)}&localDate=${encodeURIComponent(todayKey)}`,
        { accessToken },
      ),
    enabled: Boolean(accessToken),
  });

  const copyEndpoint = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(WIDGET_ENDPOINT);
      setCopied(true);
      showToast({ message: t('widgets.copied'), variant: 'success', durationMs: 2000 });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast({ message: t('widgets.copyFailed'), variant: 'warning', durationMs: 2500 });
    }
  };

  const data = widgetQuery.data;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LayoutGrid className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('widgets.title')}</span>
        </CardTitle>
        <CardDescription>{t('widgets.description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Live Preview */}
        <div className="rounded-2xl border border-[var(--border-strong)] bg-gradient-to-br from-[var(--accent-soft)] via-[var(--surface)] to-[var(--surface-subtle)] p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[var(--accent)]">Nazem — نظم</p>
              <p className="text-[11px] text-[var(--muted)] tabular-nums">
                {data
                  ? t('widgets.liveMeta', {
                      done: data.completedCount,
                      total: data.totalCount,
                      duration: formatDurationLabel(data.plannedMinutes),
                    })
                  : t('widgets.previewLoading')}
              </p>
            </div>
            <Badge variant="accent" className="text-sm font-bold tabular-nums">
              {data ? `${data.progressPct}%` : '—'}
            </Badge>
          </div>
          {data && data.nextBlocks.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {data.nextBlocks.slice(0, 3).map((block) => (
                <div
                  key={block.id}
                  className="flex items-center gap-2 rounded-lg bg-[var(--surface)]/80 px-2.5 py-1.5 text-xs"
                >
                  <span
                    style={{ backgroundColor: block.color || '#6366f1' }}
                    className="h-2 w-2 shrink-0 rounded-full"
                  />
                  <span className="truncate font-medium text-[var(--text)]">{block.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Platform Setup Guides */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
              <Monitor className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('widgets.windowsTitle')}</span>
            </p>
            <p className="text-[11px] leading-relaxed text-[var(--muted)]">
              {t('widgets.windowsSteps')}
            </p>
          </div>

          <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
              <Smartphone className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('widgets.mobileTitle')}</span>
            </p>
            <p className="text-[11px] leading-relaxed text-[var(--muted)]">
              {t('widgets.mobileSteps')}
            </p>
          </div>
        </div>

        {/* Copyable Widget API Endpoint */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2">
          <code className="min-w-0 flex-1 truncate text-[11px] text-[var(--text-secondary)]">
            {WIDGET_ENDPOINT}
          </code>
          <Button variant="outline" size="sm" onClick={() => void copyEndpoint()}>
            {copied ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? t('widgets.copiedBtn') : t('widgets.copyBtn')}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
