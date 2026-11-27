import { useId } from 'react';
import { cn } from '@/lib/cn';
import { NavIcon } from '../sidebar-nav/nav-icons';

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

const pill = 'rounded-full border border-transparent bg-primary-soft text-small font-semibold text-primary';
const icon = <NavIcon name="building" size={14} className="pointer-events-none flex-none" />;

/** Property context pill in the top bar (mockup .ctx). With one property it shows the name only. */
export function PropertySwitcher({ properties, currentId, onChange, disabled }: PropertySwitcherProps) {
  const id = useId();
  const current = properties.find((p) => p.id === currentId);

  if (properties.length <= 1) {
    return (
      <span className={cn(pill, 'inline-flex max-w-[260px] items-center gap-1.5 px-3 py-1.5 bar:hidden')} title="Property">
        {icon}
        <span className="truncate">
          <span className="sr-only">Property: </span>
          {current?.name ?? properties[0]?.name}
        </span>
      </span>
    );
  }

  return (
    <span className="relative inline-flex min-w-0 items-center">
      <label htmlFor={id} className="sr-only">
        Property
      </label>
      <span className="pointer-events-none absolute start-3 text-primary">{icon}</span>
      <select
        id={id}
        value={currentId}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          pill,
          'min-h-touch max-w-[260px] cursor-pointer truncate pe-2.5 ps-8 transition-colors hover:border-primary-line disabled:cursor-not-allowed disabled:opacity-45 narrow:max-w-[150px]',
        )}
      >
        {properties.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </span>
  );
}
