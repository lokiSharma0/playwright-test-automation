// @ts-check
/**
 * Environment-driven URLs (local ASP.NET, staging, prod).
 * Example: OPTIMUM_BASE_URL=https://localhost:44321 npx playwright test
 */
export const optimumBaseUrl =
  process.env.OPTIMUM_BASE_URL ?? 'https://itapp.optimuminsurance.com.au';

/** Admin / back-office app when it differs from the customer app. */
export const adminBaseUrl =
  process.env.ADMIN_BASE_URL ?? optimumBaseUrl;

export const optimumPaths = {
  login: '/Private/Login',
};

export const adminPaths = {
  /** Set when you add admin login tests. */
  login: '/Admin/Login',
};

export function optimumLoginUrl() {
  return new URL(optimumPaths.login, `${optimumBaseUrl}/`).toString();
}

export function adminLoginUrl() {
  return new URL(adminPaths.login, `${adminBaseUrl}/`).toString();
}
