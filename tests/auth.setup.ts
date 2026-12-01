import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

// 1. Setup login for customer user
setup('login', async ({ page }) => {
  await page.goto('/auth/login');
  await page.getByTestId('email').fill(process.env.USER_EMAIL!);
  await page.getByTestId('password').fill(process.env.USER_PASSWORD!);
  await page.getByTestId('login-submit').click();

  await expect(page.getByTestId('nav-menu')).toBeVisible();
  await page.context().storageState({ path: authFile });
});
