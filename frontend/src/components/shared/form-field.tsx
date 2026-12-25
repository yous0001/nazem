import { type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Label } from '../ui';

export interface FormFieldProps {
  id: string;
  label: string;
  helperText?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}

export function FormField({
  id,
  label,
  helperText,
  error,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p className="text-xs text-[var(--danger)]">{error}</p>
      ) : (
        helperText && <p className="text-xs text-[var(--muted)]">{helperText}</p>
      )}
    </div>
  );
}
