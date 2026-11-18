import { render, screen } from '@testing-library/react';
import { TopBar } from './top-bar';

it('renders the brand and controls in a banner landmark', () => {
  render(
    <TopBar subtitle="Admin portal">
      <button>Sign out</button>
    </TopBar>,
  );
  expect(screen.getByRole('banner')).toHaveTextContent('Resident Services');
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
});
