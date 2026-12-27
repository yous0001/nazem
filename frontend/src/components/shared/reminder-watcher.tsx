import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { formatLocalDateKey } from '../../features/timeline/timeline-utils';
import { getTaskIconEmoji } from '../../lib/task-icon-emoji';
import { useAuthStore } from '../../stores/auth.store';
import { useToastStore } from '../../stores/toast.store';
import type { PreferencesResponse, TimeBlockResponse } from '../../types/generated/api.types';

const CHECK_INTERVAL_MS = 30_000;

export function ReminderWatcher() {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const showToast = useToastStore((state) => state.showToast);
  const alertedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!accessToken) return;

    const check = (): void => {
      const prefs = queryClient.getQueryData<PreferencesResponse>(['preferences']);
      if (prefs && !prefs.notificationsEnabled) return;

      const leadMinutes = prefs?.reminderMinutesBefore ?? 10;
      const todayKey = formatLocalDateKey(new Date());
      const blocks = queryClient.getQueryData<TimeBlockResponse[]>(['time-blocks', todayKey]);
      if (!blocks || blocks.length === 0) return;

      const nowMs = Date.now();
      const isArabic = i18n.language === 'ar';

      for (const block of blocks) {
        if (block.kind !== 'TIMED' || !block.startAt) continue;
        if (block.task.status !== 'PENDING' && block.task.status !== 'IN_PROGRESS') continue;
        if ((block.task.progressPercent ?? 0) > 0) continue;
        if (alertedRef.current.has(block.id)) continue;

        const minutesUntil = (new Date(block.startAt).getTime() - nowMs) / 60_000;
        if (minutesUntil <= leadMinutes && minutesUntil >= -2) {
          alertedRef.current.add(block.id);
          const emoji = getTaskIconEmoji(block.task.iconValue, minutesUntil <= 0.5 ? '⏰' : '⏳');
          const message = isArabic
            ? minutesUntil <= 0.5
              ? `${emoji} يبدأ الآن: ${block.task.title}`
              : `${emoji} بعد ${Math.ceil(minutesUntil)} د: ${block.task.title}`
            : minutesUntil <= 0.5
              ? `${emoji} Starting now: ${block.task.title}`
              : `${emoji} In ${Math.ceil(minutesUntil)}m: ${block.task.title}`;

          showToast({
            message,
            variant: 'info',
            durationMs: 8000,
            actionLabel: isArabic ? 'فتح' : 'Open',
            onAction: () => navigate('/today'),
          });
        }
      }
    };

    check();
    const timer = window.setInterval(check, CHECK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [accessToken, i18n.language, navigate, queryClient, showToast]);

  return null;
}
