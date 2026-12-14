import { expect, test } from "@playwright/test";

test("industry links navigate without exporting customer data or reusing another invoice", async ({ page }) => {
  const downloads: string[] = [];
  page.on("download", file => downloads.push(file.suggestedFilename()));
  await page.goto("/zh-cn/industries");
  await page.getByRole("searchbox").fill("平面设计");
  await page.getByRole("link", { name: /平面设计师/ }).click();
  await expect(page.locator("#description-1")).toHaveValue("标志创意与设计");
  await page.locator("#clientName").fill("Private Client");
  await expect(page.locator("#invoice-preview-content")).toContainText("Private Client");

  await page.locator('article a[href="#invoice-builder"]').click();
  await expect(page).toHaveURL(/#invoice-builder$/);
  await expect(page.locator("#clientName")).toHaveValue("Private Client");
  await expect(page.locator("#invoice-builder button").filter({ hasText: /PDF/i })).toBeVisible();
  await page.getByRole("link", { name: "建筑承包商" }).click();
  await expect(page.getByRole("heading", { name: "建筑承包商发票模板" })).toBeInViewport();
  await expect(page.locator("#description-1")).toHaveValue("框架施工人工费（按小时）");
  await expect(page.locator("#clientName")).toHaveValue("");
  await expect(page.locator("#invoice-preview-content")).not.toContainText("Private Client");
  expect(downloads).toEqual([]);
});
