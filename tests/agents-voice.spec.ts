import { expect, test, type Page } from '@playwright/test';
import { admin, login, password } from './support/session';

test.skip(!password, 'Set E2E_PASSWORD to the backend SEED_PASSWORD');

/** Opens the assistant and types a command (speaking needs a real microphone; the same command path runs). */
async function ask(page: Page, text: string) {
  const panel = page.getByRole('dialog', { name: 'Voice assistant' });
  if (!(await panel.isVisible())) await page.getByRole('button', { name: 'Open voice assistant' }).click();
  // Opening may start listening when the browser has a microphone; typing works either way.
  const stop = panel.getByRole('button', { name: 'Stop' });
  if (await stop.isVisible()) await stop.click();
  await panel.getByRole('textbox', { name: 'Type a command' }).fill(text);
  await panel.getByRole('button', { name: 'Go' }).click();
  await expect(panel.getByText('Working on it…')).toHaveCount(0, { timeout: 20_000 });
  return panel;
}

test('the AI Agent Centre shows agents, the actions feed with reasoning, and exceptions', async ({ page }) => {
  await login(page, admin, '/agents');
  await expect(page.getByRole('heading', { name: 'AI Agent Centre' })).toBeVisible();
  const visitor = page.getByRole('article', { name: 'Visitor & Access Management' });
  await expect(visitor).toContainText(/\d+ actions today · [\d,]+ handled in 30 days/);
  await expect(page.getByRole('heading', { name: 'Exceptions and handoffs' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Agent actions' }).getByRole('listitem').first()).toContainText('Source:');
});

// Leaves the visitor agent active again.
test('"Pause the visitor agent" pauses it', async ({ page }) => {
  await login(page, admin, '/agents');
  const card = page.getByRole('article', { name: 'Visitor & Access Management' });
  await expect(card.getByText(/^(Active|Paused)$/)).toBeVisible();
  if (await card.getByRole('button', { name: 'Resume agent' }).isVisible()) await card.getByRole('button', { name: 'Resume agent' }).click();
  await expect(card.getByText('Active', { exact: true })).toBeVisible();

  const panel = await ask(page, 'Pause the visitor agent');
  await expect(panel).toContainText(/Paused|paused/);
  await expect(page).toHaveURL(/\/agents#visitor$/);
  await expect(card.getByText('Paused', { exact: true })).toBeVisible();

  await card.getByRole('button', { name: 'Resume agent' }).click();
  await expect(card.getByText('Active', { exact: true })).toBeVisible();
});

// A pet exception exists only after a resident registers a dog over the limit and uploads its documents.
test('"Approve the pet exception" asks for confirmation, then approves', async ({ page }) => {
  await login(page, admin, '/approvals');
  await expect(page.getByRole('article').first()).toBeVisible();
  const pending = page.getByRole('article').filter({ hasText: 'Pet policy exception' }).filter({ has: page.getByRole('button', { name: /^Approve / }) });
  test.skip((await pending.count()) === 0, 'No pending pet exception: register a dog over the weight limit in the resident app first');

  const panel = await ask(page, 'Approve the pet exception');
  const yes = panel.getByRole('button', { name: 'Yes' });
  await expect(yes).toBeVisible();
  await expect(page).toHaveURL(/\/approvals#/);
  await yes.click();
  await expect(panel).toContainText(/Approved/);
  await expect(yes).toHaveCount(0);
});

// Same confirmation path on the seeded renovation APR-1180; `pnpm db:seed` in resident-backend sets it back to Pending.
test('a voice approval waits for "yes" and then shows the decided state', async ({ page }) => {
  await login(page, admin, '/approvals');
  const card = page.getByRole('article', { name: 'Replace balcony floor tiles' });
  await expect(card).toBeVisible();
  test.skip(!(await card.getByRole('button', { name: 'Approve Replace balcony floor tiles' }).isVisible()), 'APR-1180 is already decided; re-seed the backend');

  const panel = await ask(page, 'Approve the balcony renovation');
  await expect(panel.getByRole('button', { name: 'Yes' })).toBeVisible();
  await expect(card.getByText('Pending', { exact: true })).toBeVisible();

  await panel.getByRole('button', { name: 'Yes' }).click();
  await expect(panel).toContainText(/Approved/);
  await expect(card.getByText('Approved', { exact: true })).toBeVisible();
});
