import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Chip } from './chip';

describe('Chip', () => {
  it('calls onClick', async () => {
    const onClick = vi.fn();
    render(<Chip onClick={onClick}>What’s waiting for me?</Chip>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalled();
  });

  it('solid chips use the primary action fill', () => {
    render(<Chip solid>Approve all</Chip>);
    expect(screen.getByRole('button').className).toContain('paint-primary');
  });
});
