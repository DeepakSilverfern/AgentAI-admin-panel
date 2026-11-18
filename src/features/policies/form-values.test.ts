import { formProblem, toContent, toFormValues } from './form-values';

const pet = {
  title: 'Pet policy',
  area: 'pet' as const,
  documentName: 'Community Handbook',
  version: 'v3.2',
  effectiveDate: '',
  summary: '',
  ruleTemplates: ['Up to 2 pets per apartment.', 'Dogs up to {petMaxKg} kg are allowed.'],
  parameters: [{ key: 'petMaxKg', label: 'Max dog weight without exception', value: 25, unit: 'kg' }],
  approvals: [{ when: 'Dog above the weight limit', approver: 'Property Admin' }],
  requiredDocuments: ['Vaccination card'],
  keywords: ['pet', 'dog'],
};

it('round-trips a policy through the form, keeping {key} placeholders', () => {
  const v = toFormValues(pet);
  expect(v.rules).toBe('Up to 2 pets per apartment.\nDogs up to {petMaxKg} kg are allowed.');
  expect(v.approvals).toBe('Dog above the weight limit → Property Admin');
  expect(v.keywords).toBe('pet, dog');
  const { ruleTemplates, ...rest } = pet;
  expect(toContent(v)).toEqual({ ...rest, rules: ruleTemplates });
});

it('parses one entry per line and fills the defaults the mockup used', () => {
  const v = toFormValues(pet);
  const content = toContent({
    ...v,
    documentName: '  ',
    rules: '  First rule. \n\n Second rule.\n',
    approvals: 'Trainer registration -> Community Manager\nDog above 30 kg',
    keywords: 'Pool, GYM ,, swim',
  });
  expect(content.documentName).toBe('Pet policy');
  expect(content.rules).toEqual(['First rule.', 'Second rule.']);
  expect(content.approvals).toEqual([
    { when: 'Trainer registration', approver: 'Community Manager' },
    { when: 'Dog above 30 kg', approver: 'Property Admin' },
  ]);
  expect(content.keywords).toEqual(['pool', 'gym', 'swim']);
});

it('reports what to fix before sending', () => {
  const v = toFormValues(pet);
  expect(formProblem(toContent(v))).toBeNull();
  expect(formProblem(toContent({ ...v, title: ' ' }))).toBe('Give the policy a title');
  expect(formProblem(toContent({ ...v, rules: '' }))).toBe('Add at least one rule');
  expect(formProblem(toContent({ ...v, parameters: [{ ...v.parameters[0]!, key: '' }] }))).toBe('Give each parameter a label and a key');
});
