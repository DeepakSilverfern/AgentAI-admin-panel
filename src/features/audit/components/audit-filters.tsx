import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { AGENT_IDS, agentShortName } from '@/lib/agent-names';
import type { AuditFilters as Filters } from '../hooks/use-audit-log';

export interface AuditFiltersProps {
  value: Filters;
  onChange: (value: Filters) => void;
}

const AGENT_OPTIONS = [{ value: 'none', label: 'People only' }, ...AGENT_IDS.map((id) => ({ value: id, label: agentShortName(id) }))];

/** Agent, user, Dubai date range and entity reference. Presentational: the view owns the state. */
export function AuditFilters({ value, onChange }: AuditFiltersProps) {
  const set = (key: keyof Filters) => (e: { target: { value: string } }) => onChange({ ...value, [key]: e.target.value || undefined });
  const any = Object.values(value).some(Boolean);
  return (
    <form role="search" aria-label="Filter the audit log" onSubmit={(e) => e.preventDefault()} className="mb-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,170px),1fr))] items-end gap-x-3">
      <FormField label="Agent">
        <Select value={value.agent ?? ''} onChange={set('agent')} options={AGENT_OPTIONS} placeholder="All" />
      </FormField>
      <FormField label="User">
        <Input type="search" value={value.user ?? ''} onChange={set('user')} placeholder="e.g. Karan" />
      </FormField>
      <FormField label="From">
        <Input type="date" value={value.from ?? ''} max={value.to} onChange={set('from')} />
      </FormField>
      <FormField label="To">
        <Input type="date" value={value.to ?? ''} min={value.from} onChange={set('to')} />
      </FormField>
      <FormField label="Entity">
        <Input type="search" value={value.entity ?? ''} onChange={set('entity')} placeholder="e.g. MNT-2379" aria-description="A reference, or the start of one such as APR-" />
      </FormField>
      <div className="mt-2">
        <Button onClick={() => onChange({})} disabled={!any}>
          Clear filters
        </Button>
      </div>
    </form>
  );
}
