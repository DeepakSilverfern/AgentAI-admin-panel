import { render, screen } from '@testing-library/react';
import { TopBar } from './top-bar';

it('renders the context and controls in a banner landmark', () => {
  render(
    <TopBar context={<span>Marina Crest Residences</span>}>
      <button>Switch light or dark theme</button>
    </TopBar>,
  );
  expect(screen.getByRole('banner')).toHaveTextContent('Marina Crest Residences');
  expect(screen.getByRole('button', { name: 'Switch light or dark theme' })).toBeInTheDocument();
});
