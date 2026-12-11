import { test, expect } from "@playwright/test";
test("foundation shell is visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "OpenSusty" })).toBeVisible();
  await expect(page.getByText("Development foundation")).toBeVisible();
});
