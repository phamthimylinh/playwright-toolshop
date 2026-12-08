import { test, expect } from "@playwright/test";
import { env } from "../../src/config/env";

test.skip("Login", async ({ page }) => {
  await page.goto("/auth/login");
  await page.getByTestId("email").pressSequentially(env.userEmail!, { delay: 50 });
  await page.getByTestId("password").pressSequentially(env.userPassword!, { delay: 50 });
  await page.getByTestId("login-submit").click();

  await expect(page.getByTestId("nav-menu")).toBeVisible();
});
