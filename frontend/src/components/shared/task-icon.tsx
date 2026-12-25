import {
  BookOpen,
  Briefcase,
  Clock,
  Code2,
  Coffee,
  Dumbbell,
  Heart,
  type LucideIcon,
  Mail,
  Music,
  Palette,
  Phone,
  Rocket,
  ShoppingBag,
  Sparkles,
  Star,
  Target,
  Zap,
} from 'lucide-react';
import { cn } from '../../lib/cn';

export const TASK_ICON_OPTIONS = [
  { id: 'sparkles', label: 'Sparkles', Icon: Sparkles },
  { id: 'briefcase', label: 'Work', Icon: Briefcase },
  { id: 'book-open', label: 'Study', Icon: BookOpen },
  { id: 'code', label: 'Code', Icon: Code2 },
  { id: 'dumbbell', label: 'Workout', Icon: Dumbbell },
  { id: 'coffee', label: 'Break', Icon: Coffee },
  { id: 'heart', label: 'Health', Icon: Heart },
  { id: 'shopping-bag', label: 'Errands', Icon: ShoppingBag },
  { id: 'mail', label: 'Email', Icon: Mail },
  { id: 'phone', label: 'Call', Icon: Phone },
  { id: 'music', label: 'Music', Icon: Music },
  { id: 'palette', label: 'Design', Icon: Palette },
  { id: 'rocket', label: 'Launch', Icon: Rocket },
  { id: 'star', label: 'Focus', Icon: Star },
  { id: 'target', label: 'Goal', Icon: Target },
  { id: 'zap', label: 'Quick', Icon: Zap },
] as const;

export type TaskIconId = (typeof TASK_ICON_OPTIONS)[number]['id'];

const ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  TASK_ICON_OPTIONS.map(({ id, Icon }) => [id, Icon]),
);

export function TaskIcon({
  name,
  className,
  fallback: Fallback = Clock,
}: {
  name?: string | null;
  className?: string;
  fallback?: LucideIcon;
}) {
  const Resolved = (name && ICON_MAP[name]) || Fallback;
  return <Resolved className={className} aria-hidden="true" />;
}

export interface TaskIconPickerProps {
  value: string | null;
  color?: string;
  onChange: (value: string | null) => void;
  className?: string;
}

export function TaskIconPicker({
  value,
  color = 'var(--accent)',
  onChange,
  className,
}: TaskIconPickerProps) {
  return (
    <div className={cn('grid grid-cols-8 gap-1.5', className)} role="group" aria-label="Task icon">
      {TASK_ICON_OPTIONS.map(({ id, label, Icon }) => {
        const selected = value === id;
        return (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={selected}
            onClick={() => onChange(selected ? null : id)}
            style={
              selected
                ? {
                    backgroundColor: `${color}26`,
                    borderColor: color,
                    color,
                  }
                : undefined
            }
            className={cn(
              'flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border transition-all hover:scale-105',
              selected
                ? 'shadow-sm'
                : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]',
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
