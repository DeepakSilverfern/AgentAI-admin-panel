import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import type { Building, UnitDetail, UnitSummary } from '../hooks/use-properties';
import { PropertiesView } from './properties-view';
import { UnitDetailView } from './unit-detail-view';

vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a> }));

let buildings: Building[];
let units: UnitSummary[];
let detail: UnitDetail | null;
const GET = vi.fn(async (path: string, init?: { params?: { query?: { buildingId?: string; q?: string } } }) => {
  if (path === '/v1/properties/buildings') return { data: buildings, response: { status: 200 } };
  if (path === '/v1/properties/units') {
    const { buildingId, q } = init?.params?.query ?? {};
    return { data: units.filter((u) => (!buildingId || u.buildingId === buildingId) && (!q || u.code.toLowerCase().includes(q.toLowerCase()))), response: { status: 200 } };
  }
  if (path === '/v1/properties/units/{id}') return detail ? { data: detail, response: { status: 200 } } : { error: { error: { code: 'NOT_FOUND' } }, response: { status: 404 } };
  return { error: {}, response: { status: 500 } };
});
vi.mock('@/lib/api/client', () => ({ api: { GET: (...args: Parameters<typeof GET>) => GET(...args) } }));

const unit = (over: Partial<UnitSummary>): UnitSummary => ({
  id: 'u1', code: 'A-1204', floor: '12', buildingId: 'ba', buildingCode: 'A', buildingName: 'Tower A', occupancy: 'Moving in', openRequests: 0,
  occupants: [{ residentId: 'r1', name: 'Aisha Rahman', kind: 'tenant', status: 'Upcoming', leaseReference: 'LS-88213', startsAt: '2026-12-01T00:00:00.000Z', endsAt: null }], ...over,
});

function renderWith(ui: ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return { qc, ...render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>) };
}

beforeEach(() => {
  GET.mockClear();
  buildings = [{ id: 'ba', code: 'A', name: 'Tower A', unitCount: 2, occupiedCount: 1 }, { id: 'bb', code: 'B', name: 'Tower B', unitCount: 1, occupiedCount: 1 }];
  units = [
    unit({}),
    unit({ id: 'u2', code: 'A-0702', occupancy: 'Vacant', occupants: [], openRequests: 2 }),
    unit({ id: 'u3', code: 'B-0602', buildingId: 'bb', buildingName: 'Tower B', occupancy: 'Occupied', occupants: [{ residentId: 'r2', name: 'Chen Wei', kind: 'resident', status: 'Current', leaseReference: null, startsAt: null, endsAt: null }] }),
  ];
  detail = null;
});

describe('PropertiesView', () => {
  it('shows building occupancy and a units table with occupancy', async () => {
    renderWith(<PropertiesView />);
    expect((await screen.findByText('Tower A: units occupied')).parentElement).toHaveTextContent('1 / 2');
    const table = await screen.findByRole('table', { name: 'Units' });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Moving in');
    expect(rows[0]).toHaveTextContent('Aisha Rahman (tenant)');
    expect(within(rows[0]!).getByRole('link', { name: 'Open unit A-1204' })).toHaveAttribute('href', '/properties/units/u1');
    expect(rows[1]).toHaveTextContent('Vacant');
    expect(rows[2]).toHaveTextContent('Chen Wei (household member)');
  });

  it('filters by building and by search through the backend', async () => {
    renderWith(<PropertiesView />);
    await screen.findByRole('table', { name: 'Units' });
    await userEvent.click(screen.getByRole('button', { name: 'Tower B' }));
    await waitFor(() => expect(within(screen.getByRole('table', { name: 'Units' })).getAllByRole('row')).toHaveLength(2));
    expect(GET).toHaveBeenLastCalledWith('/v1/properties/units', { params: { query: { buildingId: 'bb', q: undefined } } });
    await userEvent.click(screen.getByRole('button', { name: 'All buildings' }));
    await userEvent.type(screen.getByLabelText('Search units'), 'zz');
    expect(await screen.findByText('No units match.')).toBeInTheDocument();
  });

  it('loads the new property’s rows when the cache is reset after a property switch', async () => {
    const { qc } = renderWith(<PropertiesView />);
    await screen.findByRole('link', { name: 'Open unit A-1204' });
    buildings = [{ id: 'bp', code: 'P', name: 'Palm Tower', unitCount: 1, occupiedCount: 0 }];
    units = [unit({ id: 'p1', code: 'P-0101', buildingId: 'bp', buildingName: 'Palm Tower', occupancy: 'Vacant', occupants: [] })];
    await qc.resetQueries();
    expect(await screen.findByRole('link', { name: 'Open unit P-0101' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Open unit A-1204' })).toBeNull();
    expect(screen.getByText('Palm Tower: units occupied')).toBeInTheDocument();
  });
});

describe('UnitDetailView', () => {
  it('shows occupants, move-ins and requests', async () => {
    detail = {
      ...unit({ id: 'u3', code: 'B-0602', buildingName: 'Tower B', floor: '06', occupancy: 'Occupied', openRequests: 1 }),
      requests: [{ id: 'c1', source: 'case', reference: 'SRQ-1', type: 'Noise', title: 'Noise after hours', status: 'Open', priority: 'P3', isOpen: true, unitCode: 'B-0602', createdAt: '2026-11-17T10:00:00.000Z' }],
      moveIns: [{ id: 'm1', reference: 'MOV-301', residentName: 'Chen Wei', slotLabel: 'Sat, 08:00–11:00', status: 'Confirmed', scheduledAt: null, tasks: [] }],
    };
    renderWith(<UnitDetailView id="u3" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Unit B-0602' })).toBeInTheDocument();
    expect(screen.getByText('Tower B · floor 06')).toBeInTheDocument();
    const occupants = screen.getByRole('list', { name: 'Occupants' });
    expect(within(occupants).getByRole('link', { name: 'Aisha Rahman' })).toHaveAttribute('href', '/residents/r1');
    expect(occupants).toHaveTextContent('Tenant · Lease LS-88213 · From 1 Dec 2026');
    expect(screen.getByRole('heading', { name: 'Move-in MOV-301' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Requests (1 open)' })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Requests for B-0602' })).toHaveTextContent('Noise after hours');
  });

  it('says when the unit is not at the selected property', async () => {
    renderWith(<UnitDetailView id="elsewhere" />);
    expect(await screen.findByText('This unit isn’t at the selected property.')).toBeInTheDocument();
  });
});
