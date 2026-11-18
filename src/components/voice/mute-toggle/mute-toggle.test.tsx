import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MuteToggle } from './mute-toggle';

describe('MuteToggle', () => {
  it('reflects state in aria-pressed and label', () => {
    const { rerender } = render(<MuteToggle muted={false} onToggle={() => {}} />);
    expect(screen.getByRole('button', { name: 'Mute voice replies' })).toHaveAttribute('aria-pressed', 'false');
    rerender(<MuteToggle muted onToggle={() => {}} />);
    expect(screen.getByRole('button', { name: 'Unmute voice replies' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('calls onToggle', async () => {
    const onToggle = vi.fn();
    render(<MuteToggle muted={false} onToggle={onToggle} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onToggle).toHaveBeenCalled();
  });
});
