import { test, expect } from '../../fixtures/base.fixture.js';
import { adminLoginUrl } from '../../config/env.js';

test.describe('Admin', () => {
  test.use({ ignoreHTTPSErrors: true });

  test.skip('admin login — replace path in config/env.js and implement when ready', async ({
    page,
  }) => {
    await page.goto(adminLoginUrl(), { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/.+/);
  });
});
