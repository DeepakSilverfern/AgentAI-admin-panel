import { render, screen } from '@testing-library/react';
import { LiveCountBadge } from './live-count-badge';

describe('LiveCountBadge', () => {
  it('shows the count with a spoken label', () => {
    render(<LiveCountBadge count={3} label="approvals waiting" />);
    expect(screen.getByLabelText('3 approvals waiting')).toHaveTextContent('3');
  });
  it('renders nothing for zero or unknown', () => {
    const { container, rerender } = render(<LiveCountBadge count={0} label="x" />);
    expect(container).toBeEmptyDOMElement();
    rerender(<LiveCountBadge count={undefined} label="x" />);
    expect(container).toBeEmptyDOMElement();
  });
});
