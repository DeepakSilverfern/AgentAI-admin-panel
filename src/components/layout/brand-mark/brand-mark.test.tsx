import { render, screen } from '@testing-library/react';
import { Brand } from './brand-mark';

it('shows the product name and subtitle', () => {
  render(<Brand subtitle="Admin portal" />);
  expect(screen.getByText('Resident Services')).toBeInTheDocument();
  expect(screen.getByText('Admin portal')).toBeInTheDocument();
});
