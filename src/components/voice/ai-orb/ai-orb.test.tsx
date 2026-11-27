import { render } from '@testing-library/react';
import { AiOrb } from './ai-orb';

describe('AiOrb', () => {
  it('is decorative and shows its state', () => {
    const { container, rerender } = render(<AiOrb />);
    const orb = container.firstElementChild as HTMLElement;
    expect(orb).toHaveAttribute('aria-hidden', 'true');
    expect(orb.className).toContain('paint-orb');
    rerender(<AiOrb state="listening" size="hero" />);
    expect((container.firstElementChild as HTMLElement).className).toContain('bg-danger');
  });
});
