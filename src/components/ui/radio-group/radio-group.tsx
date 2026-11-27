import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface RadioOption {
  value: string;
  label: ReactNode;
  /** Secondary line under the label. */
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  /** Visible group question, e.g. "Where should this go?". */
  legend: ReactNode;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
  /** Bordered rows, as used for choices in the policy form (same look as a boxed Checkbox). */
  boxed?: boolean;
  className?: string;
}

/** One choice from a short list: native radios in a fieldset, so arrow keys and screen readers work. */
export function RadioGroup({ legend, value, onChange, options, boxed, className }: RadioGroupProps) {
  const name = useId();
  return (
    <fieldset className={cn('m-0 min-w-0 border-0 p-0', className)}>
      <legend className="mb-1.5 p-0 text-ui font-strong text-ink">{legend}</legend>
      <div className="flex flex-col gap-1.5">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'flex cursor-pointer items-start gap-2.5 text-meta font-medium text-ink has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45',
              boxed && 'rounded-control border border-line bg-surface px-3 py-2.5 has-[:checked]:border-primary has-[:checked]:bg-primary-soft',
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              disabled={o.disabled}
              onChange={() => onChange(o.value)}
              className="mt-[3px] h-4 w-4 flex-none accent-[color:var(--primary)]"
            />
            <span>
              {o.label}
              {o.description && <span className="block text-small font-normal text-muted">{o.description}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
