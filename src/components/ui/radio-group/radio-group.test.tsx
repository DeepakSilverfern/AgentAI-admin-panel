import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { RadioGroup } from './radio-group';

function Demo({ onChange }: { onChange: (v: string) => void }) {
  const [value, setValue] = useState('replace');
  return (
    <RadioGroup
      legend="Where should this go?"
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange(v);
      }}
      options={[
        { value: 'replace', label: 'Replace Pet policy v3.2 as a new version' },
        { value: 'new', label: 'Add as a separate policy' },
      ]}
      boxed
    />
  );
}

it('groups radios under the legend and reports the chosen value', async () => {
  const onChange = vi.fn();
  render(<Demo onChange={onChange} />);
  const group = screen.getByRole('group', { name: 'Where should this go?' });
  expect(group).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: /Replace Pet policy/ })).toBeChecked();
  await userEvent.click(screen.getByText('Add as a separate policy'));
  expect(screen.getByRole('radio', { name: 'Add as a separate policy' })).toBeChecked();
  expect(onChange).toHaveBeenCalledWith('new');
});
