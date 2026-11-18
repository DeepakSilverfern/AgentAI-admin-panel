import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PlayButton } from './play-button';

describe('PlayButton', () => {
  it('toggles between play and stop', async () => {
    const onToggle = vi.fn();
    const { rerender } = render(<PlayButton playing={false} onToggle={onToggle} />);
    await userEvent.click(screen.getByRole('button', { name: 'Read this aloud' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
    rerender(<PlayButton playing onToggle={onToggle} />);
    expect(screen.getByRole('button', { name: 'Stop reading' })).toHaveAttribute('aria-pressed', 'true');
  });
});
