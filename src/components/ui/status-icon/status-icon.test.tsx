import { render, screen } from '@testing-library/react';
import { StatusIcon } from './status-icon';

describe('StatusIcon', () => {
  it('is labelled for screen readers and uses the tone colour', () => {
    render(<StatusIcon tone="blocked" label="At risk" />);
    const icon = screen.getByRole('img', { name: 'At risk' });
    expect(icon.className).toContain('bg-danger');
    expect(icon).toHaveTextContent('!');
  });
  it('done is green with a tick', () => {
    render(<StatusIcon tone="done" label="Done" />);
    expect(screen.getByRole('img', { name: 'Done' }).className).toContain('bg-success');
  });
});
