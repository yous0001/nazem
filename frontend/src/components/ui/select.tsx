import { Check, ChevronDown } from 'lucide-react';
import { type ReactNode, type SelectHTMLAttributes, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export function Select({ hasError = false, className, children, ...props }: SelectProps) {
  return (
    <div className="relative flex w-full items-center">
      <select
        className={cn(
          'h-9 w-full cursor-pointer appearance-none rounded-xl border bg-[var(--surface-subtle)] ps-3 pe-8 text-xs font-medium text-[var(--text)] shadow-[var(--shadow-sm)] sm:text-sm',
          'transition-all duration-150',
          'hover:bg-[var(--surface-hover)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
          'disabled:cursor-not-allowed disabled:opacity-50',
          hasError
            ? 'border-[var(--danger)]'
            : 'border-[var(--border)] hover:border-[var(--border-strong)]',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute end-2.5 h-4 w-4 text-[var(--muted)]"
      />
    </div>
  );
}

export interface CustomSelectOption {
  value: string;
  label: string;
  color?: string | null;
  icon?: ReactNode;
}

export interface CustomSelectProps {
  value: string;
  options: CustomSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
  onChange: (value: string) => void;
}

export function CustomSelect({
  value,
  options,
  placeholder = 'Select...',
  ariaLabel,
  disabled = false,
  className,
  onChange,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = options.find((opt) => opt.value === value) ?? null;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent): void => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn('relative w-full', className)}>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-[var(--surface-subtle)] px-3 text-start text-xs font-medium text-[var(--text)] shadow-[var(--shadow-sm)] transition-all duration-150',
          'hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]',
          'focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
          'disabled:cursor-not-allowed disabled:opacity-50',
          open ? 'border-[var(--accent)] ring-2 ring-[var(--ring)]/40' : 'border-[var(--border)]',
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected?.icon ? (
            <span
              style={selected.color ? { color: selected.color } : undefined}
              className="flex shrink-0 items-center"
            >
              {selected.icon}
            </span>
          ) : selected?.color ? (
            <span
              style={{ backgroundColor: selected.color }}
              className="h-2.5 w-2.5 shrink-0 rounded-full"
            />
          ) : null}
          <span className={cn('truncate', !selected && 'text-[var(--muted)]')}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-[var(--muted)] transition-transform duration-150',
            open && 'rotate-180 text-[var(--accent)]',
          )}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute z-50 mt-1.5 max-h-56 w-full overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.48)] ring-1 ring-white/5"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-start text-xs font-medium transition-colors',
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]',
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  {opt.icon ? (
                    <span
                      style={opt.color ? { color: opt.color } : undefined}
                      className="flex shrink-0 items-center"
                    >
                      {opt.icon}
                    </span>
                  ) : opt.color ? (
                    <span
                      style={{ backgroundColor: opt.color }}
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                    />
                  ) : null}
                  <span className="truncate">{opt.label}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
