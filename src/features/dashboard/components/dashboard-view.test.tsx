import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { useLiveEvents } from '@/hooks/use-live-events';
import type { Approval } from '../hooks/use-pending-approvals';
import type { DashboardData } from '../types';
import { DashboardView } from './dashboard-view';
import { emergencyText } from './emergency-banners';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

type Handler = (...args: unknown[]) => void;
let anyHandler: Handler | null = null;
vi.mock('@/lib/socket', () => ({
  connectSocket: vi.fn(() => ({ on: vi.fn(), onAny: (h: Handler) => (anyHandler = h), removeAllListeners: vi.fn(), disconnect: vi.fn() })),
}));

const wo = (over: Partial<DashboardData['urgent'][number]>): DashboardData['urgent'][number] => ({
  id: 'w1', reference: 'WO-1043', title: 'Water leak under sink', unitCode: 'A-1204', location: null, priority: 'P1', status: 'En route',
  technicianName: 'Hassan Ali', dueAt: '2026-11-18T09:00:00.000Z', slaText: 'Due in 40 min', isOverdue: false, isRepeat: false, ...over,
});

let dashboard: DashboardData;
let approvals: Approval[];
const approval = (over: Partial<Approval>): Approval => ({
  id: 'a1', reference: 'AP-1', propertyId: 'p1', unitId: null, requesterId: null, targetId: null, kind: 'renovation', type: 'Renovation',
  title: 'Replace balcony floor tiles', requesterName: 'Daniel Okafor (Owner)', agent: 'support', source: 'Renovation Guidelines v2.0, §3',
  details: [], status: 'Pending', decidedBy: null, decidedAt: null, createdAt: '2026-11-18T07:00:00.000Z', ...over,
});

vi.mock('@/lib/api/client', () => ({
  api: {
    GET: vi.fn(async (path: string) => {
      if (path === '/v1/dashboard') return { data: dashboard };
      if (path === '/v1/approvals') return { data: approvals };
      if (path === '/v1/agent-centre/actions')
        return {
          data: [{ id: 'r1', kind: 'run', agent: 'policy', actor: 'Policy agent', action: 'Answered a resident request', outcome: 'Answered', status: 'Completed',
            sources: ['Community Handbook v3.2, §7.1'], steps: [], occurredAt: new Date(Date.now() - 5 * 60_000).toISOString() }],
        };
      return { error: { message: 'unexpected' } };
    }),
  },
}));

function Live() {
  useLiveEvents('http://socket.test');
  return null;
}

function renderView() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
  return render(
    <>
      <Live />
      <DashboardView />
    </>,
    { wrapper },
  );
}

beforeEach(() => {
  push.mockReset();
  dashboard = {
    counts: { openRequests: 7, urgent: 1, approvalsWaiting: 1, slaRisk: 2 },
    urgent: [wo({})],
    atRisk: [wo({}), wo({ id: 'w2', reference: 'WO-1050', title: 'Lift stuck on 12', priority: 'P2', slaText: 'Overdue by 20 min', isOverdue: true })],
    generatedAt: '2026-11-18T08:00:00.000Z',
  };
  approvals = [approval({}), approval({ id: 'a0', title: 'Already decided', status: 'Approved' })];
});

describe('DashboardView', () => {
  it('shows the backend counts, with Sample only on demo figures', async () => {
    renderView();
    const kpi = async (label: string) => (await screen.findByText(label, { exact: false })).parentElement!;
    expect(await kpi('Open requests')).toHaveTextContent('7');
    expect(await kpi('Urgent issues')).toHaveTextContent('1');
    expect(screen.getByText('Urgent issues').previousElementSibling).toHaveClass('text-danger');
    expect(await kpi('Approvals waiting for you')).toHaveTextContent('1');
    expect(await kpi('Work orders at SLA risk')).toHaveTextContent('2');
    for (const live of ['Open requests', 'Urgent issues', 'Approvals waiting for you', 'Work orders at SLA risk'])
      expect(within(await kpi(live)).queryByText('Sample')).toBeNull();
    expect(screen.getAllByText('Sample')).toHaveLength(2);
    expect(within(await kpi('Within SLA, last 30 days')).getByText('Sample')).toBeInTheDocument();
    expect(within(await kpi('Resident satisfaction')).getByText('Sample')).toBeInTheDocument();
  });

  it('renders the emergency banner, at-risk list and agent activity', async () => {
    renderView();
    expect(await screen.findByRole('alert')).toHaveTextContent('Emergency WO-1043: Water leak under sink, A-1204. Hassan Ali on the way, due in 40 min.');
    const risk = await screen.findByRole('list', { name: 'Work orders at risk' });
    expect(within(risk).getAllByRole('listitem')).toHaveLength(2);
    expect(within(risk).getByText('Overdue by 20 min')).toBeInTheDocument();
    const feed = await screen.findByRole('list', { name: 'Agent actions' });
    expect(feed).toHaveTextContent('Policy');
    expect(feed).toHaveTextContent('5 min ago');
    expect(feed).toHaveTextContent('Source: Community Handbook v3.2, §7.1');
  });

  it('lists only pending approvals and opens one for review', async () => {
    renderView();
    const list = await screen.findByRole('list', { name: 'Approvals waiting' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
    expect(list).toHaveTextContent('Renovation · Daniel Okafor (Owner) · from Community support agent');
    await userEvent.click(within(list).getByRole('button', { name: 'Review Replace balcony floor tiles' }));
    expect(push).toHaveBeenCalledWith('/approvals#a1');
  });

  it('shows a new approval without a reload when approval:requested arrives', async () => {
    renderView();
    await screen.findByRole('list', { name: 'Approvals waiting' });
    expect(screen.queryByText('Golden retriever above weight limit')).toBeNull();

    approvals = [approval({ id: 'a2', kind: 'pet', type: 'Pet policy exception', title: 'Golden retriever above weight limit', agent: 'policy' }), ...approvals];
    dashboard = { ...dashboard, counts: { ...dashboard.counts, approvalsWaiting: 2 } };
    act(() => anyHandler!('approval:requested', { approvalId: 'a2', kind: 'pet', title: 'Golden retriever above weight limit' }));

    expect(await screen.findByText('Golden retriever above weight limit')).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Approvals waiting' })).getAllByRole('listitem')).toHaveLength(2);
    expect((await screen.findByText('Approvals waiting for you')).parentElement).toHaveTextContent('2');
  });

  it('shows empty states when nothing is waiting or at risk', async () => {
    dashboard = { ...dashboard, counts: { openRequests: 0, urgent: 0, approvalsWaiting: 0, slaRisk: 0 }, urgent: [], atRisk: [] };
    approvals = [];
    renderView();
    expect(await screen.findByText('Nothing waiting.')).toBeInTheDocument();
    expect(await screen.findByText('No SLA risks.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
    expect((await screen.findByText('Urgent issues')).previousElementSibling).not.toHaveClass('text-danger');
  });
});

describe('emergencyText', () => {
  it('falls back to location and handles a missing technician', () => {
    expect(emergencyText(wo({ unitCode: null, location: 'Car park B2', technicianName: null, status: 'Open', slaText: null }))).toBe(
      'Emergency WO-1043: Water leak under sink, Car park B2. No technician yet, open.',
    );
  });
});
