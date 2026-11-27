import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VoiceAssistant, type VoiceAssistantProps } from './voice-assistant';

const base: VoiceAssistantProps = {
  portalLabel: 'Admin portal',
  state: 'idle',
  canSpeak: true,
  suggestions: ['Approve the pet exception', 'Pause the visitor agent'],
  muted: false,
  onToggleMute: () => {},
  replyPlaying: false,
  canPlay: true,
  onToggleReplyPlay: () => {},
  onClose: () => {},
  onMic: () => {},
  onCommand: () => {},
};

describe('VoiceAssistant', () => {
  it('starts with a hint, suggestions and the mute row', () => {
    render(<VoiceAssistant {...base} />);
    expect(screen.getByRole('dialog', { name: 'Ask AI' })).toHaveTextContent('Admin portal');
    expect(screen.getByText(/Speak or type\. Anything you can click in this portal/)).toBeInTheDocument();
    expect(screen.getByText('Replies are read aloud')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mute voice replies' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('sends typed commands and suggestions', async () => {
    const onCommand = vi.fn();
    render(<VoiceAssistant {...base} onCommand={onCommand} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Type a command' }), 'Open the audit log{Enter}');
    await userEvent.click(screen.getByRole('button', { name: 'Pause the visitor agent' }));
    expect(onCommand.mock.calls).toEqual([['Open the audit log'], ['Pause the visitor agent']]);
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('shows what was heard, the reply with a play button, and Yes / No for a confirmation', async () => {
    const onCommand = vi.fn();
    const onToggleReplyPlay = vi.fn();
    render(
      <VoiceAssistant
        {...base}
        heard="Approve the pet exception"
        reply="Approve APR-2423, golden retriever above weight limit? Say yes or no."
        confirmPrompt="Approve APR-2423?"
        onCommand={onCommand}
        onToggleReplyPlay={onToggleReplyPlay}
      />,
    );
    expect(screen.getByText('“Approve the pet exception”')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Read this aloud' }));
    expect(onToggleReplyPlay).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Yes' }));
    expect(onCommand).toHaveBeenCalledWith('yes');
  });

  it('shows listening and working states, and disables input while busy', () => {
    const { rerender } = render(<VoiceAssistant {...base} state="listening" />);
    expect(screen.getByText('Listening… pause when you’re done')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stop' })).toBeInTheDocument();
    rerender(<VoiceAssistant {...base} state="thinking" />);
    expect(screen.getByText('Working on it…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Approve the pet exception' })).toBeDisabled();
  });

  it('falls back to typing when the microphone is unavailable', () => {
    render(<VoiceAssistant {...base} canSpeak={false} muted />);
    expect(screen.queryByRole('button', { name: 'Speak' })).toBeNull();
    expect(screen.getByText(/Typed commands work everywhere/)).toBeInTheDocument();
    expect(screen.getByText('Voice replies are muted')).toBeInTheDocument();
  });

  it('shows the agent header and a Completed N steps pill that lists each step, failures in danger', async () => {
    render(
      <VoiceAssistant
        {...base}
        heard="Approve the pet exception"
        reply="That approval was already decided."
        replyAgent="Policy agent"
        replySteps={[
          { stage: 'understand', text: 'Approve an exception' },
          { stage: 'check', text: 'Search policies', source: 'Community Handbook v3.2, §7.1' },
          { stage: 'execute', text: 'Decide approval failed (CONFLICT)', error: true },
        ]}
      />,
    );
    expect(screen.getByText('Policy agent')).toHaveClass('font-mono');
    expect(screen.queryByText('Ask AI', { selector: 'b' })).toBeNull();
    const pill = screen.getByText('Completed 3 steps');
    expect(screen.getByRole('list')).not.toBeVisible();
    await userEvent.click(pill);
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('UnderstandApprove an exception');
    expect(items[1]).toHaveTextContent('Source: Community Handbook v3.2, §7.1');
    expect(items[2]).toHaveAttribute('data-status', 'error');
    expect(within(items[2]!).getByText('Execute')).toHaveClass('text-danger');
  });

  it('without an agent or steps, keeps the plain Ask AI header and no pill', () => {
    render(<VoiceAssistant {...base} reply="I didn’t catch a command for the Admin portal." replyAgent={null} replySteps={[]} />);
    expect(screen.getByText('Ask AI', { selector: 'b' })).toBeInTheDocument();
    expect(screen.queryByText(/Completed \d+ step/)).toBeNull();
  });
});
