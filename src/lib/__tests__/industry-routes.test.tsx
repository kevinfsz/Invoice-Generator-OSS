import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "@/App";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", () => ({
    matches: false, addEventListener() {}, removeEventListener() {},
  }));
  vi.stubGlobal("fetch", async (url: string) => {
    if (!/^\/i18n\/[a-zA-Z-]+\.json$/.test(url)) throw new Error(url);
    return new Response(readFileSync(`public${url}`, "utf8"));
  });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  history.replaceState(null, "", "/");
});

async function openPage(path: string) {
  history.replaceState(null, "", path);
  await act(async () => root.render(<App />));
}

async function follow(path: string) {
  const link = container.querySelector<HTMLAnchorElement>(`a[href="${path}"]`);
  expect(link, path).toBeTruthy();
  await act(async () => link.click());
}

const values = () => Array.from(container.querySelectorAll("input"), input => input.value);
const notes = () => container.querySelector<HTMLTextAreaElement>("#notes").value;

it("offers only the editor PDF action, never a sample containing customer data", async () => {
  await openPage("/en/industry/graphic-designers-invoice-template");
  const client = container.querySelector<HTMLInputElement>("#clientName");
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(client, "Private Client");
    client.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(container.querySelector("#invoice-builder")?.textContent).toContain("Private Client");
  const article = container.querySelector("article");
  expect(article.textContent).not.toContain("Private Client");
  expect(article.textContent).not.toContain("Download Sample Invoice");
  expect(article.querySelector('a[href="#invoice-builder"]')?.textContent).toContain("Download PDF");
  expect(article.querySelector("button, a[download], a[href='#']")).toBeNull();
  await follow("/en/industry/freelance-writers-invoice-template");
  expect(container.querySelector<HTMLInputElement>("#clientName").value).toBe("");
});

async function search(term: string) {
  const input = container.querySelector("input");
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, term);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

it("uses the same localized template on the home page, in search, SEO and in the editor", async () => {
  const path = "/zh-cn/industry/graphic-designers-invoice-template";
  await openPage("/zh-cn/");
  expect(container.querySelector(`a[href="${path}"]`)?.textContent).toContain("平面设计");
  await follow("/zh-cn/industries");
  await search("不存在的行业");
  expect(container.textContent).toContain("没有匹配的行业");
  await search(" 平面设计 ");
  expect(container.textContent).toContain("1 个行业");
  expect(container.querySelectorAll('a[href^="/zh-cn/industry/"]')).toHaveLength(1);
  await vi.waitFor(() => {
    expect(document.head.querySelector('script[type="application/ld+json"]')?.textContent)
      .toContain("平面设计");
  });
  await follow(path);
  expect(container.querySelector("h1")?.textContent).toContain("平面设计");
  expect(values()).toContain("标志创意与设计");
  expect(notes()).toBe("付清全款后转让相关权利。");
  expect(container.querySelector("article")?.textContent).toContain("标志创意与设计");
  expect(container.querySelector('a[href*="construction-contractor"]')?.textContent).toContain("建筑");
  await vi.waitFor(() => {
    expect(document.title).toContain("平面设计");
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toMatch(/zh-cn\/industry\/graphic-designers-invoice-template$/);
  });
});

it("follows locale changes in browser history without keeping USD or the old language", async () => {
  const path = "/industry/graphic-designers-invoice-template";
  await openPage(path);
  expect(container.querySelector("#currency")?.textContent).toContain("USD");
  await act(async () => {
    history.replaceState(null, "", "/zh-cn" + path);
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  expect(container.querySelector('a[href="#invoice-builder"]')?.textContent).toBe("开始编辑");
  expect(container.querySelector("#currency")?.textContent).toContain("CNY");
});

it("rejects a partial slug and offers the current locale's directory", async () => {
  await openPage("/fr/industry/invoice");
  expect(container.querySelector("#invoice-builder")).toBeNull();
  expect(container.querySelector("h1")?.textContent).toContain("404");
  await follow("/fr/industries");
  expect(container.querySelectorAll('a[href^="/fr/industry/"]')).toHaveLength(25);
});

it("loads the new items, notes and VAT mode when following related templates", async () => {
  await openPage("/en/industry/graphic-designers-invoice-template");
  expect(values()).toContain("Logo concept & design package");
  expect(notes()).toBe("Rights transferred upon full payment.");
  await follow("/en/industry/construction-contractor-invoice-template");
  expect(values()).toContain("Labor — framing crew (hours)");
  expect(notes()).toBe("Payment due upon completion. Warranty valid for 1 year.");
  await follow("/en/industry/proforma-invoice-international-trade");
  expect(notes()).toBe("");
  expect(container.querySelector<HTMLInputElement>('#invoice-builder [role="switch"]').checked).toBe(true);
});
