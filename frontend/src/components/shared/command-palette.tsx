import {
  BarChart3,
  Calendar,
  CalendarDays,
  CheckSquare,
  Globe,
  Inbox,
  Plus,
  Search,
  Settings,
  SunMoon,
  Timer,
  User,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../../lib/api-client';
import { useAuthStore } from '../../stores/auth.store';
import { useToastStore } from '../../stores/toast.store';
import { useUiStore } from '../../stores/ui.store';
import type { TaskResponse } from '../../types/generated/api.types';

const NAV_COMMANDS = [
  { id: 'today', to: '/today', key: 'nav.today', Icon: CalendarDays },
  { id: 'inbox', to: '/inbox', key: 'nav.inbox', Icon: Inbox },
  { id: 'tasks', to: '/tasks', key: 'nav.tasks', Icon: CheckSquare },
  { id: 'calendar', to: '/calendar', key: 'nav.calendar', Icon: Calendar },
  { id: 'focus', to: '/focus', key: 'nav.focus', Icon: Timer },
  { id: 'analytics', to: '/analytics', key: 'nav.analytics', Icon: BarChart3 },
  { id: 'profile', to: '/profile', key: 'nav.profile', Icon: User },
  { id: 'settings', to: '/settings', key: 'nav.settings', Icon: Settings },
] as const;

export function CommandPalette() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const showToast = useToastStore((state) => state.showToast);
  const language = useUiStore((state) => state.language);
  const setLanguage = useUiStore((state) => state.setLanguage);
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredNav = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NAV_COMMANDS;
    return NAV_COMMANDS.filter(
      (item) => t(item.key).toLowerCase().includes(q) || item.id.includes(q),
    );
  }, [query, t]);

  if (!open) return null;

  const close = (): void => {
    setOpen(false);
    setQuery('');
  };

  const handleQuickAdd = async (): Promise<void> => {
    const trimmed = query.trim();
    if (!trimmed || !accessToken) return;
    setCreating(true);
    try {
      await apiRequest<TaskResponse>('/tasks', {
        method: 'POST',
        accessToken,
        body: JSON.stringify({ title: trimmed, priority: 'MEDIUM' }),
      });
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
      showToast({ message: t('palette.taskCreated'), variant: 'success' });
      close();
    } catch {
      showToast({ message: t('palette.taskCreateFailed'), variant: 'danger' });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 sm:pt-28"
      role="dialog"
      aria-modal="true"
      aria-label={t('palette.title')}
    >
      <div
        aria-hidden="true"
        onClick={close}
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
      />
      <div className="surface-glass relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-2.5 border-b border-[var(--border)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim() && accessToken && filteredNav.length === 0) {
                e.preventDefault();
                void handleQuickAdd();
              }
            }}
            placeholder={t('palette.placeholder')}
            className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
          />
          <kbd className="hidden rounded-md border border-[var(--border)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--muted)] sm:inline">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {query.trim() && accessToken && (
            <button
              type="button"
              disabled={creating}
              onClick={() => void handleQuickAdd()}
              className="mb-1 flex w-full cursor-pointer items-center gap-2.5 rounded-xl bg-[var(--accent-soft)] px-3 py-2.5 text-start text-sm font-medium text-[var(--accent)] transition-colors hover:opacity-90"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {t('palette.addTask', { title: query.trim() })}
              </span>
            </button>
          )}

          <div className="space-y-0.5">
            {filteredNav.map(({ id, to, key, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  navigate(to);
                  close();
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-start text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
              >
                <Icon className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                <span>{t(key)}</span>
              </button>
            ))}
          </div>

          <div className="mt-2 space-y-0.5 border-t border-[var(--border)] pt-2">
            <button
              type="button"
              onClick={() => {
                setTheme(theme === 'dark' ? 'light' : 'dark');
                close();
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-start text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
            >
              <SunMoon className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
              <span>{t('themeToggle')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLanguage(language === 'en' ? 'ar' : 'en');
                close();
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-start text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
            >
              <Globe className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
              <span>{t('languageToggle')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
