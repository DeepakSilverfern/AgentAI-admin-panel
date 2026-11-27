import { render, screen } from '@testing-library/react';
import { Kpi, KpiGrid } from './kpi';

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

  it('lays out six tiles as 3 x 2, one row when wide, 2 columns on phones', () => {
    const { container } = render(<KpiGrid columns={6}><Kpi value={1} label="Urgent issues" /></KpiGrid>);
    expect(container.firstChild).toHaveClass('grid-cols-3', 'kpi6:grid-cols-6', 'bar:grid-cols-2');
  });
});
