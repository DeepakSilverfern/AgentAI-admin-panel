import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccountMenu } from './account-menu';
import { initials } from './initials';

describe('AccountMenu', () => {
  it('shows initials and signs out from the menu', async () => {
    const onSignOut = vi.fn();
    render(<AccountMenu name="Property Admin" detail="Marina Crest Residences" portalLabel="Admin portal" onSignOut={onSignOut} />);
    const avatar = screen.getByRole('button', { name: 'Account: Property Admin' });
    expect(avatar).toHaveTextContent('PA');
    expect(avatar).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(avatar);
    expect(screen.getByRole('menu')).toHaveTextContent('Marina Crest Residences');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalled();
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('closes on Escape', async () => {
    render(<AccountMenu name="Karan Mehta" onSignOut={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Account: Karan Mehta' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('makes initials from the first and last name', () => {
    expect(initials('Aisha bint Rahman')).toBe('AR');
    expect(initials('Sara')).toBe('S');
  });
});
