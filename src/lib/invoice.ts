import Decimal from "decimal.js";
import { addDays, format } from "date-fns";
import { getDefaultCurrency, type FileLocale } from "./intl";
import type { InvoiceData } from "@/components/InvoiceForm";

export type Prefill = {
  items?: { description: string; price: number }[];
  notes?: string;
  currency?: string;
  taxLabel?: string;
};

export const currencies = ["USD", "EUR", "GBP", "AUD", "CAD", "CNY", "BRL"] as const;

export function createInvoice(locale: FileLocale, prefill?: Prefill, now = new Date()): InvoiceData {
  const items = prefill?.items?.length ? prefill.items : [{ description: "", price: 0 }];
  const today = format(now, "yyyy-MM-dd");
  return {
    companyName: "", companyAddress: "", logo: "", clientName: "", clientAddress: "",
    invoiceNumber: "INV-" + Math.floor(100000 + Math.random() * 900000),
    invoiceDate: today, supplyDate: today, dueDate: format(addDays(now, 30), "yyyy-MM-dd"),
    currency: prefill?.currency || getDefaultCurrency(locale),
    lineItems: items.map(({description, price}, index) => ({
      id: String(index + 1), description, quantity: 1, rate: price, amount: lineAmount(1, price),
    })),
    taxRate: 0, shipping: 0, discountRate: 0,
    notes: prefill?.notes || "", isVatInvoice: prefill?.taxLabel === "VAT/GST",
    companyVatNumber: "", clientVatNumber: "",
  };
}

export function lineAmount(quantity: number, rate: number) {
  return new Decimal(quantity).times(rate).toDecimalPlaces(2).toNumber();
}

type Charges = Pick<InvoiceData, "taxRate" | "shipping" | "discountRate"> & {
  lineItems: readonly { amount: number }[];
};

export function calculateTotals({lineItems, taxRate, shipping, discountRate}: Charges) {
  const subtotal = lineItems.reduce((sum, item) => sum.plus(item.amount), new Decimal(0));
  const percent = (rate: number) => subtotal.times(rate).div(100).toDecimalPlaces(2);
  const tax = percent(taxRate);
  const discount = percent(discountRate);
  const total = subtotal.plus(tax).minus(discount).plus(new Decimal(shipping).toDecimalPlaces(2));
  return { subtotal: subtotal.toNumber(), tax: tax.toNumber(), discount: discount.toNumber(), total: total.toNumber() };
}

export const MAX_ITEMS = 200;
// Even at maximum quantity, row count and tax, cents must survive conversion to Number.
export const MAX_RATE = 999999;
export const MAX_QUANTITY = 10000;

export function validateInvoice(data: InvoiceData): string | undefined {
  if (![data.companyName, data.clientName, data.invoiceNumber].every(value => value.trim())) {
    return "draft.parties";
  }
  if (!data.invoiceDate || !data.dueDate || data.dueDate < data.invoiceDate) return "draft.dates";
  if (!data.lineItems.length || data.lineItems.some(row =>
    !row.description.trim() || !(row.quantity > 0 && row.quantity <= MAX_QUANTITY) ||
    !(row.rate >= 0 && row.rate <= MAX_RATE) || lineAmount(1, row.rate) !== row.rate
  )) return "draft.rows";
  if (!(data.discountRate >= 0 && data.discountRate <= 100) ||
      !(data.taxRate >= 0 && data.taxRate <= 1000) ||
      !(data.shipping >= 0 && data.shipping <= MAX_RATE) || lineAmount(1,data.shipping) !== data.shipping) {
    return "draft.charges";
  }
}
