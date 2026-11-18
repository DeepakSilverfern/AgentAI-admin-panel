import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import type { RiskReview, Technician, WorkOrder } from '../hooks/use-maintenance';
import { MaintenanceView } from './maintenance-view';
import { slaLabel } from './work-orders-table';

const ok = (data: unknown) => ({ data, response: new Response(null, { status: 200 }) });
const wo = (over: Partial<WorkOrder>): WorkOrder => ({
  id: 'w1', reference: 'MNT-2379', propertyId: 'p1', unitId: 'u1', unitCode: 'B-0807', location: null, caseId: null, title: 'Kitchen tap leaking under sink',
  category: 'Plumbing', priority: 'P3', staffId: 's2', status: 'Assigned', dueAt: '2026-11-18T06:00:00.000Z', slaText: 'Overdue by 2 h', visitWindow: null,
  isRepeat: false, notes: null, createdAt: '2026-11-17T08:00:00.000Z', updatedAt: '2026-11-17T08:00:00.000Z', technicianName: 'Joseph Mensah',
  slaState: 'overdue', isOverdue: true, suggestedReassignment: null, ...over,
});
const tech = (over: Partial<Technician>): Technician => ({
  staffId: 's1', name: 'Ravi Kumar', code: 't1', skills: ['HVAC', 'General'], building: 'Tower A', shift: '07:00–16:00', openJobs: 3, isOverloaded: false, ...over,
});
const review: RiskReview = {
  agent: 'workorder', summary: '1 work order needs attention, and a technician is overloaded.', basedOn: 'Open work orders, SLA deadlines, technician workload and repeat visits',
  reviewedAt: '2026-11-18T08:00:00.000Z',
  items: [
    { kind: 'overdue', workOrder: { id: 'w1', reference: 'MNT-2379', title: 'Kitchen tap leaking under sink', unitCode: 'B-0807', location: null, priority: 'P3', status: 'Assigned', technicianName: 'Joseph Mensah', dueAt: null, slaText: 'Overdue by 2 h', isOverdue: true, isRepeat: false }, technician: null, recommendation: 'Overdue. Reassign to someone with capacity or call the resident to rebook.' },
    { kind: 'overloaded', workOrder: null, technician: { staffId: 's3', name: 'Hassan Ali', openJobs: 4 }, recommendation: 'Overloaded. Move one low-priority job to Ravi Kumar.' },
  ],
};

let workOrders: WorkOrder[];
const POST = vi.fn();
vi.mock('@/lib/api/client', () => ({
  api: {
    GET: vi.fn(async (path: string) => (path === '/v1/work-orders' ? ok(workOrders) : ok([tech({}), tech({ staffId: 's3', name: 'Hassan Ali', code: 't3', skills: ['Electrical', 'HVAC'], building: 'Tower B', shift: '10:00–19:00', openJobs: 4, isOverloaded: true })]))),
    POST: (...args: unknown[]) => POST(...args),
  },
}));

function renderView() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
  return render(<MaintenanceView />, { wrapper });
}

beforeEach(() => {
  POST.mockReset();
  workOrders = [
    wo({ id: 'w0', reference: 'MNT-2442', unitCode: 'A-1204', title: 'Split AC not cooling', technicianName: 'Ravi Kumar', priority: 'P2', status: 'Closed', slaState: 'met', slaText: null, isOverdue: false }),
    wo({}),
  ];
});

describe('MaintenanceView', () => {
  it('lists work orders with SLA text, Met when done and overdue in danger colour', async () => {
    renderView();
    const table = await screen.findByRole('table', { name: 'Work orders' });
    const rows = within(table).getAllByRole('row');
    expect(rows[1]).toHaveTextContent('MNT-2442Split AC not coolingA-1204Ravi KumarP2ClosedMet');
    expect(rows[2]).toHaveTextContent('MNT-2379Kitchen tap leaking under sinkB-0807Joseph MensahP3AssignedOverdue by 2 h');
    expect(within(rows[2]!).getByText('Overdue by 2 h').className).toContain('text-danger');
  });

  it('runs the risk review on request and lists the overdue MNT-2379', async () => {
    POST.mockResolvedValue(ok(review));
    renderView();
    expect(screen.queryByLabelText('Tasks at risk today')).toBeNull();
    await userEvent.click(await screen.findByRole('button', { name: 'Which tasks are at risk today?' }));
    expect(POST).toHaveBeenCalledWith('/v1/maintenance/risk-review');
    const list = await screen.findByRole('list', { name: 'Tasks at risk' });
    const items = within(list).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('MNT-2379 Kitchen tap leaking under sink (B-0807)Overdue. Reassign to someone with capacity or call the resident to rebook.');
    expect(items[1]).toHaveTextContent('Hassan Ali Carrying 4 open jobsOverloaded. Move one low-priority job to Ravi Kumar.');
    expect(within(list).getAllByRole('img', { name: 'At risk' })).toHaveLength(2);
    expect(screen.getByText('Based on open work orders, SLA deadlines, technician workload and repeat visits.')).toBeInTheDocument();
  });

  it('shows a missed-visit banner and reassigns to the suggested technician', async () => {
    workOrders = [wo({ id: 'w9', reference: 'MNT-2442', unitCode: 'A-1204', technicianName: 'Ravi Kumar', status: 'Missed', suggestedReassignment: { staffId: 's3', name: 'Hassan Ali', visitWindow: 'today, 5–7 PM' } })];
    POST.mockResolvedValue(ok(workOrders[0]));
    renderView();
    const banner = await screen.findByText(/Missed visit MNT-2442/);
    expect(banner).toHaveTextContent('Missed visit MNT-2442: Ravi Kumar didn’t arrive for A-1204. Resident has been told and offered options.');
    await userEvent.click(screen.getByRole('button', { name: 'Reassign to Hassan Ali' }));
    expect(POST).toHaveBeenCalledWith('/v1/work-orders/{id}/reassign', { params: { path: { id: 'w9' } }, body: { staffId: 's3', visitWindow: 'today, 5–7 PM' } });
    expect(await screen.findByText('Reassigned MNT-2442 to Hassan Ali, today, 5–7 PM. The resident has been told.')).toBeInTheDocument();
  });

  it('hides the Reassign button without a suggestion', async () => {
    workOrders = [wo({ status: 'Missed' })];
    renderView();
    await screen.findByText(/Missed visit MNT-2379/);
    expect(screen.queryByRole('button', { name: /Reassign/ })).toBeNull();
  });

  it('shows technicians with skills, building, shift and open jobs', async () => {
    renderView();
    const hassan = (await screen.findByRole('heading', { name: 'Hassan Ali' })).closest('section')!;
    expect(hassan).toHaveTextContent('Electrical, HVAC · Tower B · 10:00–19:00');
    expect(within(hassan).getByText('4 open').className).toContain('bg-pill-danger');
    expect(within(screen.getByRole('heading', { name: 'Ravi Kumar' }).closest('section')!).getByText('3 open').className).toContain('bg-pill-success');
  });
});

describe('slaLabel', () => {
  it('falls back to a dash without SLA text', () => {
    expect(slaLabel(wo({ slaState: null, slaText: null }))).toBe('—');
  });
});
