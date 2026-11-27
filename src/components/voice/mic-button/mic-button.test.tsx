import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MicButton } from './mic-button';

describe('MicButton', () => {
  it('opens the assistant, and shows the recording state while listening', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<MicButton listening={false} onClick={onClick} />);
    const open = screen.getByRole('button', { name: 'Ask AI: type or speak' });
    expect(open.className).not.toContain('animate-ring');
    await userEvent.click(open);
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<MicButton listening onClick={onClick} />);
    const stop = screen.getByRole('button', { name: 'Stop listening' });
    expect(stop.className).toContain('bg-danger');
    expect(stop.className).toContain('animate-ring');
  });
});
