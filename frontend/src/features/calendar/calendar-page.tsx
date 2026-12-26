import { useQuery } from '@tanstack/react-query';
import { CalendarDays, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState, PageHeader } from '../../components/shared';
import { Badge, Button, Card, CardContent, Skeleton } from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { cn } from '../../lib/cn';
import { useAuthStore } from '../../stores/auth.store';
import { useUiStore } from '../../stores/ui.store';
import type { TimeBlockResponse } from '../../types/generated/api.types';
import { formatDurationLabel, formatLocalDateKey } from '../timeline/timeline-utils';

interface MonthCell {
  dateKey: string;
  dayNumber: number;
  inMonth: boolean;
}

function buildMonthGrid(year: number, monthIndex: number, firstDayOfWeek: number): MonthCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const offset = (firstOfMonth.getDay() - firstDayOfWeek + 7) % 7;
  const startDate = new Date(year, monthIndex, 1 - offset);

  return Array.from({ length: 42 }, (_, idx) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + idx);
    return {
      dateKey: formatLocalDateKey(d),
      dayNumber: d.getDate(),
      inMonth: d.getMonth() === monthIndex,
    };
  });
}

export function CalendarPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const initialized = useAuthStore((state) => state.initialized);
  const language = useUiStore((state) => state.language);

  const today = new Date();
  const todayKey = formatLocalDateKey(today);
  const [cursor, setCursor] = useState(() => ({
    year: today.getFullYear(),
    month: today.getMonth(),
  }));

  const firstDayOfWeek = language === 'ar' ? 6 : 1;
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';
  const cells = useMemo(
    () => buildMonthGrid(cursor.year, cursor.month, firstDayOfWeek),
    [cursor.year, cursor.month, firstDayOfWeek],
  );

  const rangeStart = `${cells[0].dateKey}T00:00:00.000Z`;
  const rangeEnd = `${cells[cells.length - 1].dateKey}T23:59:59.999Z`;

  const blocksQuery = useQuery({
    queryKey: ['time-blocks', 'month', cursor.year, cursor.month],
    queryFn: () =>
      apiRequest<TimeBlockResponse[]>(
        `/time-blocks?startAt=${encodeURIComponent(rangeStart)}&endAt=${encodeURIComponent(rangeEnd)}`,
        { accessToken },
      ),
    enabled: Boolean(accessToken),
  });

  const blocksByDay = useMemo(() => {
    const map = new Map<string, TimeBlockResponse[]>();
    for (const block of blocksQuery.data ?? []) {
      const key =
        block.localDate ?? (block.startAt ? formatLocalDateKey(new Date(block.startAt)) : null);
      if (!key) continue;
      const list = map.get(key) ?? [];
      list.push(block);
      map.set(key, list);
    }
    return map;
  }, [blocksQuery.data]);

  const totalMonthBlocks = blocksQuery.data?.length ?? 0;
  const totalMonthMinutes = (blocksQuery.data ?? []).reduce((sum, b) => {
    if (!b.startAt || !b.endAt) return sum;
    return (
      sum +
      Math.max(0, Math.round((new Date(b.endAt).getTime() - new Date(b.startAt).getTime()) / 60_000))
    );
  }, 0);

  const weekdayLabels = useMemo(() => {
    const base = new Date(2026, 0, 4); // Sunday
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + ((firstDayOfWeek + i) % 7));
      return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(d);
    });
  }, [firstDayOfWeek, locale]);

  const monthTitle = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
    new Date(cursor.year, cursor.month, 1),
  );

  const shiftMonth = (delta: number): void => {
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  };

  if (!initialized) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-56 rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('calendar.title')} description={t('calendar.description')} />
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={t('calendar.title')}
          description={t('calendar.signInPrompt')}
          action={
            <Link to="/login">
              <Button>{t('auth.signIn')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('calendar.title')}
        description={t('calendar.description')}
        badge={
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="neutral" className="tabular-nums">
              {t('timeline.scheduledCount', { count: totalMonthBlocks })}
            </Badge>
            <Badge variant="accent" className="tabular-nums">
              {formatDurationLabel(totalMonthMinutes)}
            </Badge>
          </div>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCursor({ year: today.getFullYear(), month: today.getMonth() })}
          >
            {t('timeline.todayBtn')}
          </Button>
        }
      />

      <Card className="surface-glass">
        <CardContent className="p-3 sm:p-5">
          {/* Month Header */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('calendar.prevMonth')}
              onClick={() => shiftMonth(-1)}
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
              <CalendarDays className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{monthTitle}</span>
            </h2>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('calendar.nextMonth')}
              onClick={() => shiftMonth(1)}
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
          </div>

          {/* Weekday Headers */}
          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] sm:text-xs">
            {weekdayLabels.map((label) => (
              <div key={label} className="py-1">
                {label}
              </div>
            ))}
          </div>

          {/* 6x7 Month Cells */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {cells.map((cell) => {
              const items = blocksByDay.get(cell.dateKey) ?? [];
              const isToday = cell.dateKey === todayKey;
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => navigate(isToday ? '/today' : `/day/${cell.dateKey}`)}
                  className={cn(
                    'flex min-h-[60px] cursor-pointer flex-col items-start justify-between rounded-xl border p-1.5 text-start transition-all hover:border-[var(--accent)]/60 sm:min-h-[84px] sm:p-2',
                    cell.inMonth
                      ? 'border-[var(--border)] bg-[var(--surface-subtle)]/70'
                      : 'border-transparent bg-transparent opacity-40',
                    isToday && 'border-[var(--accent)] bg-[var(--accent-soft)]/50',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                      isToday
                        ? 'btn-accent-gradient text-white'
                        : 'text-[var(--text-secondary)]',
                    )}
                  >
                    {cell.dayNumber}
                  </span>

                  {items.length > 0 && (
                    <div className="flex w-full flex-wrap items-center gap-1 pt-1">
                      {items.slice(0, 3).map((item) => (
                        <span
                          key={item.id}
                          style={{ backgroundColor: item.task.color || 'var(--accent)' }}
                          className="h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2"
                          aria-hidden="true"
                        />
                      ))}
                      {items.length > 3 && (
                        <span className="text-[9px] font-semibold text-[var(--muted)] tabular-nums">
                          +{items.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
