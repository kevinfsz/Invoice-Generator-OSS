import { z } from "zod";
import type { InvoiceData } from "@/components/InvoiceForm";
import { currencies, lineAmount, MAX_ITEMS, MAX_RATE, MAX_QUANTITY } from "./invoice";

export const MAX_DRAFT_BYTES = 2 * 1024 * 1024;
export const MAX_LOGO_BYTES = 1024 * 1024;
const text = z.string().max(500);
const date = z.union([z.literal(""), z.iso.date()]);
const money = z.number().min(0).max(MAX_RATE);
const image = z.string().max(1400000).regex(/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+={0,2}$/);
const item = z.object({
  description: z.string().max(2000),
  quantity: z.number().min(0).max(MAX_QUANTITY),
  rate: money,
});

const schema = z.object({
  version: z.literal(1),
  invoice: z.object({
    companyName: text, clientName: text, companyVatNumber: text, clientVatNumber: text.optional(),
    companyAddress: z.string().max(2000), clientAddress: z.string().max(2000),
    invoiceNumber: text, invoiceDate: date, supplyDate: date.optional(), dueDate: date,
    logo: z.union([z.literal(""), image]), currency: z.enum(currencies),
    isVatInvoice: z.boolean(), notes: z.string().max(10000),
    taxRate: z.number().min(0).max(1000), discountRate: z.number().min(0).max(100),
    shipping: money, lineItems: z.array(item).min(1).max(MAX_ITEMS),
  }),
});

export function decodeDraft(raw: string): InvoiceData {
  if (new Blob([raw]).size > MAX_DRAFT_BYTES) throw new Error("Draft too large");
  const {invoice} = schema.parse(JSON.parse(raw));
  return {
    ...invoice,
    logo: invoice.logo, invoiceDate: invoice.invoiceDate, dueDate: invoice.dueDate,
    lineItems: invoice.lineItems.map((row, index) => ({
      ...row, id: String(index + 1), amount: lineAmount(row.quantity, row.rate),
    })),
  };
}

export function encodeDraft(invoice: InvoiceData): string {
  const raw = JSON.stringify(schema.parse({ version: 1, invoice }));
  if (new Blob([raw]).size > MAX_DRAFT_BYTES) throw new Error("Draft too large");
  return raw;
}
