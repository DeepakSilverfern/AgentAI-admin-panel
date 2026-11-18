import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppShell, type AppShellProps } from './app-shell';

const base: AppShellProps = {
  userName: 'Property Admin',
  property: { current: 'p1', options: [{ id: 'p1', name: 'Marina Crest Residences' }], onChange: () => {} },
  nav: {
    items: [
      { href: '/', label: 'Dashboard' },
      { href: '/approvals', label: 'Approvals', count: 1 },
    ],
    currentHref: '/',
  },
  theme: 'light',
  onToggleTheme: () => {},
  muted: false,
  onToggleMute: () => {},
  live: 'connected',
  onSignOut: () => {},
  children: <p>Page body</p>,
};

describe('AppShell', () => {
  it('renders top bar, navigation and content', () => {
    render(<AppShell {...base} />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Admin' })).toHaveTextContent('Marina Crest Residences');
    expect(screen.getByRole('main')).toHaveTextContent('Page body');
    expect(screen.getByRole('button', { name: 'Mute voice replies' })).toBeInTheDocument();
    expect(screen.queryByText('Live updates paused')).not.toBeInTheDocument();
  });

  it('wires callbacks and shows a paused notice when disconnected', async () => {
    const onSignOut = vi.fn();
    const onToggleTheme = vi.fn();
    const onToggleMute = vi.fn();
    render(<AppShell {...base} live="disconnected" onSignOut={onSignOut} onToggleTheme={onToggleTheme} onToggleMute={onToggleMute} />);
    expect(screen.getByText('Live updates paused')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await userEvent.click(screen.getByRole('button', { name: 'Switch light or dark theme' }));
    await userEvent.click(screen.getByRole('button', { name: 'Mute voice replies' }));
    expect(onSignOut).toHaveBeenCalled();
    expect(onToggleTheme).toHaveBeenCalled();
    expect(onToggleMute).toHaveBeenCalled();
  });
});
