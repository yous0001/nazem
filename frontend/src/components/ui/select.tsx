import { ChevronDown } from 'lucide-react';
import { type SelectHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export function Select({ hasError = false, className, children, ...props }: SelectProps) {
  return (
    <div className="relative flex w-full items-center">
      <select
        className={cn(
          'h-9 w-full cursor-pointer appearance-none rounded-xl border bg-[var(--surface)] ps-3 pe-8 text-sm font-medium text-[var(--text)] shadow-[var(--shadow-sm)]',
          'transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:border-[var(--accent)]',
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
