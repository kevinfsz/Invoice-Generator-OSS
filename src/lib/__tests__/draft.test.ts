import { describe, expect, it } from "vitest";
import { createInvoice } from "../invoice";
import { encodeDraft, decodeDraft, MAX_DRAFT_BYTES } from "../draft";

const invoice = createInvoice("zh-CN", { items: [{description: "服务", price: 25.55}], taxLabel:"VAT/GST" });
const draft = (changes = {}) => JSON.stringify({version: 1, invoice: {...invoice, ...changes}});

describe("portable drafts", () => {
  it("preserves VAT and UTF-8 text while rebuilding calculated fields", () => {
    expect(decodeDraft(encodeDraft(invoice))).toEqual(invoice);
    const item = {...invoice.lineItems[0], amount: 999, quantity: 2};
    const loaded = decodeDraft(draft({lineItems:[item,item]}));
    expect(loaded.lineItems.map(i => [i.id,i.amount])).toEqual([["1",51.1],["2",51.1]]);
  });
  it.each([
    "{", "{}", draft({currency:"BAD"}), draft({invoiceDate:"2026-02-30"}),
    draft({lineItems:[]}), draft({taxRate:-5}), draft({discountRate:101}),
    draft({logo:"https://example.com/logo.png"}), draft({logo:"data:image/svg+xml;base64,YQ=="}),
    draft({lineItems:[{...invoice.lineItems[0], rate:-1}]}),
    " ".repeat(MAX_DRAFT_BYTES + 1),
  ])("rejects invalid or unsafe documents %#", (raw) => {
    expect(() => decodeDraft(raw)).toThrow();
  });
});
