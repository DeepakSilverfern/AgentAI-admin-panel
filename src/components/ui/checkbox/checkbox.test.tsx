import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox } from './checkbox';

it('toggles via its label', async () => {
  const onChange = vi.fn();
  render(<Checkbox label="Weight limit confirmed with the board" onChange={(e) => onChange(e.target.checked)} />);
  await userEvent.click(screen.getByText('Weight limit confirmed with the board'));
  expect(screen.getByRole('checkbox')).toBeChecked();
  expect(onChange).toHaveBeenCalledWith(true);
});
