import type { Page } from '@playwright/test';

export const password = process.env.E2E_PASSWORD ?? '';
export const admin = process.env.E2E_ADMIN_EMAIL ?? 'admin@marinacrest.test';
export const resident = process.env.E2E_RESIDENT_EMAIL ?? 'aisha@marinacrest.test';
export const supervisor = process.env.E2E_SUPERVISOR_EMAIL ?? 'karan@marinacrest.test';
export const HOME_PROPERTY = process.env.E2E_PROPERTY_NAME ?? 'Marina Crest Residences';

/**
 * Signs in; accounts with several properties pick HOME_PROPERTY. `next` lands straight on that page,
 * which skips the dashboard's requests (the backend allows 120 requests a minute per IP).
 */
export async function login(page: Page, email: string, next?: string) {
  await page.goto(next ? `/login?next=${encodeURIComponent(next)}` : '/login');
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
