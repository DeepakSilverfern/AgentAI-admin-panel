import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import type { Policy, PolicyDraft } from '../hooks/use-policies';
import { POLICY_SAMPLES } from '../policy-samples';
import { DraftReview } from './draft-review';
import { PoliciesList } from './policies-list';
import { UploadPanel } from './upload-panel';

const router = { push: vi.fn(), replace: vi.fn() };
let search = new URLSearchParams();
vi.mock('next/navigation', () => ({ useRouter: () => router, usePathname: () => '/policies', useSearchParams: () => search }));

const pet: Policy = {
  id: 'pol-pet', key: 'pet', title: 'Pet policy', area: 'pet', custom: false, origin: 'Built in', keywords: ['pet'],
  versionId: 'v32', version: 'v3.2', status: 'Published', documentName: 'Community Handbook', section: '§7.1',
  source: 'Community Handbook v3.2, §7.1', effectiveDate: '', summary: '',
  rules: ['Up to 2 pets per apartment.', 'Dogs up to 25 kg are allowed.'], ruleTemplates: ['Up to 2 pets per apartment.', 'Dogs up to {petMaxKg} kg are allowed.'],
  parameters: [{ key: 'petMaxKg', label: 'Max dog weight without exception', value: 25, unit: 'kg' }],
  approvals: [{ when: 'Dog above the weight limit', approver: 'Property Admin' }], requiredDocuments: [], questions: [], changeNote: '',
  publishedAt: '2026-08-12T00:00:00.000Z',
};
const ingesting: PolicyDraft = {
  ...pet, id: 'tmp', key: 'draft', title: 'Pet_Policy_Update_v3.3.txt', area: 'other', versionId: 'd1', version: 'v1.0', status: 'Ingesting',
  rules: [], ruleTemplates: [], parameters: [], approvals: [], draftId: 'd1', suggestedPolicyId: null, sourceName: 'Pet_Policy_Update_v3.3.txt', publishedAt: null,
};
const drafted: PolicyDraft = {
  ...ingesting, title: 'Community Handbook, Section 7.1: Pets', documentName: 'Pet_Policy_Update_v3.3', area: 'pet', version: 'v3.3', status: 'Draft', summary: 'Pet rules from version 3.3.',
  ruleTemplates: ['Dogs up to {petMaxKg} kg are permitted.', 'Larger pets may be subject to an additional deposit.'],
  rules: ['Dogs up to 30 kg are permitted.', 'Larger pets may be subject to an additional deposit.'],
  parameters: [{ key: 'petMaxKg', label: 'Max dog weight', value: 30, unit: 'kg' }],
  questions: ['The additional deposit is unspecified. Confirm when it applies and the amount before agents use it.'],
  suggestedPolicyId: 'pol-pet',
};

let draft: PolicyDraft;
const api = {
  GET: vi.fn(async (path: string) => {
    const ok = (data: unknown) => ({ data, response: { status: 200 } });
    if (path === '/v1/policies') return ok([pet]);
    if (path === '/v1/policies/{id}/versions')
      return ok([
        { ...pet, versionId: 'v33', version: 'v3.3', changeNote: 'Replaced by v3.3 from Pet_Policy_Update_v3.3.txt', publishedAt: '2026-11-18T08:00:00.000Z' },
        { ...pet, status: 'Superseded' },
      ]);
    if (path === '/v1/policies/drafts/{id}') return ok(draft);
    return { error: {}, response: { status: 500 } };
  }),
  POST: vi.fn(async (path: string, init?: { bodySerializer?: () => unknown }) => {
    if (path === '/v1/policies/uploads') return { data: { draftId: 'd1', status: 'Ingesting', name: 'x' }, response: { status: 202 } };
    if (path === '/v1/policies/drafts/{id}/publish') return { data: { ...pet, versionId: 'v33', version: 'v3.3' }, response: { status: 200 } };
    void init;
    return { error: {}, response: { status: 500 } };
  }),
  PATCH: vi.fn(async () => ({ data: drafted, response: { status: 200 } })),
};
vi.mock('@/lib/api/client', () => ({ api: { GET: (...a: unknown[]) => api.GET(...(a as [string])), POST: (...a: unknown[]) => api.POST(...(a as [string])), PATCH: () => api.PATCH() } }));

function renderWith(ui: ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return { qc, ...render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>) };
}

beforeEach(() => {
  vi.clearAllMocks();
  search = new URLSearchParams();
  draft = ingesting;
});

