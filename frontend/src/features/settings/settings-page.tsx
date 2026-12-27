import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock, Save } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { EmptyState, FormField, PageHeader } from '../../components/shared';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CustomSelect,
  Input,
  Skeleton,
  TimePicker,
} from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { getAccentThemeOption } from '../../lib/accent-themes';
import { getAskProgressEnabled, setAskProgressEnabled } from '../../lib/progress-pref';
import { useAuthStore } from '../../stores/auth.store';
import { useUiStore } from '../../stores/ui.store';
import type {
  PreferencesResponse,
  ThemePreference,
  TimeFormat,
  UpdatePreferencesRequest,
} from '../../types/generated/api.types';
import { AccentThemeCard } from './accent-theme-card';
import { ClearOldDataCard } from './clear-old-data-card';
import { ExportDataCard } from './export-data-card';
import { NotificationsCard } from './notifications-card';
import { WeeklyScheduleCard } from './weekly-schedule-card';

export function SettingsPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const setLanguage = useUiStore((state) => state.setLanguage);
  const setTheme = useUiStore((state) => state.setTheme);
  const setAccentTheme = useUiStore((state) => state.setAccentTheme);

  const [form, setForm] = useState<UpdatePreferencesRequest>({});
  const [savedNotice, setSavedNotice] = useState(false);
  const [askProgress, setAskProgress] = useState<boolean>(() => getAskProgressEnabled());

  const preferencesQuery = useQuery({
    queryKey: ['preferences'],
    queryFn: () => apiRequest<PreferencesResponse>('/preferences', { accessToken }),
    enabled: Boolean(accessToken),
  });

  useEffect(() => {
    if (preferencesQuery.data) {
      setForm(preferencesQuery.data);
    }
  }, [preferencesQuery.data]);

  const mutation = useMutation({
    mutationFn: (payload: UpdatePreferencesRequest) =>
      apiRequest<PreferencesResponse>('/preferences', {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify(payload),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['preferences'], updated);
      if (updated.language === 'en' || updated.language === 'ar') {
        setLanguage(updated.language);
      }
      setTheme(updated.theme.toLowerCase() as 'light' | 'dark' | 'system');
      setAccentTheme(getAccentThemeOption(updated.accentTheme).id);
      setSavedNotice(true);
    },
  });

  if (!accessToken) {
    return (
      <div className="space-y-6">
        <PageHeader title={t('settings.title')} description={t('settings.description')} />
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={t('settings.title')}
          description={t('settings.signInPrompt')}
          action={
            <Link to="/login">
              <Button>{t('auth.signIn')}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setSavedNotice(false);
    mutation.mutate(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title={t('settings.title')}
        description={t('settings.description')}
        actions={
          <Button type="submit" loading={mutation.isPending}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{mutation.isPending ? t('settings.saving') : t('settings.save')}</span>
          </Button>
        }
      />

      {savedNotice && <Alert variant="success">{t('settings.saved')}</Alert>}
      {mutation.isError && <Alert variant="danger">{mutation.error.message}</Alert>}

      {preferencesQuery.isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      ) : (
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.appearanceTitle')}</CardTitle>
              <CardDescription>{t('settings.appearanceDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="pref-language" label={t('settings.language')}>
                <CustomSelect
                  value={form.language ?? 'en'}
                  ariaLabel={t('settings.language')}
                  onChange={(language) => setForm({ ...form, language })}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'ar', label: 'العربية' },
                  ]}
                />
              </FormField>

              <FormField id="pref-theme" label={t('settings.theme')}>
                <CustomSelect
                  value={form.theme ?? 'SYSTEM'}
                  ariaLabel={t('settings.theme')}
                  onChange={(val) => setForm({ ...form, theme: val as ThemePreference })}
                  options={[
                    { value: 'SYSTEM', label: 'System' },
                    { value: 'LIGHT', label: 'Light' },
                    { value: 'DARK', label: 'Dark' },
                  ]}
                />
              </FormField>

              <FormField id="pref-timezone" label={t('settings.timezone')}>
                <Input
                  id="pref-timezone"
                  type="text"
                  value={form.timezone ?? 'UTC'}
                  onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                />
              </FormField>

              <FormField id="pref-time-format" label={t('settings.timeFormat')}>
                <CustomSelect
                  value={form.timeFormat ?? 'H24'}
                  ariaLabel={t('settings.timeFormat')}
                  onChange={(val) => setForm({ ...form, timeFormat: val as TimeFormat })}
                  options={[
                    { value: 'H24', label: '24-hour' },
                    { value: 'H12', label: '12-hour' },
                  ]}
                />
              </FormField>
            </CardContent>
          </Card>

          <AccentThemeCard
            value={getAccentThemeOption(form.accentTheme).id}
            onChange={(accentTheme) => setForm({ ...form, accentTheme })}
          />

          <Card>
            <CardHeader>
              <CardTitle>{t('settings.scheduleTitle')}</CardTitle>
              <CardDescription>{t('settings.scheduleDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField id="pref-wake" label={t('settings.wakeUpTime')}>
                <TimePicker
                  id="pref-wake"
                  minuteStep={15}
                  value={form.wakeUpTime ?? '07:00'}
                  onChange={(val) => setForm({ ...form, wakeUpTime: val })}
                />
              </FormField>

              <FormField id="pref-bed" label={t('settings.bedtime')}>
                <TimePicker
                  id="pref-bed"
                  minuteStep={15}
                  value={form.bedtime ?? '23:00'}
                  onChange={(val) => setForm({ ...form, bedtime: val })}
                />
              </FormField>

              <FormField id="pref-task-duration" label={t('settings.defaultTaskDuration')}>
                <Input
                  id="pref-task-duration"
                  type="number"
                  min={5}
                  max={480}
                  className="tabular-nums"
                  value={form.defaultTaskDurationMinutes ?? 30}
                  onChange={(e) =>
                    setForm({ ...form, defaultTaskDurationMinutes: Number(e.target.value) })
                  }
                />
              </FormField>
            </CardContent>
          </Card>

          <WeeklyScheduleCard
            defaultWake={form.wakeUpTime ?? '07:00'}
            defaultBed={form.bedtime ?? '23:00'}
            schedule={form.dailySchedule ?? null}
            onChange={(dailySchedule) => setForm({ ...form, dailySchedule })}
          />

          <NotificationsCard
            accessToken={accessToken}
            enabled={form.notificationsEnabled ?? true}
            reminderMinutesBefore={form.reminderMinutesBefore ?? 10}
            onChangeEnabled={(notificationsEnabled) => setForm({ ...form, notificationsEnabled })}
            onChangeLeadTime={(reminderMinutesBefore) =>
              setForm({ ...form, reminderMinutesBefore })
            }
          />

          <ExportDataCard accessToken={accessToken} />

          <ClearOldDataCard accessToken={accessToken} />

          <Card>
            <CardHeader>
              <CardTitle>{t('settings.focusTitle')}</CardTitle>
              <CardDescription>{t('settings.focusDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="max-w-xs">
                <FormField id="pref-focus" label={t('settings.focusDuration')}>
                  <Input
                    id="pref-focus"
                    type="number"
                    min={5}
                    max={180}
                    className="tabular-nums"
                    value={form.focusDurationMinutes ?? 25}
                    onChange={(e) =>
                      setForm({ ...form, focusDurationMinutes: Number(e.target.value) })
                    }
                  />
                </FormField>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
                <input
                  type="checkbox"
                  checked={askProgress}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setAskProgress(next);
                    setAskProgressEnabled(next);
                  }}
                  className="mt-0.5 h-4 w-4 cursor-pointer rounded accent-[var(--accent)]"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-[var(--text)]">
                    {t('settings.askProgressTitle')}
                  </span>
                  <span className="block text-[11px] text-[var(--muted)]">
                    {t('settings.askProgressDesc')}
                  </span>
                </span>
              </label>
            </CardContent>
          </Card>
        </div>
      )}
    </form>
  );
}
