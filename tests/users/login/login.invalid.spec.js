import { test, expect } from '../../../fixtures/base.fixture.js';
import { optimumLoginUrl } from '../../../config/env.js';

function randomEmail() {
  const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  return `invalid_${id}@example.com`;
}

function randomPassword() {
  return `WrongPass_${crypto.randomUUID().slice(0, 12)}`;
}

test.describe('Users / customer — login (invalid credentials)', () => {
  test.use({ ignoreHTTPSErrors: true });

  test('rejects invalid email and password', async ({ page }) => {
    await page.goto(optimumLoginUrl(), { waitUntil: 'domcontentloaded' });

    await page.getByRole('textbox', { name: /Email/i }).fill(randomEmail());
    await page.locator('input[type="password"]').fill(randomPassword());
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(
      page.getByText('Invalid User Name and/or Password', { exact: true })
    ).toBeVisible({ timeout: 15_000 });
    await expect(page).toHaveURL(/\/Private\/Login/i);
  });
});