describe('PoliciesList', () => {
  it('shows each policy with version, source, parameters, resolved rules and approvals', async () => {
    renderWith(<PoliciesList />);
    const card = await screen.findByRole('region', { name: 'Pet policy' });
    expect(within(card).getByText('Published v3.2')).toBeInTheDocument();
    expect(card).toHaveTextContent('Community Handbook v3.2, §7.1 · updated 12 Aug 2026');
    expect(card).toHaveTextContent('Built in');
    expect(within(card).getByText('Max dog weight without exception: 25 kg')).toBeInTheDocument();
    expect(within(card).getByRole('list', { name: 'Rules of Pet policy' })).toHaveTextContent('Dogs up to 25 kg are allowed.');
    expect(card).toHaveTextContent('Approvals: Dog above the weight limit → Property Admin');
    await userEvent.click(within(card).getByRole('button', { name: 'Edit Pet policy' }));
    expect(router.push).toHaveBeenCalledWith('/policies/pol-pet/edit');
  });

  it('opens the version history on demand, and straight away after a publish', async () => {
    renderWith(<PoliciesList />);
    const toggle = await screen.findByRole('button', { name: 'Show version history of Pet policy' });
    await userEvent.click(toggle);
    const history = await screen.findByRole('list', { name: 'Version history of Pet policy' });
    const rows = within(history).getAllByRole('listitem');
    expect(rows[0]).toHaveTextContent('v3.3');
    expect(rows[0]).toHaveTextContent('Current');
    expect(rows[1]).toHaveTextContent('v3.2');
    expect(rows[1]).toHaveTextContent('Superseded');
  });

  it('confirms a publish with a toast and the history open', async () => {
    search = new URLSearchParams('published=pol-pet');
    renderWith(<PoliciesList />);
    expect(await screen.findByRole('list', { name: 'Version history of Pet policy' })).toBeInTheDocument();
    expect(await screen.findByText('Pet policy v3.2 published')).toBeInTheDocument();
  });
});

describe('UploadPanel', () => {
  it('sends a sample as text and opens its draft', async () => {
    renderWith(<UploadPanel />);
    expect(screen.getByRole('button', { name: 'Read with AI and draft configuration' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: `Use sample: ${POLICY_SAMPLES[1].label}` }));
    expect(screen.getByLabelText('Or paste the text')).toHaveValue(POLICY_SAMPLES[1].text);
    await userEvent.click(screen.getByRole('button', { name: 'Read with AI and draft configuration' }));
    expect(api.POST).toHaveBeenCalledWith('/v1/policies/uploads', { body: { text: POLICY_SAMPLES[1].text, name: 'Pet_Policy_Update_v3.3.txt' } });
    expect(router.replace).toHaveBeenCalledWith('/policies/upload?draft=d1');
  });

  it('sends a chosen file as multipart form data', async () => {
    renderWith(<UploadPanel />);
    const file = new File(['Pets: up to 2 per apartment, dogs up to 30 kg.'], 'Pets.txt', { type: 'text/plain' });
    await userEvent.upload(screen.getByLabelText('Choose a file (TXT, Markdown, Word or PDF)'), file);
    expect(screen.getByText('Pets.txt is ready to read')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Read with AI and draft configuration' }));
    const init = api.POST.mock.calls[0]![1] as { bodySerializer: () => FormData };
    expect(init.bodySerializer().get('file')).toBe(file);
  });
});

describe('DraftReview', () => {
  it('stops showing "Reading" when the policy agent gives up, and offers to upload again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      renderWith(<DraftReview draftId="d1" />);
      expect(await screen.findByRole('heading', { name: 'Reading Pet_Policy_Update_v3.3.txt' })).toBeInTheDocument();
      draft = { ...ingesting, status: 'Failed' };
      await act(() => vi.advanceTimersByTimeAsync(3_100));
      expect(await screen.findByRole('heading', { name: 'Couldn’t read Pet_Policy_Update_v3.3.txt' })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
    expect(screen.queryByRole('heading', { name: /^Reading/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Upload again' }));
    expect(router.push).toHaveBeenCalledWith('/policies/upload');
  });

  it('shows a live trace while reading, then the review form, and publishes as the next version', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      renderWith(<DraftReview draftId="d1" />);
      expect(await screen.findByRole('heading', { name: 'Reading Pet_Policy_Update_v3.3.txt' })).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent('Check…');

      draft = drafted;
      await act(() => vi.advanceTimersByTimeAsync(3_100));
      expect(await screen.findByRole('form', { name: 'Review policy draft' })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
    expect(screen.getByText('Pet rules from version 3.3.')).toBeInTheDocument();
    expect(screen.getByText(/Matches Pet policy v3.2, so it can replace it as a new version/)).toBeInTheDocument();
    expect(screen.getByLabelText('Version')).toHaveValue('v3.3');
    // Matches the published Pet policy, so it keeps that policy's title and document name (mockup).
    expect(screen.getByLabelText(/^Title/)).toHaveValue('Pet policy');
    expect(screen.getByLabelText('Source document name')).toHaveValue('Community Handbook');
    expect(screen.getByRole('radio', { name: /Replace Pet policy v3.2/ })).toBeChecked();

    const flagged = screen.getByRole('checkbox', { name: /additional deposit is unspecified/ });
    await userEvent.click(flagged);
    await userEvent.click(screen.getByRole('button', { name: 'Publish policy' }));
    expect(api.PATCH).toHaveBeenCalled();
    expect(api.POST).toHaveBeenCalledWith('/v1/policies/drafts/{id}/publish', { params: { path: { id: 'd1' } }, body: { target: 'replace:pol-pet', resolvedQuestions: true } });
    expect(router.push).toHaveBeenCalledWith('/policies?published=pol-pet');
  });
});
