import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import type { VoiceResult } from '../hooks/use-voice';
import { VoiceController } from './voice-controller';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const POST = vi.fn();
vi.mock('@/lib/api/client', () => ({ api: { POST: (...a: unknown[]) => POST(...a) } }));

const result = (over: Partial<VoiceResult>): VoiceResult => ({
  status: 'done', reply: 'Done.', command: null, matchedBy: 'rule', actions: [], confirmation: null, sources: [], error: null, agent: null, trace: [], ...over,
});

/** Backend stand-in for the two flows in the brief: a confirmed approval and pausing an agent. */
function backend(path: string, init: { body: { text: string; portal: string } }) {
  const text = init.body.text.toLowerCase();
  let data: VoiceResult;
  if (text === 'approve the pet exception')
    data = result({
      status: 'needs_confirmation',
      reply: 'Approve APR-2423, golden retriever above weight limit for A-1204? Say yes or no.',
      command: 'approval.decide',
      actions: [{ type: 'navigate', screen: 'approvals' }, { type: 'focus', target: 'approval', id: 'a1' }],
      confirmation: { kind: 'approval', prompt: 'Approve APR-2423?', expiresAt: new Date(Date.now() + 60_000).toISOString() },
    });
  else if (text === 'yes')
    data = result({ reply: 'Approved APR-2423. Aisha Rahman has been told.', matchedBy: 'confirmation', actions: [{ type: 'navigate', screen: 'approvals' }, { type: 'focus', target: 'approval', id: 'a1' }] });
  else if (text === 'pause the visitor agent')
    data = result({
      reply: 'Paused the Visitor & access agent. Its requests go to the concierge desk.',
      actions: [{ type: 'navigate', screen: 'agents' }, { type: 'focus', target: 'agent', id: 'visitor' }],
      agent: { id: 'voice', name: 'Voice assistant', short: 'Voice' },
      trace: [
        { stage: 'route', status: 'info', detail: 'Pause an agent' },
        { stage: 'act', tool: 'pause_agent', status: 'ok', source: 'Agent settings' },
        { stage: 'answer', status: 'ok', detail: 'Told the admin' },
      ],
    });
  else data = result({ status: 'not_understood', reply: 'I didn’t catch a command for the Admin portal.' });
  return { data, response: new Response(null, { status: 200 }) };
}

const speak = vi.fn();
const cancel = vi.fn();
class Utterance {
  lang = '';
  rate = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(readonly text: string) {}
}

function renderController(muted = false) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidate = vi.spyOn(qc, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
  render(<VoiceController muted={muted} onToggleMute={() => {}} />, { wrapper });
  return { invalidate };
}

async function say(text: string) {
  await userEvent.type(screen.getByRole('textbox', { name: 'Type a command' }), `${text}{Enter}`);
}

beforeEach(() => {
  push.mockReset();
  POST.mockReset();
  POST.mockImplementation(async (path: string, init: { body: { text: string; portal: string } }) => backend(path, init));
  speak.mockReset();
  Object.assign(window, { speechSynthesis: { speak, cancel }, SpeechSynthesisUtterance: Utterance });
});

describe('VoiceController', () => {
  it('opens from the mic button (typing only when the browser can’t record)', async () => {
    renderController();
    await userEvent.click(screen.getByRole('button', { name: 'Ask AI: type or speak' }));
    expect(screen.getByRole('dialog', { name: 'Ask AI' })).toBeInTheDocument();
    expect(screen.getByText(/Type a command below/)).toBeInTheDocument();
  });

  it('"Approve the pet exception" asks for confirmation, then approves on yes', async () => {
    const { invalidate } = renderController();
    await userEvent.click(screen.getByRole('button', { name: 'Ask AI: type or speak' }));
    await say('Approve the pet exception');

    expect(POST).toHaveBeenCalledWith('/v1/voice/command', { body: { text: 'Approve the pet exception', portal: 'admin', screenContext: { screen: 'dashboard' } } });
    expect(await screen.findByText(/Approve APR-2423, golden retriever/)).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith('/approvals#a1');
    expect(invalidate).not.toHaveBeenCalled();
    expect(speak).toHaveBeenCalledTimes(1);
    expect((speak.mock.calls[0]![0] as Utterance).text).toMatch(/^Approve APR-2423/);

    await userEvent.click(screen.getByRole('button', { name: 'Yes' }));
    expect(POST).toHaveBeenLastCalledWith('/v1/voice/command', { body: { text: 'yes', portal: 'admin', screenContext: { screen: 'dashboard' } } });
    expect(await screen.findByText('Approved APR-2423. Aisha Rahman has been told.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Yes' })).toBeNull();
    expect(invalidate).toHaveBeenCalled();
  });

  it('"Pause the visitor agent" pauses it and opens the agent', async () => {
    const { invalidate } = renderController();
    await userEvent.click(screen.getByRole('button', { name: 'Ask AI: type or speak' }));
    await say('Pause the visitor agent');
    expect(await screen.findByText(/Paused the Visitor & access agent/)).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith('/agents#visitor');
    expect(invalidate).toHaveBeenCalled();
    expect(screen.getByText('Voice agent')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Completed 3 steps'));
    const steps = screen.getByRole('list');
    expect(within(steps).getAllByRole('listitem')).toHaveLength(3);
    expect(steps).toHaveTextContent('Execute');
    expect(steps).toHaveTextContent('Pause agent');
    expect(steps).toHaveTextContent('Source: Agent settings');
  });

  it('keeps the plain Ask AI header and no steps pill when no agent handled the command', async () => {
    renderController();
    await userEvent.click(screen.getByRole('button', { name: 'Ask AI: type or speak' }));
    await say('Sing a song');
    expect(await screen.findByText('I didn’t catch a command for the Admin portal.')).toBeInTheDocument();
    expect(within(screen.getByRole('dialog')).getByText('Ask AI', { selector: 'b' })).toBeInTheDocument();
    expect(screen.queryByText(/ agent$/, { selector: 'b' })).toBeNull();
    expect(screen.queryByText(/Completed \d+ step/)).toBeNull();
  });

  it('doesn’t read replies aloud when muted, but the play button still works', async () => {
    renderController(true);
    await userEvent.click(screen.getByRole('button', { name: 'Ask AI: type or speak' }));
    await userEvent.click(screen.getByRole('button', { name: 'Pause the visitor agent' }));
    await screen.findByText(/Paused the Visitor & access agent/);
    expect(speak).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Read this aloud' }));
    expect(speak).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Stop reading' })).toBeInTheDocument();
  });

  it('explains a role or rate-limit refusal', async () => {
    POST.mockImplementation(async () => ({ error: { error: { message: 'Forbidden' } }, response: new Response(null, { status: 403 }) }));
    renderController();
    await userEvent.click(screen.getByRole('button', { name: 'Ask AI: type or speak' }));
    await say('Approve all');
    expect(await screen.findByText('Voice commands aren’t available for your role here.')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Go' })).not.toBeDisabled());
  });
});
