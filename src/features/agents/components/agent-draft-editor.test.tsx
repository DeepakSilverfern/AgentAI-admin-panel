import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NewAgentView } from './new-agent-view';
import { AgentDraftEditor } from './agent-draft-editor';
import { AgentDraftsPanel } from './agent-drafts-panel';

const { GET, POST, PUT, replace, push } = vi.hoisted(() => ({ GET: vi.fn(), POST: vi.fn(), PUT: vi.fn(), replace: vi.fn(), push:vi.fn() }));
vi.mock('@/lib/api/client', () => ({ api: { GET, POST, PUT } }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace,push }) }));
const sourceId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const draftId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const catalog = {
  defaultModel: 'local:model',
  templates: [{ id: 'blank', name: 'Start from scratch', audience: 'resident', instructions: 'Use only approved information.', toolIds: [] }, { id: 'maintenance', name: 'Maintenance assistant', audience: 'resident', instructions: 'Help with repairs.', toolIds: ['report_fault'] }],
  tools: [{ id: 'report_fault', name: 'report fault', description: 'Create a maintenance request.', roles: ['resident_tenant'], templates: ['maintenance'], effect: 'action' }, { id: 'get_briefing', name: 'get briefing', description: 'Read the assigned task.', roles: ['technician'], templates: ['workorder'], effect: 'read' }],
  sources: [{ id: sourceId, title: 'Maintenance handbook', area: 'Maintenance', version: 'v1.0', kind: 'published_policy' }],
};
const saved = { id: draftId, propertyId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', status: 'draft', revision: 2, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), name: 'Repair helper', purpose: 'Help residents report maintenance faults', template: 'blank', audience: 'resident', instructions: 'Use only approved information.', model: 'local:model', toolIds: ['report_fault'], knowledgeSourceIds: [sourceId] };
const ok = (data: unknown) => ({ data, response: new Response(null, { status: 200 }) });
function show(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(<QueryClientProvider client={client}>{node}</QueryClientProvider>);
}
beforeEach(() => {
  vi.clearAllMocks();
  GET.mockImplementation(async (path: string) => ok(path.endsWith('/catalog') ? catalog : path.endsWith('/drafts') ? [saved] : path.endsWith('/versions') ? [] : saved));
  POST.mockImplementation(async (path: string, input: { body: object }) => path.endsWith('/suggestions') ? ok({ tools: [{ id: 'report_fault', reason: 'Matches maintenance tasks.' }], sources: [{ id: sourceId, reason: 'Matches maintenance guidance.' }] }) : ok({ ...saved, ...input.body, revision: 1 }));
  PUT.mockImplementation(async (_path: string, input: { body: object }) => ok({ ...saved, ...input.body, revision: 3 }));
});
it('creates an agent with only a name and purpose, then opens its editor',async()=>{
 const user=userEvent.setup();show(<NewAgentView/>);
 await user.type(await screen.findByLabelText('Agent name',{exact:false}),'Repair helper');
 await user.type(screen.getByLabelText('What should it help with?',{exact:false}),'Help residents report maintenance faults');
 expect(screen.queryByLabelText('Instructions')).toBeNull();expect(screen.queryByLabelText('Model')).toBeNull();
 await user.click(screen.getByRole('button',{name:'Create agent'}));
 await waitFor(()=>expect(push).toHaveBeenCalledWith(`/agents/drafts/${draftId}`));
 expect(POST).toHaveBeenCalledWith('/v1/agent-studio/drafts',{body:expect.objectContaining({name:'Repair helper',purpose:'Help residents report maintenance faults'})});
});
it('shows suggested tools for review in a separate tab',async()=>{
 const user=userEvent.setup();show(<AgentDraftEditor id={draftId} canEdit/>);
 await screen.findByLabelText('Agent name',{exact:false});await user.click(screen.getByRole('button',{name:'Tools & APIs'}));
 expect((await screen.findAllByText('Suggested for this agent')).length).toBeGreaterThan(0);
 expect(POST).toHaveBeenCalledWith('/v1/agent-studio/suggestions',{body:{purpose:'Help residents report maintenance faults',audience:'resident'}});
 expect(screen.getByRole('checkbox',{name:/Report fault/})).toBeChecked();
 expect(screen.queryByRole('checkbox',{name:/get briefing/i})).toBeNull();
});
it('keeps unsaved edits and reports revision conflicts without claiming success', async () => {
  PUT.mockResolvedValue({ error: { error: { code: 'REVISION_CONFLICT', message: 'This draft changed. Reload it before saving again.' } }, response: new Response(null, { status: 409 }) });
  const user = userEvent.setup();
  show(<AgentDraftEditor id={draftId} canEdit />);
  const name = await screen.findByLabelText('Agent name', { exact: false });
  await user.clear(name); await user.type(name, 'My unsaved edit');
  await user.click(screen.getByRole('button', { name: 'Save draft' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('This draft changed');
  expect(name).toHaveValue('My unsaved edit');
  expect(PUT).toHaveBeenCalledWith('/v1/agent-studio/drafts/{id}', { params: { path: { id: draftId } }, body: expect.objectContaining({ revision: 2, name: 'My unsaved edit' }) });
  expect(screen.queryByText('Draft saved. It is not serving residents.')).toBeNull();
});
it('keeps publication disabled while there are unsaved edits',async()=>{
 const user=userEvent.setup();show(<AgentDraftEditor id={draftId} canEdit/>);
 const name=await screen.findByLabelText('Agent name',{exact:false});await user.type(name,' changed');
 expect(screen.getByRole('button',{name:'Publish'})).toBeDisabled();
});
it('lets managers read drafts without edit controls or automatic suggestions', async () => {
  show(<AgentDraftEditor id={draftId} canEdit={false} />);
  expect(await screen.findByLabelText('Agent name', { exact: false })).toBeDisabled();
  expect(screen.queryByRole('button', { name: 'Save draft' })).toBeNull();
  expect(POST).not.toHaveBeenCalled();
});
it('lists saved drafts and gates agent creation by role', async () => {
  show(<AgentDraftsPanel canEdit={false} />);
  expect(await screen.findByRole('link', { name: 'Repair helper' })).toHaveAttribute('href', `/agents/drafts/${draftId}`);
  expect(screen.queryByRole('link', { name: 'Create agent' })).toBeNull();
});
