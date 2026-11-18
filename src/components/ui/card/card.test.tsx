import { render, screen } from '@testing-library/react';
import { Card } from './card';

describe('Card', () => {
  it('renders title, actions and children', () => {
    render(
      <Card title="Waiting for your decision" actions={<button>Show all</button>}>
        body
      </Card>,
    );
    expect(screen.getByRole('heading', { name: 'Waiting for your decision' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show all' })).toBeInTheDocument();
    expect(screen.getByText('body')).toBeInTheDocument();
  });

  it('uses panel radius for the panel variant and dashed border when inactive', () => {
    const { container, rerender } = render(<Card variant="panel">x</Card>);
    expect(container.firstElementChild!.className).toContain('rounded-panel');
    rerender(<Card inactive>x</Card>);
    expect(container.firstElementChild!.className).toContain('border-dashed');
  });
});
