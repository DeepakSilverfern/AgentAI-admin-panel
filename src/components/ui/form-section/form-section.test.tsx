import { render, screen } from '@testing-library/react';
import { FormSection } from './form-section';

it('names the section by its title and shows the hint', () => {
  render(
    <FormSection title="Rules residents are told" hint="One per line.">
      <textarea aria-label="Rules" />
    </FormSection>,
  );
  const section = screen.getByRole('region', { name: 'Rules residents are told' });
  expect(section).toHaveTextContent('One per line.');
  expect(section).toContainElement(screen.getByLabelText('Rules'));
});

it('uses the amber box for flagged points', () => {
  render(
    <FormSection title="The agent flagged 1 point to resolve before publishing" tone="agent">
      <span>Deposit amount is unspecified.</span>
    </FormSection>,
  );
  expect(screen.getByRole('region')).toHaveClass('bg-warning-soft');
});
