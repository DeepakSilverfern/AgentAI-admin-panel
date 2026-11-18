import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import type { ResidentProfile, ResidentSummary } from '../hooks/use-residents';
import { ResidentProfileView } from './resident-profile-view';
import { ResidentsView } from './residents-view';

vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a> }));

let residents: ResidentSummary[];
let profile: ResidentProfile | null;
const GET = vi.fn(async (path: string, init?: { params?: { query?: { q?: string } } }) => {
  if (path === '/v1/residents') {
    const q = init?.params?.query?.q?.toLowerCase();
    return { data: residents.filter((r) => !q || r.name.toLowerCase().includes(q)), response: { status: 200 } };
  }
  if (path === '/v1/residents/{id}') return profile ? { data: profile, response: { status: 200 } } : { error: {}, response: { status: 404 } };
  return { error: {}, response: { status: 500 } };
});
vi.mock('@/lib/api/client', () => ({ api: { GET: (...args: Parameters<typeof GET>) => GET(...args) } }));

const aisha: ResidentSummary = {
  id: 'r1', name: 'Aisha Rahman', email: 'aisha@marinacrest.test', isActive: true, roles: ['resident_tenant'], openRequests: 1,
  occupancies: [{ unitId: 'u1', unitCode: 'A-1204', buildingName: 'Tower A', kind: 'tenant', status: 'Upcoming', leaseReference: 'LS-88213', startsAt: '2026-12-01T00:00:00.000Z', endsAt: '2027-11-30T19:59:59.000Z' }],
};

function renderWith(ui: ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return { qc, ...render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>) };
}

beforeEach(() => {
  residents = [aisha, { ...aisha, id: 'r2', name: 'Daniel Okafor', email: 'daniel@marinacrest.test', roles: ['resident_owner'], openRequests: 0,
    occupancies: [{ ...aisha.occupancies[0]!, unitId: 'u2', unitCode: 'B-1101', kind: 'owner', status: 'Current', leaseReference: null, startsAt: null, endsAt: null }] }];
  profile = null;
});

describe('ResidentsView', () => {
  it('lists residents with unit, occupancy and access', async () => {
    renderWith(<ResidentsView />);
    const rows = within(await screen.findByRole('table', { name: 'Residents' })).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(2);
    expect(within(rows[0]!).getByRole('link', { name: 'Aisha Rahman' })).toHaveAttribute('href', '/residents/r1');
    expect(rows[0]).toHaveTextContent('A-1204 (tenant)');
    expect(rows[0]).toHaveTextContent('Upcoming');
    expect(rows[1]).toHaveTextContent('Owner');
  });

  it('searches through the backend', async () => {
    renderWith(<ResidentsView />);
    await screen.findByRole('table', { name: 'Residents' });
    await userEvent.type(screen.getByLabelText('Search residents'), 'dan');
    await waitFor(() => expect(within(screen.getByRole('table', { name: 'Residents' })).getAllByRole('row')).toHaveLength(2));
    expect(GET).toHaveBeenLastCalledWith('/v1/residents', { params: { query: { q: 'dan' } } });
  });

  it('reloads for the new property after a switch resets the cache', async () => {
    const { qc } = renderWith(<ResidentsView />);
    await screen.findByRole('link', { name: 'Aisha Rahman' });
    residents = [{ ...aisha, id: 'p1', name: 'Fatima Noor' }];
    await qc.resetQueries();
    expect(await screen.findByRole('link', { name: 'Fatima Noor' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Aisha Rahman' })).toBeNull();
  });
});

describe('ResidentProfileView', () => {
  it('shows occupancy, documents, onboarding checklist, household and requests', async () => {
    profile = {
      ...aisha,
      documents: [{ id: 'f1', name: 'Tenancy contract.pdf', kind: 'tenancy-contract', contentType: 'application/pdf', byteLength: 2048, createdAt: '2026-11-17T09:00:00.000Z' }],
      onboarding: { caseId: 'c1', reference: 'ONB-1', status: 'ID verification pending', ready: false,
        items: [{ key: 'tenancyContract', label: 'Tenancy contract uploaded', status: 'done' }, { key: 'idVerification', label: 'ID verified by property team', status: 'wait' }, { key: 'petRegistration', label: 'Pet registration', status: 'na' }] },
      moveIns: [],
      household: [{ residentId: 'r9', name: 'Omar Rahman', unitCode: 'A-1204', kind: 'resident', status: 'Current' }],
      requests: [{ id: 'c1', source: 'case', reference: 'ONB-1', type: 'Onboarding', title: 'Move-in onboarding for A-1204', status: 'ID verification pending', priority: 'P3', isOpen: true, unitCode: 'A-1204', createdAt: '2026-11-16T09:00:00.000Z' }],
    };
    renderWith(<ResidentProfileView id="r1" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Aisha Rahman' })).toBeInTheDocument();
    expect(screen.getByText('aisha@marinacrest.test · Tenant')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Occupancy' })).toHaveTextContent('Tenant · Lease LS-88213 · 1 Dec 2026 to 30 Nov 2027');
    expect(within(screen.getByRole('list', { name: 'Occupancy' })).getByRole('link', { name: 'A-1204, Tower A' })).toHaveAttribute('href', '/properties/units/u1');
    const doc = screen.getByRole('link', { name: 'Tenancy contract.pdf' });
    expect(doc).toHaveAttribute('href', '/api/v1/files/f1');
    expect(doc).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('list', { name: 'Documents' })).toHaveTextContent('Tenancy contract · 2 KB · 17 Nov 2026');
    const checklist = within(screen.getByRole('list', { name: 'Onboarding checklist ONB-1' })).getAllByRole('listitem');
    expect(checklist.map((li) => li.textContent)).toEqual(['Tenancy contract uploadedDone', 'ID verified by property teamWaiting', 'Pet registrationNot needed']);
    const checklistCard = screen.getByRole('heading', { name: 'Onboarding checklist' }).closest('section')!;
    expect(within(checklistCard).getByText('ID verification pending')).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Household' })).getByRole('link', { name: 'Omar Rahman' })).toHaveAttribute('href', '/residents/r9');
    expect(screen.getByRole('table', { name: 'Requests for Aisha Rahman' })).toHaveTextContent('Move-in onboarding for A-1204');
  });

  it('shows empty states and not-found', async () => {
    profile = { ...aisha, occupancies: [], documents: [], onboarding: null, moveIns: [], household: [], requests: [] };
    const { unmount } = renderWith(<ResidentProfileView id="r1" />);
    expect(await screen.findByText('No documents uploaded.')).toBeInTheDocument();
    expect(screen.getByText('No onboarding case.')).toBeInTheDocument();
    expect(screen.getByText('Not linked to a unit.')).toBeInTheDocument();
    expect(screen.getByText('No requests.')).toBeInTheDocument();
    unmount();
    profile = null;
    renderWith(<ResidentProfileView id="elsewhere" />);
    expect(await screen.findByText('This person isn’t a resident of the selected property.')).toBeInTheDocument();
  });
});
