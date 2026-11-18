import { expect, test, type Page } from '@playwright/test';
import { admin, HOME_PROPERTY, login, password } from './support/session';

test.skip(!password, 'Set E2E_PASSWORD to the backend SEED_PASSWORD');

/** Text of every body row, so two properties' lists can be compared. */
async function rowsOf(page: Page, table: string): Promise<string[]> {
  const t = page.getByRole('table', { name: table });
  await expect(t).toBeVisible();
  return t.locator('tbody tr').allTextContents();
}

async function otherProperty(page: Page): Promise<string | null> {
  const switcher = page.getByRole('combobox', { name: 'Property' });
  if ((await switcher.count()) === 0) return null;
  return (await switcher.locator('option').allTextContents()).find((n) => n !== HOME_PROPERTY) ?? null;
}

async function switchTo(page: Page, name: string) {
  await page.getByRole('combobox', { name: 'Property' }).selectOption({ label: name });
  await expect(page.getByRole('navigation', { name: 'Admin' })).toContainText(name);
}

test('switching property changes the units, buildings and residents lists', async ({ page }) => {
  await login(page, admin, '/properties');
  await expect(page.getByRole('heading', { level: 1, name: 'Properties & Units' })).toBeVisible();
  const other = await otherProperty(page);
  test.skip(!other, 'Admin has only one property in this database');

  try {
    // Properties & Units: buildings and units both belong to the new property.
    await expect(page.getByText(`at ${HOME_PROPERTY}.`)).toBeVisible();
    const homeUnits = await rowsOf(page, 'Units');
    const homeBuildings = await page.getByText(/: units occupied$/).allTextContents();
    expect(homeUnits.length).toBeGreaterThan(0);

    await switchTo(page, other!);
    await expect(page).toHaveURL(/\/properties$/);
    await expect(page.getByText(`at ${other}.`)).toBeVisible();
    await expect.poll(() => rowsOf(page, 'Units')).not.toEqual(homeUnits);
    for (const row of await rowsOf(page, 'Units')) expect(homeUnits).not.toContain(row);
    await expect.poll(() => page.getByText(/: units occupied$/).allTextContents()).not.toEqual(homeBuildings);

    // Residents: switching back from the other property brings the home list back.
    await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Residents' }).click();
    await expect(page.getByText(`at ${other}.`)).toBeVisible();
    const otherResidents = await rowsOf(page, 'Residents');

    await switchTo(page, HOME_PROPERTY);
    await expect(page).toHaveURL(/\/residents$/);
    await expect(page.getByText(`at ${HOME_PROPERTY}.`)).toBeVisible();
    await expect.poll(() => rowsOf(page, 'Residents')).not.toEqual(otherResidents);
    const homeResidents = await rowsOf(page, 'Residents');
    expect(homeResidents.length).toBeGreaterThan(0);
    for (const row of homeResidents) expect(otherResidents).not.toContain(row);

    // A search typed for one property is dropped on switch.
    await page.getByLabel('Search residents').fill('zzz-no-match');
    await expect(page.getByText('No residents match.')).toBeVisible();
    await switchTo(page, other!);
    await expect(page.getByLabel('Search residents')).toHaveValue('');
    await expect.poll(() => rowsOf(page, 'Residents')).toEqual(otherResidents);
  } finally {
    // Later runs start from the home property.
    const nav = page.getByRole('navigation', { name: 'Admin' });
    if (!(await nav.textContent())?.includes(HOME_PROPERTY)) await switchTo(page, HOME_PROPERTY);
  }
});

test('switching on a unit or resident page returns to that list for the new property', async ({ page }) => {
  await login(page, admin, '/properties');
  await expect(page.getByRole('heading', { level: 1, name: 'Properties & Units' })).toBeVisible();
  const other = await otherProperty(page);
  test.skip(!other, 'Admin has only one property in this database');

  try {
    await page.getByRole('table', { name: 'Units' }).getByRole('link').first().click();
    await expect(page.getByRole('heading', { level: 1, name: /^Unit / })).toBeVisible();
    await switchTo(page, other!);
    await expect(page).toHaveURL(/\/properties$/);
    await expect(page.getByText(`at ${other}.`)).toBeVisible();

    await page.goto('/residents');
    await page.getByRole('table', { name: 'Residents' }).getByRole('link').first().click();
    await expect(page.getByRole('heading', { name: 'Occupancy', exact: true })).toBeVisible();
    await switchTo(page, HOME_PROPERTY);
    await expect(page).toHaveURL(/\/residents$/);
    await expect(page.getByText(`at ${HOME_PROPERTY}.`)).toBeVisible();
  } finally {
    const nav = page.getByRole('navigation', { name: 'Admin' });
    if (!(await nav.textContent())?.includes(HOME_PROPERTY)) await switchTo(page, HOME_PROPERTY);
  }
});
