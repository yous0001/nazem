import { type SelectHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export function Select({ hasError = false, className, children, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        'h-9 w-full cursor-pointer rounded-lg border bg-[var(--surface)] px-3 text-sm text-[var(--text)]',
        'transition-colors duration-150',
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
  );
}
