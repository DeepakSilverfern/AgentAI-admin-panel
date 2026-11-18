import { useId } from 'react';
import { cn } from '@/lib/cn';

export interface PropertyOption {
  id: string;
  name: string;
}

export interface PropertySwitcherProps {
  properties: PropertyOption[];
  currentId: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}

/** Property picker in the top bar. With one property it shows the name only. */
export function PropertySwitcher({ properties, currentId, onChange, disabled }: PropertySwitcherProps) {
  const id = useId();
  const current = properties.find((p) => p.id === currentId);
  const base = 'min-h-touch rounded-control border border-btn-border bg-btn px-3 py-2 text-ui font-semibold text-ink';

  if (properties.length <= 1) {
    return (
      <span className={cn(base, 'inline-flex items-center')} title="Property">
        <span className="sr-only">Property: </span>
        {current?.name ?? properties[0]?.name}
      </span>
    );
  }

  return (
    <>
      <label htmlFor={id} className="sr-only">
        Property
      </label>
      <select
        id={id}
        value={currentId}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={cn(base, 'hover:border-btn-hover disabled:opacity-45')}
      >
        {properties.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </>
  );
}
