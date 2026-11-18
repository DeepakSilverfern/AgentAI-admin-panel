import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import type { Approval } from '../hooks/use-approvals';
import { decidedText } from './approval-card';
import { ApprovalsView } from './approvals-view';

const now = Date.now();
const approval = (over: Partial<Approval>): Approval => ({
  id: 'a1', reference: 'APR-2423', propertyId: 'p1', unitId: 'u1', requesterId: 'r1', targetId: 't1', kind: 'pet', type: 'Pet policy exception',
  title: 'Golden retriever above weight limit', requesterName: 'Aisha Rahman (Tenant)', agent: 'policy', source: 'Community Handbook v3.2, §7.1',
  details: [['Pet', 'Golden retriever, about 30 kg'], ['Rule', 'Dogs up to 25 kg without exception']], status: 'Pending', decidedBy: null, decidedAt: null,
  createdAt: new Date(now - 10_000).toISOString(), unitCode: 'A-1204', decidedByName: null, ...over,
});

let approvals: Approval[];
const POST = vi.fn();
vi.mock('@/lib/api/client', () => ({
  api: {
    GET: vi.fn(async () => ({ data: approvals, response: new Response(null, { status: 200 }) })),
    POST: (...args: unknown[]) => POST(...args),
  },
}));

function renderView() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
  return render(<ApprovalsView />, { wrapper });
}

beforeEach(() => {
  POST.mockReset();
  window.location.hash = '';
  approvals = [
    approval({}),
    approval({ id: 'a0', reference: 'APR-1180', kind: 'renovation', type: 'Renovation', title: 'Replace balcony floor tiles', requesterName: 'Daniel Okafor (Owner)', unitCode: 'B-1101', agent: 'support', source: 'Renovation Guidelines v2.0, §3', details: [], status: 'Approved', decidedByName: 'Property Admin', decidedAt: new Date(now - 5 * 60_000).toISOString() }),
  ];
});

describe('ApprovalsView', () => {
  it('shows each approval with its details, who prepared it and the source', async () => {
    renderView();
    const card = await screen.findByRole('article', { name: 'Golden retriever above weight limit' });
    expect(card).toHaveTextContent('APR-2423 · Pet policy exception · A-1204 · Aisha Rahman (Tenant) · just now');
    expect(within(card).getByLabelText('Details for APR-2423')).toHaveTextContent('PetGolden retriever, about 30 kg');
    expect(card).toHaveTextContent('Prepared by the Policy agent · Source: Community Handbook v3.2, §7.1');
    expect(within(card).getByText('Pending')).toBeInTheDocument();
  });

  it('shows the decided state instead of buttons', async () => {
    renderView();
    const card = await screen.findByRole('article', { name: 'Replace balcony floor tiles' });
    expect(within(card).queryByRole('button')).toBeNull();
    expect(card).toHaveTextContent('Approved by Property Admin 5 min ago');
    expect(card).toHaveTextContent('Prepared by the Community support agent');
  });

  it('approves only after confirming, then shows the decided state', async () => {
    POST.mockImplementation(async () => {
      const decided = approval({ status: 'Approved', decidedByName: 'Property Admin', decidedAt: new Date().toISOString() });
      approvals = [decided, approvals[1]!];
      return { data: decided, response: new Response(null, { status: 200 }) };
    });
    renderView();
    await userEvent.click(await screen.findByRole('button', { name: 'Approve Golden retriever above weight limit' }));
    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveTextContent('Approve “Golden retriever above weight limit”?');
    expect(dialog).toHaveTextContent('Aisha Rahman will be told in the resident app.');
    expect(POST).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Approve' }));
    expect(POST).toHaveBeenCalledWith('/v1/approvals/{id}/decide', { params: { path: { id: 'a1' } }, body: { decision: 'approve' } });
    const card = await screen.findByRole('article', { name: 'Golden retriever above weight limit' });
    await waitFor(() => expect(card).toHaveTextContent('Approved by Property Admin just now'));
    expect(await screen.findByText('Approved. Aisha Rahman has been told.')).toBeInTheDocument();
  });

  it('cancelling the reject dialog sends nothing; a conflict shows the backend message', async () => {
    renderView();
    await userEvent.click(await screen.findByRole('button', { name: 'Reject Golden retriever above weight limit' }));
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Cancel' }));
    expect(POST).not.toHaveBeenCalled();

    POST.mockResolvedValue({ error: { error: { code: 'CONFLICT', message: 'Approval has already been decided' } }, response: new Response(null, { status: 409 }) });
    await userEvent.click(screen.getByRole('button', { name: 'Reject Golden retriever above weight limit' }));
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Reject' }));
    expect(await screen.findByText('Approval has already been decided')).toBeInTheDocument();
  });

  it('highlights the approval named in the URL hash', async () => {
    window.location.hash = '#a1';
    Element.prototype.scrollIntoView = vi.fn();
    renderView();
    const card = await screen.findByRole('article', { name: 'Golden retriever above weight limit' });
    expect(card.className).toContain('border-agent');
    await waitFor(() => expect(Element.prototype.scrollIntoView).toHaveBeenCalled());
  });

  it('shows an empty state with nothing to decide', async () => {
    approvals = [];
    renderView();
    expect(await screen.findByText(/Nothing waiting/)).toBeInTheDocument();
  });
});

describe('decidedText', () => {
  it('falls back when the decider is unknown', () => {
    expect(decidedText(approval({ status: 'Rejected', decidedAt: null }))).toBe('Rejected by a property admin');
  });
});
