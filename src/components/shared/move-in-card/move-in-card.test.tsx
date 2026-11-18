import { render, screen, within } from '@testing-library/react';
import { MoveInCard } from './move-in-card';

describe('MoveInCard', () => {
  it('shows the booking and each task with its state', () => {
    render(
      <MoveInCard
        moveIn={{ id: 'm1', reference: 'MOV-301', residentName: 'Chen Wei', slotLabel: 'Sat, 08:00–11:00', status: 'Confirmed', scheduledAt: null,
          tasks: [{ id: 't1', title: 'Reserve Tower B service lift', owner: 'Agent', isDone: true }, { id: 't2', title: 'Fit lift protection panels', owner: 'Housekeeping', isDone: false }] }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Move-in MOV-301' })).toBeInTheDocument();
    expect(screen.getByText('Chen Wei · Sat, 08:00–11:00')).toBeInTheDocument();
    const items = within(screen.getByRole('list', { name: 'Move-in MOV-301 tasks' })).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Done');
    expect(items[1]).toHaveTextContent('To do');
  });
});
