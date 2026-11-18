import { render, screen } from '@testing-library/react';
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
    expect(screen.getByRole('dialog', { name: 'Voice assistant' })).toHaveTextContent('Admin portal');
    expect(screen.getByText(/Tap the microphone and speak, or type below/)).toBeInTheDocument();
    expect(screen.getByText('Replies are read aloud')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mute' })).toHaveAttribute('aria-pressed', 'false');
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
});
