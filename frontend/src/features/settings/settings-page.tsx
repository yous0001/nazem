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
  Input,
  Select,
  Skeleton,
  TimePicker,
} from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { getAccentThemeOption } from '../../lib/accent-themes';
import { useAuthStore } from '../../stores/auth.store';
import { useUiStore } from '../../stores/ui.store';
import type {
  PreferencesResponse,
  ThemePreference,
  TimeFormat,
  UpdatePreferencesRequest,
} from '../../types/generated/api.types';
import { AccentThemeCard } from './accent-theme-card';
import { CategoriesCard } from './categories-card';
import { ExportDataCard } from './export-data-card';
import { WidgetsCard } from './widgets-card';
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
                <Select
                  id="pref-language"
                  value={form.language ?? 'en'}
                  onChange={(e) => setForm({ ...form, language: e.target.value })}
                >
                  <option value="en">English</option>
                  <option value="ar">العربية</option>
                </Select>
              </FormField>

              <FormField id="pref-theme" label={t('settings.theme')}>
                <Select
                  id="pref-theme"
                  value={form.theme ?? 'SYSTEM'}
                  onChange={(e) => setForm({ ...form, theme: e.target.value as ThemePreference })}
                >
                  <option value="SYSTEM">System</option>
                  <option value="LIGHT">Light</option>
                  <option value="DARK">Dark</option>
                </Select>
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
                <Select
                  id="pref-time-format"
                  value={form.timeFormat ?? 'H24'}
                  onChange={(e) => setForm({ ...form, timeFormat: e.target.value as TimeFormat })}
                >
                  <option value="H24">24-hour</option>
                  <option value="H12">12-hour</option>
                </Select>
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

          <CategoriesCard accessToken={accessToken} />
          <WidgetsCard accessToken={accessToken} />
          <ExportDataCard accessToken={accessToken} />

          <Card>
            <CardHeader>
              <CardTitle>{t('settings.focusTitle')}</CardTitle>
              <CardDescription>{t('settings.focusDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="max-w-xs">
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
            </CardContent>
          </Card>
        </div>
      )}
    </form>
  );
}
