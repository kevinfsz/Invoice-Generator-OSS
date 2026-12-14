import dataset from "../../seo-industries.json";

import { industryCopy } from "./industryCopy";
import { getDefaultCurrency } from "./intl";
import type { FileLocale } from "./i18n";

export type IndustryData = Omit<(typeof dataset)[number], "notes" | "taxLabel"> & {
  notes?: string;
  taxLabel?: string;
};
type Entry = IndustryData & {
  names?: Partial<Record<FileLocale, string>>;
  i18n?: Partial<Record<FileLocale, Partial<Omit<IndustryData, "slug">>>>;
};

const labels = {
  "zh-CN": ["{name}发票模板", "如何填写这张发票？", "将示例项目替换为实际服务，填写数量、单价及客户信息。核对总额后，在编辑器中下载 PDF。"],
  es: ["Plantilla de factura para {name}", "¿Cómo completo esta factura?", "Adapta los conceptos, añade las cantidades, los precios y los datos del cliente. Revisa el total y descarga el PDF en el editor."],
  "pt-BR": ["Modelo de fatura para {name}", "Como preencher esta fatura?", "Ajuste os itens, as quantidades e os preços e informe os dados do cliente. Confira o total e baixe o PDF no editor."],
  fr: ["Modèle de facture pour {name}", "Comment remplir cette facture ?", "Adaptez les lignes, les quantités et les prix. Ajoutez les coordonnées du client, vérifiez le total et téléchargez le PDF dans l’éditeur."],
  de: ["Rechnungsvorlage für {name}", "Wie fülle ich diese Rechnung aus?", "Passen Sie Positionen, Mengen und Preise an. Ergänzen Sie die Kundendaten, prüfen Sie die Summe und laden Sie die PDF im Editor herunter."],
};

function localize(entry: Entry, locale: FileLocale): IndustryData {
  const overlay = entry.i18n?.[locale];
  const name = overlay?.industryName || entry.names?.[locale];
  const copy = locale !== "en" && industryCopy[entry.slug]?.[locale];
  if (!copy) {
    return { ...entry, ...overlay, industryName: name || entry.industryName };
  }

  const [translatedName, first, second, tip, notes] = copy;
  const industryName = name || translatedName;
  const [title, question, answer] = labels[locale];
  const heroTitle = title.replace("{name}", industryName);
  return {
    ...entry,
    industryName,
    heroTitle,
    seoTitle: heroTitle,
    seoDescription: tip,
    introText: tip,
    notes,
    defaultLineItems: entry.defaultLineItems.map((item, index) => ({
      ...item, description: [first, second][index] ?? item.description,
    })),
    painPoints: [],
    bestPractices: [],
    clauseExamples: notes ? [notes] : [],
    commonMistakes: [],
    faqs: [{ question, answer }],
    ...overlay,
  };
}

export function getIndustries(locale: FileLocale) {
  return dataset.map(entry => localize(entry, locale));
}

export function getIndustry(slug: string, locale: FileLocale) {
  const key = slug.toLowerCase();
  const entry = dataset.find(item => item.slug === key);
  return entry && localize(entry, locale);
}

type InvoiceItem = { description: string; price: number };
type InvoiceState = { items: InvoiceItem[]; notes: string; currency: string; taxLabel: string };

const aliases = new Map([
  ["graphic-design", "graphic-designers-invoice-template"],
  ["construction", "construction-contractor-invoice-template"],
  ["proforma", "proforma-invoice-international-trade"],
]);

export function applyIndustryTemplate(
  slug: string,
  base?: InvoiceState,
  locale: FileLocale = "en",
): InvoiceState {
  const key = slug.toLowerCase();
  const template = getIndustry(aliases.get(key) ?? key, locale);
  const lines = template?.defaultLineItems ?? base?.items ?? [];
  return {
    currency: base?.currency ?? getDefaultCurrency(locale),
    items: lines.map(item => ({ ...item })),
    notes: template?.notes ?? base?.notes ?? "",
    taxLabel: template?.taxLabel ?? base?.taxLabel ?? "Tax",
  };
}
