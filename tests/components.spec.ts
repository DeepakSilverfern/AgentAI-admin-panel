import { expect, test } from '@playwright/test';

test('component demo renders every primitive in light and dark', async ({ page }) => {
  await page.goto('/dev/components');
  const light = page.locator('[data-theme-scope="light"]');
  const dark = page.locator('[data-theme-scope="dark"]');
  for (const scope of [light, dark]) {
    for (const heading of ['Buttons', 'Pills and count', 'KPIs', 'Cards', 'Lists and panel grid', 'Units and residents', 'Agent trace', 'Chips', 'Banners', 'Data table', 'Form controls', 'File upload', 'Empty state and skeleton', 'Dialogs and toast', 'Sidebar navigation', 'Page header']) {
      await expect(scope.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    }
  }
  // Token values resolve per scope.
  const bg = async (sel: string) => page.locator(sel).evaluate((el) => getComputedStyle(el).getPropertyValue('--surface').trim());
  expect(await bg('[data-theme-scope="light"]')).toBe('#ffffff');
  expect(await bg('[data-theme-scope="dark"]')).toBe('#0e1526');

  await page.screenshot({ path: 'test-results/components-full.png', fullPage: true });
});

test('dialog opens and closes with Escape', async ({ page }) => {
  await page.goto('/dev/components');
  const light = page.locator('[data-theme-scope="light"]');
  await light.getByRole('button', { name: 'Open dialog' }).click();
  await expect(page.getByRole('dialog', { name: 'Pause the visitor agent?' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Pause the visitor agent?' })).toBeHidden();
});
