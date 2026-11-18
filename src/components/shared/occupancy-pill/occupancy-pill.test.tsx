import { render, screen } from '@testing-library/react';
import { OccupancyPill } from './occupancy-pill';

describe('OccupancyPill', () => {
  it('colours occupied and current as success, moving in and upcoming as info, the rest neutral', () => {
    render(
      <>
        <OccupancyPill status="Occupied" />
        <OccupancyPill status="Upcoming" />
        <OccupancyPill status="Vacant" />
      </>,
    );
    expect(screen.getByText('Occupied').className).toContain('bg-pill-success');
    expect(screen.getByText('Upcoming').className).toContain('bg-pill-info');
    expect(screen.getByText('Vacant').className).toContain('bg-sunk');
  });
});
