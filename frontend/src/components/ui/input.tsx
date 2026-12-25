import { type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: ReactNode;
  hasError?: boolean;
}

export function Input({ leadingIcon, hasError = false, className, ...props }: InputProps) {
  const inputClasses = cn(
    'h-9 w-full rounded-lg border bg-[var(--surface)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)]',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:border-[var(--accent)]',
    'disabled:cursor-not-allowed disabled:opacity-50',
    hasError ? 'border-[var(--danger)]' : 'border-[var(--border)] hover:border-[var(--border-strong)]',
    leadingIcon ? 'ps-9' : undefined,
    className,
  );

  if (!leadingIcon) {
    return <input className={inputClasses} {...props} />;
  }

  return (
    <div className="relative flex w-full items-center">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute start-3 flex items-center text-[var(--muted)]"
      >
        {leadingIcon}
      </span>
      <input className={inputClasses} {...props} />
    </div>
  );
}
