import { test, expect } from "@playwright/test";
import { env } from "../../src/config/env";

test("Login", async ({ page }) => {
  await page.goto("/auth/login");
  await page.getByTestId("email").pressSequentially(env.userEmail!);
  await page.getByTestId("password").pressSequentially(env.userPassword!);
  await page.getByTestId("login-submit").click();

  await expect(page.getByTestId("nav-menu")).toBeVisible();
});
