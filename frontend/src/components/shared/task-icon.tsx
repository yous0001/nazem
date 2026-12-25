import { Clock, type LucideIcon, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import {
  TASK_ICON_CATEGORIES,
  TASK_ICON_MAP,
  TASK_ICON_OPTIONS,
  type TaskIconCategory,
  type TaskIconId,
  type TaskIconOption,
} from './task-icon-data';

export { TASK_ICON_OPTIONS, type TaskIconId, type TaskIconOption, type TaskIconCategory };

export function TaskIcon({
  name,
  className,
  fallback: Fallback = Clock,
}: {
  name?: string | null;
  className?: string;
  fallback?: LucideIcon;
}) {
  const Resolved = (name && TASK_ICON_MAP[name]?.Icon) || Fallback;
  return <Resolved className={className} aria-hidden="true" />;
}

export interface TaskIconPickerProps {
  value: string | null;
  color?: string;
  onChange: (value: string | null) => void;
  className?: string;
}

export function TaskIconPicker({ value, color, onChange, className }: TaskIconPickerProps) {
  const [category, setCategory] = useState<TaskIconCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TASK_ICON_OPTIONS.filter((opt) => {
      if (category !== 'all' && opt.category !== category) return false;
      if (q && !opt.label.toLowerCase().includes(q) && !opt.id.includes(q)) return false;
      return true;
    });
  }, [category, query]);

  return (
    <div
      className={cn(
        'space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5',
        className,
      )}
      role="group"
      aria-label="Task icon picker"
    >
      {/* Search & Clear */}
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1 min-w-0">
          <Search
            className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search icons..."
            aria-label="Search icons"
            className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] pe-2 ps-8 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none sm:h-8"
          />
        </div>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            title="Clear icon"
            aria-label="Clear icon"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--danger)] hover:text-[var(--danger)] sm:h-8 sm:w-8"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Category tabs */}
      <div className="-mx-0.5 flex items-center gap-1 overflow-x-auto px-0.5 pb-0.5 [scrollbar-width:none]">
        {TASK_ICON_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={cn(
              'shrink-0 cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors sm:px-2 sm:py-0.5 sm:text-[10px]',
              category === cat.id
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]',
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Vibrant Colorful Icon Grid */}
      <div className="grid max-h-48 grid-cols-6 gap-1.5 overflow-y-auto pe-0.5 sm:max-h-44 sm:grid-cols-8">
        {filtered.map(({ id, label, color: iconColor, Icon }) => {
          const selected = value === id;
          const activeColor = selected && color ? color : iconColor;
          return (
            <button
              key={id}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={selected}
              onClick={() => onChange(selected ? null : id)}
              style={{
                backgroundColor: `${activeColor}${selected ? '33' : '1a'}`,
                color: activeColor,
                borderColor: selected ? activeColor : 'transparent',
                boxShadow: selected ? `0 0 0 2px ${activeColor}44` : undefined,
              }}
              className={cn(
                'flex aspect-square w-full min-h-9 min-w-0 cursor-pointer items-center justify-center rounded-xl border transition-all duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] sm:min-h-8',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          );
        })}
        {filtered.length === 0 && (
          <p className="col-span-full py-3 text-center text-[11px] text-[var(--muted)]">
            No icons match "{query}"
          </p>
        )}
      </div>
    </div>
  );
}
