import { render, screen, within } from '@testing-library/react';
import { BulletList, FeedItem, List, ListItem } from './list';

describe('List', () => {
  it('renders rows with title, meta and trailing slot', () => {
    render(
      <List label="Approvals">
        <ListItem title="Replace balcony floor tiles" meta="Renovation · from Community support agent" trailing={<button>Review</button>} />
      </List>,
    );
    const list = screen.getByRole('list', { name: 'Approvals' });
    const item = within(list).getByRole('listitem');
    expect(item).toHaveTextContent('Replace balcony floor tiles');
    expect(item).toHaveTextContent('Renovation · from Community support agent');
    expect(within(item).getByRole('button', { name: 'Review' })).toBeInTheDocument();
  });

  it('renders a plain row at normal weight', () => {
    render(
      <List label="Rules">
        <ListItem plain title="Up to 2 pets per apartment." />
      </List>,
    );
    expect(screen.getByText('Up to 2 pets per apartment.').tagName).toBe('SPAN');
  });

  it('renders a leading slot before the title', () => {
    render(
      <List>
        <ListItem leading={<span data-testid="icon">!</span>} title="MNT-2379 Kitchen tap leaking" meta="Overdue." />
      </List>,
    );
    const row = screen.getByRole('listitem');
    expect(row.firstElementChild).toBe(screen.getByTestId('icon'));
  });

  it('renders a feed row with a machine-readable time', () => {
    render(
      <List>
        <FeedItem tag={<span>Policy</span>} time="5 min ago" dateTime="2026-11-18T08:00:00.000Z" meta="Source: Pet policy v3.2">
          Answered a resident request
        </FeedItem>
      </List>,
    );
    const time = screen.getByText('5 min ago');
    expect(time.tagName).toBe('TIME');
    expect(time).toHaveAttribute('dateTime', '2026-11-18T08:00:00.000Z');
    expect(screen.getByText('Answered a resident request')).toBeInTheDocument();
    expect(screen.getByText('Source: Pet policy v3.2')).toBeInTheDocument();
  });

  it('renders a feed footer below the meta', () => {
    render(
      <List>
        <FeedItem tag={<span>Policy</span>} time="now" dateTime="2026-11-18T08:00:00.000Z" footer={<button>Show reasoning</button>}>
          Applied pet weight rule
        </FeedItem>
      </List>,
    );
    expect(screen.getByRole('button', { name: 'Show reasoning' })).toBeInTheDocument();
  });
});

it('BulletList renders each sentence as a list item', () => {
  render(<BulletList label="Rules" items={['Up to 2 pets per apartment.', 'Dogs stay on a leash.']} />);
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByRole('list', { name: 'Rules' })).toHaveTextContent('Dogs stay on a leash.');
});
