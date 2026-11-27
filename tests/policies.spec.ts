import { expect, test } from '@playwright/test';
import { admin, login, password } from './support/session';

test.skip(!password, 'Set E2E_PASSWORD to the backend SEED_PASSWORD');

/**
 * Real upload through the backend's policy agent (Ollama), so it needs the job worker running.
 * On the seed (Pet policy v3.2) the sample publishes v3.3; on a later run it publishes the next version.
 */
test('the pet update sample publishes the next pet policy version and the history keeps the old one', async ({ page }) => {
  test.setTimeout(300_000);
  await login(page, admin, '/policies');
  const petCard = page.getByRole('region', { name: 'Pet policy', exact: true });
  const before = (await petCard.getByText(/^Published v/).textContent())!.replace('Published ', '');

  await page.getByRole('button', { name: 'Upload policy document' }).click();
  await expect(page.getByRole('heading', { name: 'Upload a policy document' })).toBeVisible();
  await page.getByRole('button', { name: 'Use sample: Pet policy update v3.3 (replaces v3.2)' }).click();
  await expect(page.getByLabel('Or paste the text')).toHaveValue(/Version 3\.3, effective 1 January 2027/);
  await page.getByRole('button', { name: 'Read with AI and draft configuration' }).click();

  // Reading: the live trace, then the review form once the agent has drafted it.
  await expect(page).toHaveURL(/\/policies\/upload\?draft=/);
  await expect(page.getByRole('heading', { name: 'Reading Pet_Policy_Update_v3.3.txt' })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: /…$/ }).first()).toBeVisible();
  const review = page.getByRole('form', { name: 'Review policy draft' });
  await expect(review).toBeVisible({ timeout: 240_000 });

  await expect(review.getByLabel('Version', { exact: true })).toHaveValue('v3.3');
  const replace = review.getByRole('radio', { name: new RegExp(`Replace Pet policy ${before.replace('.', '\\.')} as a new version`) });
  await expect(replace).toBeChecked();
  await expect(review.getByLabel('Parameter 1 key')).toBeVisible();

  // Flagged points are required checkboxes (the sample's unspecified deposit is always flagged).
  const flagged = review.getByRole('checkbox');
  expect(await flagged.count()).toBeGreaterThan(0);
  await review.getByRole('button', { name: 'Publish policy' }).click();
  await expect(review.getByRole('alert')).toHaveText('Tick each flagged point once you’ve resolved it in the rules');
  for (const box of await flagged.all()) await box.check();
  await review.getByRole('button', { name: 'Publish policy' }).click();

  // Back on the list: the new version, with the history open and the old version kept.
  await expect(page).toHaveURL(/\/policies\?published=|\/policies$/);
  const expected = before === 'v3.2' ? 'v3.3' : null;
  const pill = petCard.getByText(/^Published v/);
  if (expected) await expect(pill).toHaveText(`Published ${expected}`);
  else await expect(pill).not.toHaveText(`Published ${before}`);
  const history = petCard.getByRole('list', { name: 'Version history of Pet policy' });
  await expect(history).toBeVisible();
  const rows = history.getByRole('listitem');
  await expect(rows.first()).toContainText('Current');
  if (expected) await expect(rows.first()).toContainText(expected);
  // The new row's note also mentions the old version ("Replaced v3.2 from …"), so match the row that starts with it.
  await expect(rows.filter({ hasText: new RegExp(`^${before.replace('.', '\\.')}`) })).toContainText('Superseded');
});

test('editing a policy publishes the next version with the change note', async ({ page }) => {
  await login(page, admin, '/policies');
  const card = page.getByRole('region', { name: 'Parking rules', exact: true });
  const before = (await card.getByText(/^Published v/).textContent())!.replace('Published ', '');

  // Policies are an accordion: only the first starts open.
  const toggle = card.getByRole('button', { name: /^Parking rules/ });
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
  await card.getByRole('button', { name: 'Edit Parking rules' }).click();
  const form = page.getByRole('form', { name: 'Edit policy' });
  await expect(page.getByRole('heading', { name: `Edit Parking rules ${before}` })).toBeVisible();
  await expect(form.getByLabel('Version', { exact: true })).toBeDisabled();
  await form.getByRole('button', { name: 'Publish new version' }).click();
  await expect(form.getByRole('alert')).toHaveText('Say what changed in this version');

  await form.getByLabel(/What changed\?/).fill('Clarified clamping wording');
  await form.getByRole('button', { name: 'Publish new version' }).click();
  await expect(page).toHaveURL(/\/policies(\?published=.*)?$/);
  await expect(card.getByText(/^Published v/)).not.toHaveText(`Published ${before}`);
  const rows = card.getByRole('list', { name: 'Version history of Parking rules' }).getByRole('listitem');
  await expect(rows.first()).toContainText('Clarified clamping wording');
  await expect(rows.filter({ hasText: new RegExp(`^${before.replace('.', '\\.')}`) })).toContainText('Superseded');
});
