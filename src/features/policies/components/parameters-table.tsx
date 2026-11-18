'use client';

import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { newParameterRow, type ParameterRow } from '../form-values';

export interface ParametersTableProps {
  rows: ParameterRow[];
  onChange: (rows: ParameterRow[]) => void;
}

/** "Parameters agents use in decisions": label, {key}, value and unit per row; rules insert the value by key. */
export function ParametersTable({ rows, onChange }: ParametersTableProps) {
  const update = (id: string, patch: Partial<ParameterRow>) => onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const n = (r: ParameterRow) => rows.indexOf(r) + 1;

  const columns: DataTableColumn<ParameterRow>[] = [
    {
      key: 'label',
      header: 'What it controls',
      cell: (r) => <Input aria-label={`Parameter ${n(r)} label`} value={r.label} onChange={(e) => update(r.id, { label: e.target.value })} />,
      className: 'min-w-[200px]',
    },
    {
      key: 'key',
      header: 'Key',
      cell: (r) => (
        <Input
          aria-label={`Parameter ${n(r)} key`}
          value={r.key}
          spellCheck={false}
          className="font-mono"
          onChange={(e) => update(r.id, { key: e.target.value.replace(/[^A-Za-z0-9]/g, '') })}
        />
      ),
      className: 'min-w-[150px]',
    },
    {
      key: 'value',
      header: 'Value',
      cell: (r) => <Input aria-label={`Parameter ${n(r)} value`} type="number" inputMode="decimal" value={r.value} onChange={(e) => update(r.id, { value: e.target.value })} />,
      className: 'w-[110px]',
    },
    {
      key: 'unit',
      header: 'Unit',
      cell: (r) => <Input aria-label={`Parameter ${n(r)} unit`} value={r.unit} onChange={(e) => update(r.id, { unit: e.target.value })} />,
      className: 'w-[110px]',
    },
    {
      key: 'remove',
      header: <span className="sr-only">Remove</span>,
      cell: (r) => (
        <Button size="sm" aria-label={`Remove parameter ${n(r)}`} onClick={() => onChange(rows.filter((x) => x.id !== r.id))}>
          Remove
        </Button>
      ),
    },
  ];

  return (
    <>
      <DataTable caption="Parameters agents use in decisions" columns={columns} rows={rows} rowKey={(r) => r.id} empty="No numeric limits in this policy." />
      <Button size="sm" className="mt-2" onClick={() => onChange([...rows, newParameterRow()])}>
        Add parameter
      </Button>
    </>
  );
}
