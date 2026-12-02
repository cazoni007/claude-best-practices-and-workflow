import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;
// Locally on Windows, the Edge already installed (no browser download); elsewhere and in CI,
// Playwright's Chromium (`npx playwright install chromium`)
const channel = isCI || process.platform !== 'win32' ? undefined : 'msedge';

/** End-to-end tests against the static build: run `npm run build` first */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    // Animations paused and every element revealed: stable pages for axe and assertions
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel } },
  ],
  webServer: {
    command: 'node scripts/serve-out.mjs 4173',
    url: 'http://localhost:4173/es/',
    reuseExistingServer: !isCI,
  },
});
