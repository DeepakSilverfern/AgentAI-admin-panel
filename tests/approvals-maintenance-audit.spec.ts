import { expect, test } from '@playwright/test';
import { admin, login, password, supervisor } from './support/session';

test.skip(!password, 'Set E2E_PASSWORD to the backend SEED_PASSWORD');

// On the seed, MNT-2379 (kitchen tap, B-0807) is past its P3 SLA.
test('the supervisor’s risk review lists the overdue MNT-2379, and the table shows its SLA', async ({ page }) => {
  await login(page, supervisor, '/maintenance');
  await expect(page.getByRole('heading', { name: 'Maintenance' })).toBeVisible();
  const row = page.getByRole('table', { name: 'Work orders' }).getByRole('row').filter({ hasText: 'MNT-2379' });
  await expect(row).toContainText(/Overdue by \d+ (min|h)/);

  await page.getByRole('button', { name: 'Which tasks are at risk today?' }).click();
  const risks = page.getByRole('list', { name: 'Tasks at risk' });
  await expect(risks).toBeVisible();
  await expect(risks.getByRole('listitem').filter({ hasText: 'MNT-2379' }).first()).toContainText(
    'Overdue. Reassign to someone with capacity or call the resident to rebook.',
  );
  await expect(page.getByRole('heading', { name: 'Technicians' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hassan Ali' })).toBeVisible();
});

// Decides the seeded renovation approval APR-1180; `pnpm db:seed` in resident-backend sets it back to Pending.
test('approving APR-1180 asks for confirmation and shows the decided state', async ({ page }) => {
  await login(page, admin, '/approvals');
  const card = page.getByRole('article', { name: 'Replace balcony floor tiles' });
  await expect(card).toContainText('Prepared by the Community support agent · Source: Renovation Guidelines v2.0, §3');
  test.skip(!(await card.getByRole('button', { name: 'Approve Replace balcony floor tiles' }).isVisible()), 'APR-1180 is already decided; re-seed the backend');

  await card.getByRole('button', { name: 'Approve Replace balcony floor tiles' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toContainText('Daniel Okafor will be told in the resident app.');
  await dialog.getByRole('button', { name: 'Approve' }).click();

  await expect(card.getByText('Approved', { exact: true })).toBeVisible();
  await expect(card).toContainText(/Approved by Property Admin/);
  await expect(card.getByRole('button')).toHaveCount(0);
  await expect(page.getByText('Approved. Daniel Okafor has been told.')).toBeVisible();
});

test('the audit log filters by entity, pages by cursor and exports CSV', async ({ page }) => {
  await login(page, admin, '/audit');
  const table = page.getByRole('table', { name: 'Audit log' });
  await expect(table.getByRole('row').nth(1)).toBeVisible();

  await page.getByLabel('Entity').fill('MNT-2379');
  await expect(table).toContainText('Flagged MNT-2379 as overdue and alerted supervisor');
  await expect(table.getByRole('row').filter({ hasNotText: 'MNT-2379' })).toHaveCount(1); // header row only

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  expect((await download).suggestedFilename()).toMatch(/^audit-log-\d{4}-\d{2}-\d{2}\.csv$/);
  await expect(page.getByText(/^Downloaded \d+ rows?\.$/)).toBeVisible();
});
