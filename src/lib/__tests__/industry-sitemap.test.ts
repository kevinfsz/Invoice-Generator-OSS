import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";
import { allLocales, fileLocaleToPath } from "@/lib/i18n";
import dataset from "../../../seo-industries.json";

it("lists each localized canonical industry URL exactly once without unprefixed aliases", () => {
  const raw = readFileSync("public/sitemap.xml", "utf8");
  const xml = new DOMParser().parseFromString(raw, "application/xml");
  expect(xml.querySelector("parsererror")).toBeNull();
  const urls = Array.from(xml.querySelectorAll("loc"), el => new URL(el.textContent));
  expect(new Set(urls.map(url => url.origin)).size).toBe(1);
  const paths = urls.map(url => url.pathname);
  expect(new Set(paths).size).toBe(paths.length);
  const expected = allLocales.flatMap(locale => {
    const prefix = fileLocaleToPath(locale);
    return [prefix + "industries", ...dataset.map(d => prefix + "industry/" + d.slug)];
  });
  expect(paths.filter(path => path.includes("/industr"))).toHaveLength(expected.length);
  expect(paths).toEqual(expect.arrayContaining(expected));
});

function generate(catalog: unknown) {
  const cwd = mkdtempSync(join(tmpdir(), "industry-sitemap-"));
  try {
    mkdirSync(join(cwd, "public"));
    const output = join(cwd, "public/sitemap.xml");
    writeFileSync(output, "previous sitemap");
    writeFileSync(join(cwd, "seo-industries.json"), JSON.stringify(catalog));
    const result = spawnSync(process.execPath, [resolve("scripts/generate-sitemap.js")], {
      cwd, encoding: "utf8", env: { ...process.env, VITE_SITE_URL: "https://example.org/" },
    });
    if (result.error) throw result.error;
    return { status: result.status, xml: readFileSync(output, "utf8") };
  } finally {
    rmSync(cwd, { recursive: true });
  }
}

it("generates the checked-in sitemap using the configured origin", () => {
  const result = generate(dataset);
  expect(result.status).toBe(0);
  const saved = readFileSync("public/sitemap.xml", "utf8").replace(/\r\n/g, "\n");
  const site = new URL(saved.match(/<loc>(.*?)<\/loc>/)[1]);
  expect(result.xml.split("https://example.org").join(site.origin)).toBe(saved);
});

const [valid] = dataset;

it.each([
  { catalog: [] },
  { catalog: [valid, valid] },
  { catalog: [{ ...valid, slug: "../other&path" }] },
  { catalog: [{ ...valid, faqs: [] }] },
  { catalog: [{ ...valid, defaultLineItems: [{ description: "Design", price: -10 }] }] },
])("leaves the last sitemap intact on an invalid catalog %#", ({ catalog }) => {
  expect(generate(catalog)).toEqual({ status: 1, xml: "previous sitemap" });
});
