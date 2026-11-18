import { render, screen, within } from '@testing-library/react';
import { DataTable, type DataTableColumn } from './data-table';

type Row = { id: string; title: string; tech: string };
const columns: DataTableColumn<Row>[] = [
  { key: 'id', header: 'Work order', cell: (r) => <b>{r.id}</b> },
  { key: 'title', header: 'Issue', cell: (r) => r.title },
  { key: 'tech', header: 'Technician', cell: (r) => r.tech },
];

describe('DataTable', () => {
  it('renders headers and rows', () => {
    render(
      <DataTable
        caption="Work orders"
        columns={columns}
        rows={[{ id: 'MNT-2379', title: 'Kitchen tap leaking under sink', tech: 'Joseph Mensah' }]}
        rowKey={(r) => r.id}
      />,
    );
    const table = screen.getByRole('table', { name: 'Work orders' });
    expect(within(table).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Work order', 'Issue', 'Technician']);
    expect(within(table).getByText('MNT-2379')).toBeInTheDocument();
  });

  it('shows the empty message across all columns', () => {
    render(<DataTable caption="Audit" columns={columns} rows={[]} rowKey={(r) => r.id} empty="No actions yet." />);
    const cell = screen.getByText('No actions yet.');
    expect(cell).toHaveAttribute('colspan', '3');
  });
});
