import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4173/summer-soundscape/';

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env['CI'],
  use: { baseURL: url },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
  // Serves dist/, so build first (`pnpm test:e2e` does).
  webServer: { command: 'pnpm serve --port 4173 --strictPort', url },
});
