import { render, screen, within } from '@testing-library/react';
import { RequestsTable, type ResidentRequest } from './requests-table';

const req = (over: Partial<ResidentRequest>): ResidentRequest => ({
  id: '1', source: 'case', reference: 'SRQ-1106', type: 'Noise', title: 'Noise complaint after quiet hours', status: 'With community manager',
  priority: 'P3', isOpen: true, unitCode: 'A-0702', createdAt: '2026-11-17T10:00:00.000Z', ...over,
});

describe('RequestsTable', () => {
  it('lists requests with the backend status, open ones highlighted', () => {
    render(<RequestsTable caption="Requests" requests={[req({}), req({ id: '2', source: 'work_order', reference: 'MNT-1', status: 'Closed', isOpen: false })]} />);
    const table = screen.getByRole('table', { name: 'Requests' });
    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(within(rows[1]!).getByText('With community manager').className).toContain('bg-pill-info');
    expect(within(rows[2]!).getByText('Closed').className).toContain('bg-sunk');
    expect(rows[1]).toHaveTextContent('17 Nov');
  });

  it('shows an empty row', () => {
    render(<RequestsTable caption="Requests" requests={[]} />);
    expect(screen.getByText('No requests.')).toBeInTheDocument();
  });
});
