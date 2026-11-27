import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  /** Secondary line under the label. */
  description?: ReactNode;
  /** Bordered row, as used for choices in the policy form. */
  boxed?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, boxed, className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label
      htmlFor={inputId}
      className={cn(
        'flex cursor-pointer items-start gap-2.5 text-meta font-medium text-ink has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45',
        boxed && 'rounded-control border border-line bg-surface px-3 py-2.5 has-[:checked]:border-primary has-[:checked]:bg-primary-soft',
        className,
      )}
    >
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        className="mt-[3px] h-4 w-4 flex-none accent-[color:var(--primary)]"
        {...rest}
      />
      <span>
        {label}
        {description && <span className="block text-small font-normal text-muted">{description}</span>}
      </span>
    </label>
  );
});
