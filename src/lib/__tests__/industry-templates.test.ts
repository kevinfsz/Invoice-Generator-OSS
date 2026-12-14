import { expect, it } from "vitest";
import { applyIndustryTemplate } from "@/lib/utils";
import { allLocales } from "@/lib/i18n";
import { getIndustries } from "@/lib/industry";
import dataset from "../../../seo-industries.json";

const base = { items: [{ description: "Existing", price: 75 }], notes: "Net 15", currency: "CAD", taxLabel: "Tax" };

it.each(["", "invoice", "non-construction", "graphic-designers", "international-fiction"])(
  "never replaces existing lines or applies clauses for an unknown identifier %j", slug => {
    expect(applyIndustryTemplate(slug, base)).toEqual(base);
  },
);

it("copies template lines independently and keeps supplied currency and ordinary terms", () => {
  for (const entry of dataset) {
    const result = applyIndustryTemplate(entry.slug.toUpperCase(), base);
    expect(result.items).toEqual(entry.defaultLineItems);
    expect(result.items[0]).not.toBe(entry.defaultLineItems[0]);
    expect(result.currency).toBe("CAD");
  }
  expect(applyIndustryTemplate("photography-invoice-template", base).notes).toBe("Net 15");
  expect(base.items[0].price).toBe(75);
});

it("retains explicit legacy template identifiers", () => {
  expect(applyIndustryTemplate("proforma").taxLabel).toBe("VAT/GST");
  expect(applyIndustryTemplate("construction").notes).toContain("Warranty");
  expect(applyIndustryTemplate("graphic-design").notes).toContain("Rights");
});

it.each(allLocales)("keeps all 25 %s listings and form defaults aligned", locale => {
  const list = getIndustries(locale);
  expect(new Set(list.map(item => item.slug)).size).toBe(25);
  for (const entry of list) {
    const source = dataset.find(item => item.slug === entry.slug);
    const result = applyIndustryTemplate(entry.slug, undefined, locale);
    expect(result.items).toEqual(entry.defaultLineItems);
    expect(result.items.map(item => item.price)).toEqual(source.defaultLineItems.map(item => item.price));
    expect(result.currency).toBe({ en: "USD", es: "EUR", "pt-BR": "BRL", de: "EUR", fr: "EUR", "zh-CN": "CNY" }[locale]);
    if (locale === "en") continue;
    expect(entry.industryName).not.toBe(source.industryName);
    expect(entry.seoDescription).not.toBe(source.seoDescription);
    expect(entry.heroTitle).toContain(entry.industryName);
    if (source.notes) expect(result.notes).not.toBe(source.notes);
  }
});
