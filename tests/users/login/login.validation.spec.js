import { test, expect } from '../../../fixtures/base.fixture.js';
import { optimumLoginUrl } from '../../../config/env.js';

test.describe('Users / customer — login (validation)', () => {
  test.use({ ignoreHTTPSErrors: true });

  test('requires email and password when fields are empty', async ({ page }) => {
    await page.goto(optimumLoginUrl(), { waitUntil: 'domcontentloaded' });

    await page.getByRole('textbox', { name: /Email/i }).clear();
    await page.locator('input[type="password"]').clear();
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(
      page.getByText('The Email Address field is required.', { exact: true })
    ).toBeVisible({ timeout: 15_000 });
    await expect(
      page.getByText('The Password field is required.', { exact: true })
    ).toBeVisible();
    await expect(page).toHaveURL(/\/Private\/Login/i);
  });
});
