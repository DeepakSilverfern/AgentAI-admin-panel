import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Filled chip for the selected / suggested choice. */
  solid?: boolean;
}

/** Quick-reply / suggestion chip. */
export function Chip({ solid, className, type = 'button', ...rest }: ChipProps) {
  return (
    <button
      type={type}
      className={cn(
        'rounded-sheet border px-2.5 py-1 text-left text-small font-semibold transition-colors',
        'disabled:pointer-events-none disabled:opacity-45',
        solid
          ? 'paint-primary border-transparent text-primary-action-ink shadow-primary'
          : 'border-chip-border bg-chip text-chip-ink hover:bg-chip-hover',
        className,
      )}
      {...rest}
    />
  );
}

export function ChipGroup({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex flex-wrap gap-1.5', className)}>{children}</div>;
}
