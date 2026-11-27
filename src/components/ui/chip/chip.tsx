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
        'rounded-full border px-[13px] py-1.5 text-start text-small font-semibold leading-[1.35] transition-colors',
        'disabled:pointer-events-none disabled:opacity-45',
        solid
          ? 'paint-primary border-transparent text-primary-action-ink shadow-primary hover:bg-primary-hover'
          : 'border-chip-border bg-chip text-chip-ink hover:border-primary-line hover:bg-chip-hover',
        className,
      )}
      {...rest}
    />
  );
}

export function ChipGroup({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex flex-wrap gap-[7px]', className)}>{children}</div>;
}
