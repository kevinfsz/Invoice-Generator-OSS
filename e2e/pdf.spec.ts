import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

function pageCount(bytes: Buffer) {
  return bytes.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length ?? 0;
}

test("long invoices span A4 pages in downloads and browser printing", async ({ page }) => {
  await page.goto("/en/");
  await page.locator("#companyName").fill("Studio");
  await page.locator("#clientName").fill("Client");
  await page.locator("#description-1").fill("AB".repeat(120));
  await page.locator("#notes").fill(
    Array.from({ length: 145 }, (_, index) => `Note ${index} about payment`).join("\n")
  );

  const download = page.waitForEvent("download");
  const button = page.locator("#invoice-builder").getByRole("button", { name: "Download PDF" });
  await button.click();
  const file = await readFile(await (await download).path());
  expect(pageCount(file)).toBeGreaterThanOrEqual(3);
  await expect(page.locator(".for-pdf")).toHaveCount(0);

  await page.emulateMedia({ media: "print" });
  await expect(button).toBeHidden();
  const invoice = page.locator("#invoice-preview-content");
  await expect(invoice).toBeVisible();
  await expect(invoice).toHaveCSS("max-height", "none");
  const wrapper = invoice.locator(".items-wrapper");
  expect(await wrapper.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(pageCount(await page.pdf({ preferCSSPageSize: true }))).toBeGreaterThanOrEqual(3);
});
