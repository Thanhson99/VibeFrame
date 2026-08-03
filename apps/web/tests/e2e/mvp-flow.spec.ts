import { expect, test } from "@playwright/test";

test("frontend MVP routes render login entry", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
});
