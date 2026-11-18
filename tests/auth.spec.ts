import { expect, test, type Page } from '@playwright/test';

const password = process.env.E2E_PASSWORD ?? '';
const admin = process.env.E2E_ADMIN_EMAIL ?? 'admin@marinacrest.test';
const resident = process.env.E2E_RESIDENT_EMAIL ?? 'aisha@marinacrest.test';
const supervisor = process.env.E2E_SUPERVISOR_EMAIL ?? 'karan@marinacrest.test';

test.skip(!password, 'Set E2E_PASSWORD to the backend SEED_PASSWORD');

const HOME_PROPERTY = process.env.E2E_PROPERTY_NAME ?? 'Marina Crest Residences';

async function login(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  // Accounts with several properties are asked to pick one.
  const picker = page.getByRole('combobox', { name: 'Property' });
  const outcome = await Promise.race([
    picker.waitFor().then(() => 'picker' as const),
    page.waitForURL((url) => url.pathname !== '/login').then(() => 'done' as const),
    page.getByRole('alert').filter({ hasText: /\S/ }).first().waitFor().then(() => 'error' as const),
  ]).catch(() => 'done' as const);
  if (outcome === 'picker') {
    await picker.selectOption({ label: HOME_PROPERTY });
    await page.getByRole('button', { name: 'Sign in' }).click();
  }
}

test('signed-out visitors are sent to login', async ({ page }) => {
  await page.goto('/approvals');
  await expect(page).toHaveURL(/\/login\?next=%2Fapprovals/);
});

test('property admin sees the admin shell', async ({ page, context }) => {
  await login(page, admin);
  await expect(page.getByRole('heading', { level: 1, name: 'Community overview' })).toBeVisible();
  // Property name comes from GET /v1/me.
  await expect(page.getByRole('navigation', { name: 'Admin' })).toContainText(HOME_PROPERTY);

  const nav = page.getByRole('navigation', { name: 'Admin' });
  for (const label of ['Dashboard', 'AI Agent Centre', 'Approvals', 'Maintenance', 'Community policies', 'Properties & Units', 'Residents', 'Audit log']) {
    await expect(nav.getByRole('link', { name: new RegExp(`^${label.replace(/[&]/g, '\\$&')}`) })).toBeVisible();
  }
  await expect(nav.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page');
  // Approvals count comes from GET /v1/dashboard (seed has one pending approval).
  await expect(nav.getByLabel(/approvals waiting for you/)).toBeVisible();

  await expect(page.getByRole('button', { name: 'Switch light or dark theme' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Mute voice replies|Unmute voice replies/ })).toBeEnabled();
  await expect(page.getByText('Live updates paused')).toHaveCount(0);

  // Tokens live only in httpOnly cookies.
  const cookies = await context.cookies();
  const access = cookies.find((c) => c.name === 'rs_admin_access');
  expect(access?.httpOnly).toBe(true);
  expect(await page.evaluate(() => document.cookie)).not.toContain('rs_admin');

  await nav.getByRole('link', { name: /^Approvals/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Approvals' })).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login/);
});

test('theme and mute toggles work in the shell', async ({ page }) => {
  await login(page, admin);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const before = await page.evaluate(() => document.documentElement.dataset.theme ?? 'system');
  await page.getByRole('button', { name: 'Switch light or dark theme' }).click();
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(after).not.toBe(before);

  const mute = page.getByRole('button', { name: /Mute voice replies|Unmute voice replies/ });
  await expect(mute).toBeEnabled();
  const wasPressed = await mute.getAttribute('aria-pressed');
  await mute.click();
  await expect(mute).toHaveAttribute('aria-pressed', wasPressed === 'true' ? 'false' : 'true');
  await expect(mute).toBeEnabled();
  // Restore so the seed user's preference is unchanged.
  await mute.click();
  await expect(mute).toHaveAttribute('aria-pressed', wasPressed ?? 'false');
});

test('a resident login is refused', async ({ page, context }) => {
  await login(page, resident);
  await expect(page.getByRole('alert').filter({ hasText: 'This account can’t use the admin panel' })).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
  expect((await context.cookies()).filter((c) => c.name.startsWith('rs_admin'))).toHaveLength(0);
});

test('maintenance supervisor sees only Maintenance', async ({ page }) => {
  await login(page, supervisor);
  await expect(page).toHaveURL(/\/maintenance$/);
  const nav = page.getByRole('navigation', { name: 'Admin' });
  await expect(nav.getByRole('link')).toHaveCount(1);
  await expect(nav.getByRole('link', { name: 'Maintenance' })).toBeVisible();
  await page.goto('/approvals');
  await expect(page.getByRole('heading', { name: 'Not available' })).toBeVisible();
});

test('wrong password shows an error', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(admin);
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Email or password is incorrect.' })).toBeVisible();
});

test('property switcher moves the session to another property', async ({ page }) => {
  await login(page, admin);
  await expect(page.getByRole('heading', { level: 1, name: 'Community overview' })).toBeVisible();
  const switcher = page.getByRole('combobox', { name: 'Property' });
  test.skip((await switcher.count()) === 0, 'Admin has only one property in this database');
  const other = (await switcher.locator('option').allTextContents()).find((name) => name !== HOME_PROPERTY)!;
  const nav = page.getByRole('navigation', { name: 'Admin' });

  await switcher.selectOption({ label: other });
  await expect(nav).toContainText(other);
  await expect(switcher.locator('option:checked')).toHaveText(other);
  await page.reload();
  await expect(nav).toContainText(other);

  // Switch back so later runs start from the home property.
  await page.getByRole('combobox', { name: 'Property' }).selectOption({ label: HOME_PROPERTY });
  await expect(nav).toContainText(HOME_PROPERTY);
});
