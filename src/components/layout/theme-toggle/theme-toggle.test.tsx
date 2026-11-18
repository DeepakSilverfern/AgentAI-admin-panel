import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from './theme-toggle';

it('calls onToggle and describes the next theme', async () => {
  const onToggle = vi.fn();
  render(<ThemeToggle theme="light" onToggle={onToggle} />);
  const btn = screen.getByRole('button', { name: 'Switch light or dark theme' });
  expect(btn).toHaveAttribute('title', 'Switch to dark theme');
  await userEvent.click(btn);
  expect(onToggle).toHaveBeenCalled();
});
