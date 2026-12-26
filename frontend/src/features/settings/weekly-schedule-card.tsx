import { CalendarClock, ChevronDown, RotateCcw } from 'lucide-react';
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
  TimePicker,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import type { DailyScheduleMap } from '../../types/generated/api.types';

const WEEKDAYS = [
  { key: '0', en: 'Sunday', ar: 'الأحد' },
  { key: '1', en: 'Monday', ar: 'الاثنين' },
  { key: '2', en: 'Tuesday', ar: 'الثلاثاء' },
  { key: '3', en: 'Wednesday', ar: 'الأربعاء' },
  { key: '4', en: 'Thursday', ar: 'الخميس' },
  { key: '5', en: 'Friday', ar: 'الجمعة' },
  { key: '6', en: 'Saturday', ar: 'السبت' },
] as const;

interface WeeklyScheduleCardProps {
  defaultWake: string;
  defaultBed: string;
  schedule: DailyScheduleMap | null;
  onChange: (next: DailyScheduleMap) => void;
}

export function WeeklyScheduleCard({
  defaultWake,
  defaultBed,
  schedule,
  onChange,
}: WeeklyScheduleCardProps) {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const current = schedule ?? {};
  const [expanded, setExpanded] = useState(false);
  const customCount = Object.keys(current).length;

  const updateDay = (
    dayKey: (typeof WEEKDAYS)[number]['key'],
    patch: { wakeUpTime?: string; bedtime?: string },
  ): void => {
    const existing = current[dayKey] ?? { wakeUpTime: defaultWake, bedtime: defaultBed };
    onChange({
      ...current,
      [dayKey]: { ...existing, ...patch },
    });
  };

  const resetDay = (dayKey: (typeof WEEKDAYS)[number]['key']): void => {
    const next: DailyScheduleMap = { ...current };
    delete next[dayKey];
    onChange(next);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('settings.weeklyScheduleTitle')}</span>
              {customCount > 0 && (
                <Badge variant="accent" className="tabular-nums">
                  {customCount}
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="mt-1">
              {t('settings.weeklyScheduleDesc')} ·{' '}
              <span className="font-medium text-[var(--text-secondary)] tabular-nums">
                {defaultWake} – {defaultBed}
              </span>
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setExpanded((prev) => !prev)}
          >
            <span>{expanded ? (isArabic ? 'إخفاء' : 'Hide') : (isArabic ? 'تخصيص الأيام' : 'Customize days')}</span>
            <ChevronDown
              className={cn('h-3.5 w-3.5 transition-transform duration-150', expanded && 'rotate-180')}
              aria-hidden="true"
            />
          </Button>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-2.5 border-t border-[var(--border)] pt-4">
          {WEEKDAYS.map((day) => {
            const override = current[day.key];
            const wake = override?.wakeUpTime ?? defaultWake;
            const bed = override?.bedtime ?? defaultBed;
            return (
              <div
                key={day.key}
                className="grid grid-cols-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5 sm:grid-cols-[110px_1fr_1fr_auto]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    {isArabic ? day.ar : day.en}
                  </span>
                  {override && (
                    <span className="rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent)] sm:hidden">
                      {t('settings.customDay')}
                    </span>
                  )}
                </div>

                <TimePicker
                  size="sm"
                  minuteStep={15}
                  value={wake}
                  ariaLabel={`${day.en} wake-up`}
                  onChange={(val) => updateDay(day.key, { wakeUpTime: val })}
                />

                <TimePicker
                  size="sm"
                  minuteStep={15}
                  value={bed}
                  ariaLabel={`${day.en} bedtime`}
                  onChange={(val) => updateDay(day.key, { bedtime: val })}
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={!override}
                  aria-label={`Reset ${day.en}`}
                  title={t('settings.resetDay')}
                  onClick={() => resetDay(day.key)}
                  className="h-8 w-8 justify-self-end text-[var(--muted)] hover:text-[var(--accent)] disabled:opacity-25"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            );
          })}
        </CardContent>
      )}
    </Card>
  );
}
