import { render, screen } from '@testing-library/react';
import { Kpi } from './kpi';

describe('Kpi', () => {
  it('renders value and label', () => {
    render(<Kpi value={10} label="Open requests" />);
    expect(screen.getByText('10')).toHaveClass('kpi-number');
    expect(screen.getByText('Open requests')).toBeInTheDocument();
  });

  it('shows alert colour and sample pill', () => {
    render(<Kpi value={3} label="Work orders at SLA risk" alert sample />);
    expect(screen.getByText('3')).toHaveClass('text-danger');
    expect(screen.getByText('Sample')).toBeInTheDocument();
  });
});
