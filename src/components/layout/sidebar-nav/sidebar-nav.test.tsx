import { render, screen } from '@testing-library/react';
import { SidebarNav } from './sidebar-nav';

const items = [
  { href: '/', label: 'Dashboard' },
  { href: '/approvals', label: 'Approvals', count: 3, countLabel: 'approvals waiting' },
  { href: '/audit', label: 'Audit log' },
];

describe('SidebarNav', () => {
  it('renders the property heading, links and current page', () => {
    render(<SidebarNav heading="Marina Crest Residences" items={items} currentHref="/approvals" />);
    expect(screen.getByText('Marina Crest Residences')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Approvals/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
    expect(screen.getByLabelText('3 approvals waiting')).toBeInTheDocument();
  });
});
