import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

export default defineConfig({
  // Only browser tests live here; unit tests (*.test.ts under src/) belong to Vitest.
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['list']] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Demo mode runs the app with an in-browser backend, so no Supabase is needed.
    command: `npx vite --port ${PORT} --strictPort --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}`,
    env: { VITE_DEMO_MODE: 'true' },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
