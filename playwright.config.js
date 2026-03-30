// @ts-check
import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * @see https://playwright.dev/docs/test-configuration
 */
const headed =
  process.env.PLAYWRIGHT_HEADED === '1' ||
  (!process.env.CI && process.env.PW_HEADLESS !== '1');

/** `npx playwright test --ui` — slow down so you can follow each step in the UI. */
const uiMode = process.argv.includes('--ui');

/** Optional override (ms), e.g. PLAYWRIGHT_SLOW_MO=1200 */
const slowMoEnv = Number(process.env.PLAYWRIGHT_SLOW_MO);
const slowMoOverride =
  process.env.PLAYWRIGHT_SLOW_MO !== undefined && !Number.isNaN(slowMoEnv)
    ? slowMoEnv
    : undefined;

function resolveSlowMo() {
  if (process.env.CI) return undefined;
  if (slowMoOverride !== undefined) return slowMoOverride;
  if (uiMode) return 900;
  if (headed) return 400;
  return undefined;
}

const slowMo = resolveSlowMo();

export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: 'http://localhost:3000',

    /*
     * Visible browser: default when CI is unset. If your shell sets CI=true, either unset it or use
     *   PLAYWRIGHT_HEADED=1 npx playwright test ...
     * Force headless locally: PW_HEADLESS=1
     */
    headless: !headed,

    /*
     * Pause between Playwright actions (ms): stronger in UI mode, lighter when headed CLI.
     * Override anytime: PLAYWRIGHT_SLOW_MO=1500 npx playwright test ...
     */
    launchOptions: slowMo !== undefined ? { slowMo } : undefined,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});

