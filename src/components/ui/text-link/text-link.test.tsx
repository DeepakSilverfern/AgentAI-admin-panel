import { render, screen } from '@testing-library/react';
import { TextLink } from './text-link';

describe('TextLink', () => {
  it('renders an in-app link', () => {
    render(<TextLink href="/residents/1" aria-label="Open Aisha Rahman">Aisha Rahman</TextLink>);
    const link = screen.getByRole('link', { name: 'Open Aisha Rahman' });
    expect(link).toHaveAttribute('href', '/residents/1');
    expect(link).not.toHaveAttribute('target');
  });

  it('opens files in a new tab safely', () => {
    render(<TextLink href="/api/v1/files/1" newTab>Tenancy contract.pdf</TextLink>);
    const link = screen.getByRole('link', { name: 'Tenancy contract.pdf' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
