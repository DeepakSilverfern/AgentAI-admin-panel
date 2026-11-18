import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import type { AgentAction } from '@/hooks/use-agent-actions';
import type { AgentException, AgentStatus } from '../hooks/use-agent-centre';
import { agentRates, agentStats } from './agent-card';
import { traceSteps } from './actions-panel';
import { AgentsView } from './agents-view';

const now = Date.now();
const agent = (over: Partial<AgentStatus>): AgentStatus => ({
  id: 'visitor', name: 'Visitor & Access Management', short: 'Visitor & access', active: true, actionsToday: 2, handled30Days: 948,
  sampleBaseline: 940, successRate: 0.9, handoffRate: 0.05, ...over,
});
const action = (over: Partial<AgentAction>): AgentAction => ({
  id: 'r1', kind: 'run', agent: 'policy', actor: 'Aisha Rahman (Resident, A-1204)', action: 'Applied pet weight rule (30 kg vs 25 kg limit)',
  outcome: 'Exception needed', status: 'completed', sources: ['Community Handbook v3.2, §7.1'],
  steps: [
    { stage: 'understand', detail: 'Pet registration for a 30 kg dog' },
    { stage: 'check', detail: 'Dogs up to 25 kg', source: 'Community Handbook v3.2, §7.1' },
  ],
  occurredAt: new Date(now - 5_000).toISOString(), ...over,
});

let agents: AgentStatus[];
let exceptions: AgentException[];
const GET = vi.fn();
const PATCH = vi.fn();
vi.mock('@/lib/api/client', () => ({
  api: { GET: (...a: unknown[]) => GET(...a), PATCH: (...a: unknown[]) => PATCH(...a) },
}));
const ok = (data: unknown) => ({ data, response: new Response(null, { status: 200 }) });

function renderView(canPause = true) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
  return render(<AgentsView canPause={canPause} />, { wrapper });
}

beforeEach(() => {
  window.location.hash = '';
  agents = [agent({}), agent({ id: 'policy', name: 'Community Knowledge & Policy', short: 'Policy', sampleBaseline: 0, successRate: null, handoffRate: null })];
  exceptions = [];
  PATCH.mockReset();
  GET.mockReset();
  GET.mockImplementation(async (path: string, init?: { params?: { query?: { agent?: string } } }) => {
    if (path === '/v1/agent-centre') return ok({ agents, exceptions });
    const only = init?.params?.query?.agent;
    const all = [action({}), action({ id: 'r2', agent: 'visitor', action: 'Registered guests VIS-2449 for A-1204', steps: [] })];
    return ok(only ? all.filter((a) => a.agent === only) : all);
  });
});

describe('agent card helpers', () => {
  it('formats stats and rates', () => {
    expect(agentStats(agent({ handled30Days: 1220 }))).toBe('2 actions today · 1,220 handled in 30 days');
    expect(agentRates(agent({}))).toBe('90% completed · 5% handed to people');
    expect(agentRates(agent({ successRate: null, handoffRate: null }))).toBeNull();
  });

  it('keeps each step’s source with its text', () => {
    expect(traceSteps(action({}))).toEqual([
      { stage: 'understand', text: 'Pet registration for a 30 kg dog' },
      { stage: 'check', text: 'Dogs up to 25 kg (Community Handbook v3.2, §7.1)' },
    ]);
  });
});

describe('AgentsView', () => {
  it('shows each agent with status, stats and the Sample label', async () => {
    renderView();
    const card = await screen.findByRole('article', { name: 'Visitor & Access Management' });
    expect(within(card).getByText('Active')).toBeInTheDocument();
    expect(card).toHaveTextContent('2 actions today · 948 handled in 30 days');
    expect(within(card).getByText('Sample')).toBeInTheDocument();
    const policy = screen.getByRole('article', { name: 'Community Knowledge & Policy' });
    expect(within(policy).queryByText('Sample')).toBeNull();
  });

  it('pauses an agent and shows it paused', async () => {
    PATCH.mockImplementation(async () => {
      agents = agents.map((a) => (a.id === 'visitor' ? { ...a, active: false } : a));
      return ok({ id: 'visitor', name: 'Visitor & Access Management', short: 'Visitor & access', active: false });
    });
    renderView();
    const card = await screen.findByRole('article', { name: 'Visitor & Access Management' });
    await userEvent.click(within(card).getByRole('button', { name: 'Pause agent' }));
    expect(PATCH).toHaveBeenCalledWith('/v1/agents/{id}', { params: { path: { id: 'visitor' } }, body: { active: false } });
    await waitFor(() => expect(within(card).getByText('Paused')).toBeInTheDocument());
    expect(within(card).getByRole('button', { name: 'Resume agent' })).toBeInTheDocument();
    expect(await screen.findByRole('status')).toHaveTextContent('Its requests go to the concierge desk');
  });

  it('hides Pause for roles that can’t configure agents', async () => {
    renderView(false);
    const card = await screen.findByRole('article', { name: 'Visitor & Access Management' });
    expect(within(card).queryByRole('button', { name: 'Pause agent' })).toBeNull();
  });

  it('lists actions with source and outcome, filters by agent, and shows reasoning', async () => {
    renderView();
    const feed = await screen.findByRole('list', { name: 'Agent actions' });
    await within(feed).findByText('Applied pet weight rule (30 kg vs 25 kg limit)');
    expect(feed).toHaveTextContent('Source: Community Handbook v3.2, §7.1 · Outcome: Exception needed');
    expect(within(feed).getAllByText('Show reasoning')).toHaveLength(1);
    await userEvent.click(within(feed).getByText('Show reasoning'));
    expect(within(feed).getByText('Check:')).toBeVisible();

    const card = screen.getByRole('article', { name: 'Visitor & Access Management' });
    await userEvent.click(within(card).getByRole('button', { name: 'View actions' }));
    expect(await screen.findByRole('heading', { name: 'Actions: Visitor & access' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Applied pet weight rule (30 kg vs 25 kg limit)')).toBeNull());
    await userEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(await screen.findByText('Applied pet weight rule (30 kg vs 25 kg limit)')).toBeInTheDocument();
  });

  it('shows exceptions and handoffs, or the empty hint', async () => {
    renderView();
    expect(await screen.findByText(/No exceptions. Try pausing an agent/)).toBeInTheDocument();
  });

  it('lists exceptions with their status', async () => {
    exceptions = [
      { id: 'e1', kind: 'access_exception', reference: 'EXC-1001', text: 'Unregistered visitor: Karim Haddad for A-1204', status: 'Waiting for resident', createdAt: new Date(now - 60_000).toISOString() },
      { id: 'e2', kind: 'handoff', reference: 'HND-2001', text: 'Handed to a person: question the policies don’t cover', status: 'Answered', createdAt: new Date(now - 60_000).toISOString() },
    ];
    renderView();
    const list = await screen.findByRole('list', { name: 'Exceptions and handoffs' });
    expect(list).toHaveTextContent('Unregistered visitor: Karim Haddad for A-1204');
    expect(list).toHaveTextContent('EXC-1001 · 1 min ago');
    expect(within(list).getByText('Answered').className).toContain('pill-success');
    expect(within(list).getByText('Waiting for resident').className).toContain('pill-danger');
  });

  it('highlights the agent named in the URL hash', async () => {
    window.location.hash = '#visitor';
    renderView();
    const card = await screen.findByRole('article', { name: 'Visitor & Access Management' });
    expect(card.className).toContain('border-agent');
  });
});
