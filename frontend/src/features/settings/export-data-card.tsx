import { Calendar, Download, FileJson, FileSpreadsheet } from 'lucide-react';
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
} from '../../components/ui';
import { apiRequest } from '../../lib/api-client';
import { useToastStore } from '../../stores/toast.store';
import type {
  CategoryResponse,
  TaskResponse,
  TimeBlockResponse,
} from '../../types/generated/api.types';
import { formatLocalDateKey } from '../timeline/timeline-utils';

interface ExportDataCardProps {
  accessToken: string;
}

function downloadBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsv(value: string): string {
  const needsQuote = /[",\n\r]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuote ? `"${escaped}"` : escaped;
}

function toIcsTimestamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

export function ExportDataCard({ accessToken }: ExportDataCardProps) {
  const { t } = useTranslation();
  const showToast = useToastStore((state) => state.showToast);
  const [busy, setBusy] = useState<'json' | 'csv' | 'ics' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runExport = async (format: 'json' | 'csv' | 'ics'): Promise<void> => {
    setBusy(format);
    setErrorMsg(null);
    const today = formatLocalDateKey(new Date());

    try {
      const [tasks, blocks, categories] = await Promise.all([
        apiRequest<TaskResponse[]>('/tasks?includeTimelineOnly=true', { accessToken }),
        apiRequest<TimeBlockResponse[]>('/time-blocks', { accessToken }),
        apiRequest<CategoryResponse[]>('/categories', { accessToken }),
      ]);
      const catNames = new Map(categories.map((c) => [c.id, c.name]));

      if (format === 'json') {
        const payload = JSON.stringify(
          { exportedAt: new Date().toISOString(), categories, tasks, timeBlocks: blocks },
          null,
          2,
        );
        downloadBlob(payload, `nazem-export-${today}.json`, 'application/json;charset=utf-8');
      } else if (format === 'csv') {
        const header = 'Title,Status,Priority,Category,DurationMinutes,CreatedAt';
        const rows = tasks.map((task) =>
          [
            escapeCsv(task.title),
            task.status,
            task.priority,
            escapeCsv(task.categoryId ? (catNames.get(task.categoryId) ?? '') : ''),
            String(task.estimatedDurationMinutes ?? ''),
            task.createdAt,
          ].join(','),
        );
        downloadBlob([header, ...rows].join('\n'), `nazem-tasks-${today}.csv`, 'text/csv;charset=utf-8');
      } else {
        const lines = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Nazem//Daily Timeline//EN',
          'CALSCALE:GREGORIAN',
        ];
        for (const block of blocks) {
          lines.push('BEGIN:VEVENT');
          lines.push(`UID:${block.id}@nazem.app`);
          lines.push(`DTSTAMP:${toIcsTimestamp(block.updatedAt)}`);
          if (block.kind === 'ALL_DAY' && block.localDate) {
            lines.push(`DTSTART;VALUE=DATE:${block.localDate.replace(/-/g, '')}`);
          } else if (block.startAt && block.endAt) {
            lines.push(`DTSTART:${toIcsTimestamp(block.startAt)}`);
            lines.push(`DTEND:${toIcsTimestamp(block.endAt)}`);
          } else {
            lines.pop();
            lines.pop();
            lines.pop();
            continue;
          }
          lines.push(`SUMMARY:${escapeIcsText(block.task.title)}`);
          const catName = block.task.categoryId ? catNames.get(block.task.categoryId) : undefined;
          if (catName) {
            lines.push(`CATEGORIES:${escapeIcsText(catName)}`);
          }
          lines.push('END:VEVENT');
        }
        lines.push('END:VCALENDAR');
        downloadBlob(lines.join('\r\n'), `nazem-schedule-${today}.ics`, 'text/calendar;charset=utf-8');
      }

      showToast({ message: t('export.done'), variant: 'success', durationMs: 2500 });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t('export.failed'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('export.title')}</span>
        </CardTitle>
        <CardDescription>{t('export.description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button
            variant="outline"
            loading={busy === 'json'}
            disabled={busy !== null}
            onClick={() => void runExport('json')}
          >
            <FileJson className="h-4 w-4" aria-hidden="true" />
            <span>{t('export.json')}</span>
          </Button>
          <Button
            variant="outline"
            loading={busy === 'csv'}
            disabled={busy !== null}
            onClick={() => void runExport('csv')}
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            <span>{t('export.csv')}</span>
          </Button>
          <Button
            variant="outline"
            loading={busy === 'ics'}
            disabled={busy !== null}
            onClick={() => void runExport('ics')}
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>{t('export.ics')}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
