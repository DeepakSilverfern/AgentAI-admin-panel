import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import type { AuditEntry } from '../hooks/use-audit-log';
import { AuditView, exportMessage } from './audit-view';

const entry = (n: number, over: Partial<AuditEntry> = {}): AuditEntry => ({
  id: `e${n}`, occurredAt: new Date(Date.UTC(2026, 10, 18, 4, 58) - n * 60_000).toISOString(), agent: 'workorder', actorName: 'System',
  action: `Action ${n}`, source: 'Maintenance SLA: P3 within 24 h', outcome: 'Awaiting reassignment', ...over,
});

const GET = vi.fn();
vi.mock('@/lib/api/client', () => ({ api: { GET: (...args: unknown[]) => GET(...args) } }));

function renderView() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
  return render(<AuditView />, { wrapper });
}

beforeEach(() => {
  GET.mockReset();
  GET.mockImplementation(async (path: string, opts: { params: { query: Record<string, unknown> } }) => {
    const q = opts.params.query;
    if (path === '/v1/audit/export')
      return { data: new Blob(['csv']), response: new Response(null, { headers: { 'content-disposition': 'attachment; filename="audit-log-2026-11-18.csv"', 'x-row-count': '2', 'x-truncated': 'false' } }) };
    if (q.entity === 'MNT-2379') return { data: { items: [entry(1, { action: 'Flagged MNT-2379 as overdue and alerted supervisor' })], nextCursor: null }, response: new Response() };
    if (q.cursor === 'c1') return { data: { items: [entry(3, { agent: null, actorName: 'Karan Mehta', source: null })], nextCursor: null }, response: new Response() };
    return { data: { items: [entry(1), entry(2)], nextCursor: 'c1' }, response: new Response() };
  });
});

describe('AuditView', () => {
  it('shows who, when (Dubai), agent, action, source and outcome, and loads older pages by cursor', async () => {
    renderView();
    const table = await screen.findByRole('table', { name: 'Audit log' });
    const first = within(table).getAllByRole('row')[1]!;
    expect(first).toHaveTextContent('18 Nov, 08:57');
    expect(first).toHaveTextContent('Work orderSystemAction 1Maintenance SLA: P3 within 24 hAwaiting reassignment');
    expect(GET).toHaveBeenCalledWith('/v1/audit', { params: { query: { limit: 50, cursor: undefined } } });

    await userEvent.click(screen.getByRole('button', { name: 'Load older' }));
    await waitFor(() => expect(within(table).getAllByRole('row')).toHaveLength(4));
    expect(GET).toHaveBeenLastCalledWith('/v1/audit', { params: { query: { limit: 50, cursor: 'c1' } } });
    expect(within(table).getAllByRole('row')[3]).toHaveTextContent('—Karan MehtaAction 3—');
    expect(screen.queryByRole('button', { name: 'Load older' })).toBeNull();
    expect(screen.getByText('That’s everything.')).toBeInTheDocument();
  });

  it('filters by agent, user, dates and entity, and clears them', async () => {
    renderView();
    await screen.findByRole('table', { name: 'Audit log' });
    await userEvent.selectOptions(screen.getByLabelText('Agent'), 'workorder');
    await userEvent.type(screen.getByLabelText('User'), 'Karan');
    await userEvent.type(screen.getByLabelText('From'), '2026-11-17');
    await userEvent.type(screen.getByLabelText('To'), '2026-11-18');
    await userEvent.type(screen.getByLabelText('Entity'), 'MNT-2379');
    await waitFor(() =>
      expect(GET).toHaveBeenLastCalledWith('/v1/audit', { params: { query: { agent: 'workorder', user: 'Karan', from: '2026-11-17', to: '2026-11-18', entity: 'MNT-2379', limit: 50, cursor: undefined } } }),
    );
    expect(await screen.findByText('Flagged MNT-2379 as overdue and alerted supervisor')).toBeInTheDocument();
    expect(screen.getByText('That’s everything for these filters.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByLabelText('User')).toHaveValue('');
    await waitFor(() => expect(GET).toHaveBeenLastCalledWith('/v1/audit', { params: { query: { limit: 50, cursor: undefined } } }));
  });

  it('exports a CSV with the current filters', async () => {
    const createObjectURL = vi.fn(() => 'blob:x');
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    renderView();
    await screen.findByRole('table', { name: 'Audit log' });
    await userEvent.selectOptions(screen.getByLabelText('Agent'), 'none');
    await userEvent.click(screen.getByRole('button', { name: 'Export CSV' }));
    await waitFor(() => expect(GET).toHaveBeenCalledWith('/v1/audit/export', { params: { query: { agent: 'none' } }, parseAs: 'blob' }));
    expect(click).toHaveBeenCalled();
    expect(await screen.findByText('Downloaded 2 rows.')).toBeInTheDocument();
  });
});

describe('exportMessage', () => {
  it('says when the export was capped', () => {
    expect(exportMessage(10000, true)).toBe('Downloaded the newest 10,000 rows. Narrow the filters for the rest.');
    expect(exportMessage(1, false)).toBe('Downloaded 1 row.');
  });
});
