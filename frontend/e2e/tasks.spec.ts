import { expect, test } from "@playwright/test";

test("a user can create and complete a task", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "A tiny workflow with a serious contract." })).toBeVisible();
  await page.getByLabel("New task").fill("Verify the browser contract");
  await page.getByRole("button", { name: "Add task" }).click();

  const task = page.getByRole("listitem").filter({ hasText: "Verify the browser contract" });
  await expect(task).toContainText("Open");
  await task.getByRole("button", { name: "Complete" }).click();
  await expect(task).toContainText("Completed");
});
