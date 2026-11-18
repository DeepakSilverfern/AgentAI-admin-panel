import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EMPTY_POLICY, toFormValues } from '../form-values';
import { PolicyForm, type PolicyFormProps } from './policy-form';

const values = toFormValues({
  title: 'Pet policy',
  area: 'pet',
  documentName: 'Community Handbook',
  version: 'v3.3',
  effectiveDate: '1 January 2027',
  summary: '',
  ruleTemplates: ['Dogs up to {petMaxKg} kg are allowed.'],
  parameters: [{ key: 'petMaxKg', label: 'Max dog weight', value: 30, unit: 'kg' }],
  approvals: [],
  requiredDocuments: [],
  keywords: [],
});

function setup(props: Partial<PolicyFormProps>) {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  render(<PolicyForm kind="new" initial={values} title="Form" submitLabel="Publish policy" cancelLabel="Cancel" onSubmit={onSubmit} onCancel={onCancel} {...props} />);
  return { onSubmit, onCancel };
}

it('review: offers replace or separate, and requires every flagged point to be ticked', async () => {
  const { onSubmit } = setup({
    kind: 'review',
    replaceTarget: { id: 'pol-pet', label: 'Pet policy v3.2' },
    questions: ['The additional deposit is unspecified.'],
    cancelLabel: 'Discard draft',
  });
  const where = screen.getByRole('group', { name: 'Where should this go?' });
  expect(within(where).getByRole('radio', { name: /Replace Pet policy v3.2 as a new version/ })).toBeChecked();
  const flagged = screen.getByRole('checkbox', { name: 'The additional deposit is unspecified.' });
  expect(flagged).toBeRequired();

  await userEvent.click(screen.getByRole('button', { name: 'Publish policy' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Tick each flagged point once you’ve resolved it in the rules');
  expect(onSubmit).not.toHaveBeenCalled();

  await userEvent.click(flagged);
  await userEvent.click(screen.getByRole('button', { name: 'Publish policy' }));
  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ target: 'replace:pol-pet' }));
  expect(onSubmit.mock.calls[0]![0].content).toMatchObject({ title: 'Pet policy', version: 'v3.3', rules: ['Dogs up to {petMaxKg} kg are allowed.'] });

  await userEvent.click(screen.getByRole('radio', { name: 'Add as a separate policy' }));
  await userEvent.click(screen.getByRole('button', { name: 'Publish policy' }));
  expect(onSubmit).toHaveBeenLastCalledWith(expect.objectContaining({ target: 'new' }));
});

it('edit: version is locked, "What changed?" is required and sent as the change note', async () => {
  const { onSubmit } = setup({ kind: 'edit', submitLabel: 'Publish new version' });
  expect(screen.getByLabelText('Version')).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: 'Publish new version' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Say what changed in this version');

  await userEvent.type(screen.getByLabelText(/What changed\?/), 'Raised dog weight limit');
  await userEvent.click(screen.getByRole('button', { name: 'Publish new version' }));
  const sent = onSubmit.mock.calls[0]![0];
  expect(sent.changeNote).toBe('Raised dog weight limit');
  expect(sent.content).not.toHaveProperty('version');
});

it('new: edits rules and the parameters table', async () => {
  const { onSubmit, onCancel } = setup({ kind: 'new', initial: EMPTY_POLICY });
  expect(screen.queryByRole('group', { name: 'Where should this go?' })).toBeNull();
  expect(screen.queryByLabelText(/What changed\?/)).toBeNull();
  expect(screen.getByText('No numeric limits in this policy.')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Publish policy' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Give the policy a title');

  await userEvent.type(screen.getByLabelText(/^Title/), 'Pool and gym rules');
  await userEvent.selectOptions(screen.getByLabelText('Area'), 'facility');
  await userEvent.type(screen.getByRole('textbox', { name: 'Rules residents are told' }), 'Up to {{maxGuests} guests per apartment.');
  await userEvent.click(screen.getByRole('button', { name: 'Add parameter' }));
  await userEvent.type(screen.getByLabelText('Parameter 1 label'), 'Pool guests per apartment');
  await userEvent.type(screen.getByLabelText('Parameter 1 key'), 'max Guests!');
  await userEvent.type(screen.getByLabelText('Parameter 1 value'), '4');
  await userEvent.type(screen.getByLabelText('Parameter 1 unit'), 'guests');
  await userEvent.click(screen.getByRole('button', { name: 'Publish policy' }));

  expect(onSubmit.mock.calls[0]![0].content).toMatchObject({
    title: 'Pool and gym rules',
    area: 'facility',
    documentName: 'Pool and gym rules',
    rules: ['Up to {maxGuests} guests per apartment.'],
    parameters: [{ label: 'Pool guests per apartment', key: 'maxGuests', value: 4, unit: 'guests' }],
  });

  await userEvent.click(screen.getByRole('button', { name: 'Remove parameter 1' }));
  expect(screen.getByText('No numeric limits in this policy.')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(onCancel).toHaveBeenCalled();
});

it('shows a problem the backend reported', () => {
  setup({ error: 'Rules use {petMaxKg} but no parameter has that key' });
  expect(screen.getByRole('alert')).toHaveTextContent('Rules use {petMaxKg} but no parameter has that key');
});
