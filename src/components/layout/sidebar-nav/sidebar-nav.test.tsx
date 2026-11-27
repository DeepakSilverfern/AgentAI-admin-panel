import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SidebarNav } from './sidebar-nav';

const items = [
  { href: '/', label: 'Dashboard', icon: 'dashboard' as const },
  { href: '/approvals', label: 'Approvals', icon: 'approvals' as const, count: 3, countLabel: 'approvals waiting' },
  { href: '/audit', label: 'Audit log' },
];

describe('SidebarNav', () => {
  it('renders the brand, property, portal label, links and current page', () => {
    render(<SidebarNav heading="Marina Crest Residences" items={items} currentHref="/approvals" />);
    expect(screen.getByRole('navigation', { name: 'Admin' })).toHaveTextContent('Resident Services');
    expect(screen.getByText('Marina Crest Residences')).toBeInTheDocument();
    expect(screen.getByText('Admin portal')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Approvals/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
    expect(screen.getByLabelText('3 approvals waiting').className).toContain('bg-white');
  });

  it('shows the signed-in user and signs out', async () => {
    const onSignOut = vi.fn();
    render(
      <SidebarNav
        heading="Marina Crest Residences"
        items={items}
        currentHref="/"
        user={{ name: 'Property Admin', detail: 'Marina Crest Residences', onSignOut }}
      />,
    );
    expect(screen.getByText('Property Admin')).toBeInTheDocument();
    expect(screen.getByLabelText('3 approvals waiting').className).toContain('bg-count');
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalled();
  });
});
