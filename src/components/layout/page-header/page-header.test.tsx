import { render, screen } from '@testing-library/react';
import { PageHeader } from './page-header';

it('renders the page title as the main heading with description and actions', () => {
  render(<PageHeader title="Maintenance" description="Work orders, technicians and SLAs." actions={<button>Which tasks are at risk today?</button>} />);
  expect(screen.getByRole('heading', { level: 1, name: 'Maintenance' })).toBeInTheDocument();
  expect(screen.getByText('Work orders, technicians and SLAs.')).toBeInTheDocument();
  expect(screen.getByRole('button')).toBeInTheDocument();
});
