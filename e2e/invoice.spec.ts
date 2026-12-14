import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("save, clear, reload and export an invoice without leaking its details", async ({page}) => {
  const leaks: string[] = [];
  page.on("request", request => {
    if ((request.url() + request.postData()).includes("AcmeTestClient")) leaks.push(request.url());
  });
  await page.goto("/en/");
  await page.locator("#companyName").fill("Design Studio");
  await page.locator("#clientName").fill("AcmeTestClient");
  await page.locator("#description-1").fill("Design review");
  await page.locator("#quantity-1").fill("1.5");
  await page.locator("#rate-1").fill("8.03");
  await expect(page.locator("#invoice-preview-content")).toContainText("$12.05");
  const download = page.waitForEvent("download");
  await page.getByRole("button", {name:"Save draft",exact:true}).click();
  const draft = await (await download).path();
  page.on("dialog", dialog => dialog.accept());
  await page.getByRole("button", {name:"New invoice",exact:true}).click();
  await expect(page.locator("#clientName")).toHaveValue("");
  await page.locator("#open-draft").setInputFiles(draft);
  await expect(page.locator("#clientName")).toHaveValue("AcmeTestClient");
  const pdf = page.waitForEvent("download");
  await page.locator("#invoice-builder button").filter({hasText:/PDF/i}).first().click();
  const file = await readFile(await (await pdf).path());
  expect(file.subarray(0,5).toString()).toBe("%PDF-");
  expect(leaks).toEqual([]);
});

test("invalid drafts preserve the current client on mobile", async ({page}) => {
  await page.setViewportSize({width:375,height:812});
  await page.goto("/zh-cn/");
  await page.locator("#clientName").fill("测试客户");
  await page.locator("#open-draft").setInputFiles({
    name:"bad.json", mimeType:"application/json",buffer:Buffer.from("{}"),
  });
  await expect(page.getByText(/无法打开草稿/)).toBeVisible();
  await expect(page.locator("#clientName")).toHaveValue("测试客户");
});

test("a long draft makes a multi-page PDF and preserves the calendar date", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, timezoneId:"America/Los_Angeles" });
  await page.goto("/en/");
  const invoice = {
    companyName:"Example", companyAddress:"", companyVatNumber:"", clientName:"Customer", clientAddress:"",
    invoiceNumber:"2026-99", invoiceDate:"2026-02-01", dueDate:"2026-02-28", currency:"USD",
    notes:"Thank you", logo:"", isVatInvoice:false, taxRate:5, discountRate:10, shipping:2,
    lineItems:Array.from({length:50},(_,index)=>({description:"Service "+index,quantity:1,rate:2})),
  };
  page.on("dialog", dialog => dialog.accept());
  await page.locator("#open-draft").setInputFiles({
    name:"long.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({version:1,invoice})),
  });
  const preview = page.locator("#invoice-preview-content");
  await expect(preview).toContainText("Feb 1, 2026");
  await expect(preview).toContainText("$97.00");
  await expect(preview).toContainText("Service 49");
  const pdf = page.waitForEvent("download");
  await page.locator("#invoice-builder button").filter({hasText:/PDF/i}).first().click();
  const file = await readFile(await (await pdf).path());
  expect(file.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length).toBeGreaterThan(1);
  await page.close();
});
