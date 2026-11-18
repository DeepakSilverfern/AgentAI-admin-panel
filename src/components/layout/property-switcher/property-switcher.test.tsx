import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PropertySwitcher } from './property-switcher';

const props = [
  { id: 'p1', name: 'Marina Crest Residences' },
  { id: 'p2', name: 'Palm View Towers' },
];

describe('PropertySwitcher', () => {
  it('lets the user pick another property', async () => {
    const onChange = vi.fn();
    render(<PropertySwitcher properties={props} currentId="p1" onChange={onChange} />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Property' }), 'p2');
    expect(onChange).toHaveBeenCalledWith('p2');
  });

  it('shows just the name with a single property', () => {
    render(<PropertySwitcher properties={props.slice(0, 1)} currentId="p1" onChange={() => {}} />);
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(screen.getByText('Marina Crest Residences')).toBeInTheDocument();
  });
});
