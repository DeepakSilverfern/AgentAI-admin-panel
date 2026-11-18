import { defineConfig, devices } from '@playwright/test';

/**
 * E2E against a running resident-backend (API_URL in .env.local) with the seed data loaded.
 * Credentials come from the environment, never from the repo:
 *   E2E_PASSWORD (the backend's SEED_PASSWORD), optional E2E_ADMIN_EMAIL / E2E_RESIDENT_EMAIL / E2E_SUPERVISOR_EMAIL.
 */
const port = Number(process.env.PORT ?? 3001);

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  // One worker: every test logs in, and the backend rate-limits per IP.
  workers: 1,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } }],
  webServer: {
    command: `pnpm dev`,
    port,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
