import { formatDate, formatCurrency } from "../intl";
import { describe, expect, it } from "vitest";
import { calculateTotals, lineAmount, createInvoice, validateInvoice } from "../invoice";

describe("invoice calculations", () => {
  it("rounds each line to cents before adding tax, discount and shipping", () => {
    expect(lineAmount(1.5, 8.03)).toBe(12.05);
    expect(calculateTotals({
      lineItems: [{ amount: 12.05 }, { amount: 0.05 }],
      taxRate: 5, shipping: 0.1, discountRate: 10,
    })).toEqual({ subtotal: 12.1, tax: 0.61, discount: 1.21, total: 11.6 });
  });
  it("uses local calendar dates and retains template defaults", () => {
    const data = createInvoice("pt-BR", {items: [{description:"Design",price:70}]}, new Date(2028, 1, 1, 0, 2));
    expect(data).toMatchObject({ currency: "BRL", invoiceDate:"2028-02-01", dueDate:"2028-03-02" });
    expect(data.lineItems[0].amount).toBe(70);
  });
});

it("blocks incomplete invoices and dates before issue", () => {
  const blank = createInvoice("en");
  expect(validateInvoice(blank)).toBe("draft.parties");
  const data = {...blank, companyName:"Co", clientName:"Buyer"};
  expect(validateInvoice(data)).toBe("draft.rows");
  const valid = {...data,lineItems:[{...data.lineItems[0],description:"Service"}]};
  expect(validateInvoice({...valid, dueDate:"2000-01-01"})).toBe("draft.dates");
  expect(validateInvoice({...valid,discountRate:101})).toBe("draft.charges");
  expect(validateInvoice(valid)).toBeUndefined();
});

it("formats local dates and currencies with a readable fallback", () => {
  expect(formatDate("2028-02-01", { locale: "en" })).toBe("Feb 1, 2028");
  expect(formatDate("", { locale: "en" })).toBe("");
  expect(formatCurrency(0, { locale: "en" })).toBe("$0.00");
  expect(formatCurrency(2, { locale: "en", currency: "bad-code" })).toBe("bad-code 2.00");
});

it("rejects values that can exceed cent precision across 200 taxed lines", () => {
  const invoice = createInvoice("en");
  const line = {...invoice.lineItems[0], description: "Service", rate: 9999999, quantity: 10000};
  expect(validateInvoice({...invoice,companyName:"A",clientName:"B",lineItems:[line]})).toBe("draft.rows");
});
