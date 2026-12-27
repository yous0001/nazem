import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CustomSelect,
} from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import type {
  CleanupOldTasksRequest,
  CleanupOldTasksResponse,
} from '../../types/generated/api.types';

interface ClearOldDataCardProps {
  accessToken: string;
}

const RETENTION_OPTIONS = [
  { value: '30', labelKey: 'cleanup.days30' },
  { value: '90', labelKey: 'cleanup.days90' },
  { value: '180', labelKey: 'cleanup.days180' },
  { value: '365', labelKey: 'cleanup.days365' },
] as const;

export function ClearOldDataCard({ accessToken }: ClearOldDataCardProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [days, setDays] = useState('90');
  const [onlyCompleted, setOnlyCompleted] = useState(true);
  const [preview, setPreview] = useState<CleanupOldTasksResponse | null>(null);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const previewMutation = useMutation({
    mutationFn: (payload: CleanupOldTasksRequest) =>
      apiRequest<CleanupOldTasksResponse>('/tasks/cleanup', {
        method: 'POST',
        accessToken,
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      setResultMsg(null);
      setPreview(data);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (payload: CleanupOldTasksRequest) =>
      apiRequest<CleanupOldTasksResponse>('/tasks/cleanup', {
        method: 'POST',
        accessToken,
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      setPreview(null);
      setResultMsg(t('cleanup.success', { count: data.deletedCount }));
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
      void queryClient.invalidateQueries({ queryKey: ['time-blocks'] });
      void queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });

  const handleCheck = (): void => {
    setResultMsg(null);
    previewMutation.mutate({
      olderThanDays: Number(days),
      onlyCompleted,
      dryRun: true,
    });
  };

  const handleConfirmDelete = (): void => {
    deleteMutation.mutate({
      olderThanDays: Number(days),
      onlyCompleted,
      dryRun: false,
    });
  };

  return (
    <>
      <Card className="border-[var(--danger)]/25">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-[var(--text)]">
            <Trash2 className="h-4 w-4 text-[var(--danger)]" aria-hidden="true" />
            <span>{t('cleanup.title')}</span>
          </CardTitle>
          <CardDescription>{t('cleanup.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="sm:w-56">
              <span className="mb-1.5 block text-xs font-medium text-[var(--muted)]">
                {t('cleanup.olderThan')}
              </span>
              <CustomSelect
                value={days}
                ariaLabel={t('cleanup.olderThan')}
                onChange={setDays}
                options={RETENTION_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label: t(opt.labelKey),
                }))}
              />
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleCheck}
              loading={previewMutation.isPending}
              className="border-[var(--danger)]/40 text-[var(--danger)] hover:bg-[var(--danger)]/10"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{t('cleanup.button')}</span>
            </Button>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={onlyCompleted}
              onChange={(e) => setOnlyCompleted(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--accent)]"
            />
            <span>{t('cleanup.onlyCompleted')}</span>
          </label>

          {resultMsg && <Alert variant="success">{resultMsg}</Alert>}
          {(previewMutation.isError || deleteMutation.isError) && (
            <Alert variant="danger">
              {(previewMutation.error || deleteMutation.error)?.message ?? t('cleanup.error')}
            </Alert>
          )}
        </CardContent>
      </Card>

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t('cleanup.confirmTitle')}
        >
          <div
            aria-hidden="true"
            onClick={() => setPreview(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-sm rounded-t-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 pb-7 shadow-[0_24px_64px_rgba(0,0,0,0.55)] sm:rounded-3xl sm:pb-5">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--danger)]/15 text-[var(--danger)]">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text)]">
                    {t('cleanup.confirmTitle')}
                  </h3>
                  <p className="text-[11px] text-[var(--muted)]">
                    {t('cleanup.cutoffLabel', {
                      date: new Date(preview.cutoffDate).toLocaleDateString(),
                    })}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t('timeline.cancel')}
                onClick={() => setPreview(null)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <p className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              {preview.deletedCount === 0
                ? t('cleanup.noneFound')
                : t('cleanup.confirmBody', { count: preview.deletedCount })}
            </p>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setPreview(null)}>
                {t('timeline.cancel')}
              </Button>
              {preview.deletedCount > 0 && (
                <Button
                  type="button"
                  onClick={handleConfirmDelete}
                  loading={deleteMutation.isPending}
                  className="bg-[var(--danger)] text-white hover:opacity-90"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t('cleanup.confirmDelete', { count: preview.deletedCount })}</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
