import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { InvoiceForm } from "@/components/InvoiceForm";
import { I18nProvider } from "../i18n";
import { createInvoice } from "../invoice";
import { encodeDraft } from "../draft";
import en from "../../../public/i18n/en.json";

let root: Root;
let host: HTMLDivElement;
const input = (id: string) => host.querySelector<HTMLInputElement>("#" + id)!;
const preview = () => host.querySelector("#invoice-preview-content")!.textContent;
function change(id: string, value: string) {
  const field = input(id);
  act(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")!.set!.call(field, value);
    field.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
function click(label: string) {
  const button = Array.from(host.querySelectorAll("button")).find(b =>
    b.textContent === label || b.getAttribute("aria-label") === label);
  expect(button, label).toBeDefined();
  act(() => button!.click());
}
async function openDraft(logo: string) {
  const file = {size: 500, text: async () => encodeDraft({...createInvoice("en"), logo, clientName:"Restored"})};
  Object.defineProperty(input("open-draft"), "files", {value:[file],configurable:true});
  await act(async () => { input("open-draft").dispatchEvent(new Event("change", {bubbles:true})); });
}

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify(en)));
  vi.stubGlobal("matchMedia", () => ({matches:false,addEventListener() {},removeEventListener() {}}));
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(<I18nProvider><InvoiceForm /></I18nProvider>));
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("updates invoice fields and recomputes tax, shipping and discount in the preview", () => {
  const edits = {
    companyName:"Studio", companyAddress:"Office", clientName:"Client", clientAddress:"HQ",
    invoiceNumber:"A-7", invoiceDate:"2026-05-10", dueDate:"2026-06-10", supplyDate:"2026-05-09",
    companyVatNumber:"VAT-1", clientVatNumber:"VAT-2", "description-1":"Review", "quantity-1":"2",
    "rate-1":"50", taxRate:"10", shipping:"5", discountRate:"20",notes:"Paid",
  };
  for (const [id,value] of Object.entries(edits)) change(id,value);
  act(() => host.querySelector<HTMLInputElement>('[role="switch"]')!.click());
  for (const value of ["A-7","Client","Studio","Paid","VAT-1","VAT-2","$95.00"]) expect(preview()).toContain(value);
  click(en["form.addLine"]);
  expect(host.querySelectorAll("tbody tr")).toHaveLength(2);
  click(en["draft.removeRow"]);
  expect(preview()).not.toContain("Review");
  expect(preview()).toContain("$5.00");
});

it("preserves the active invoice when opening a draft with a corrupt image", async () => {
  change("clientName","Original");
  vi.stubGlobal("confirm",vi.fn(() => true));
  await openDraft("data:image/png;base64,YQ==");
  expect(input("clientName").value).toBe("Original");
});

it("asks before replacing a draft or starting over", async () => {
  change("clientName","Original");
  vi.stubGlobal("confirm",vi.fn().mockReturnValueOnce(false).mockReturnValue(true));
  await openDraft("");
  expect(input("clientName").value).toBe("Original");
  await openDraft("");
  expect(input("clientName").value).toBe("Restored");
  click(en["draft.new"]);
  expect(input("clientName").value).toBe("");
});

it("saves a local JSON file and releases its URL", () => {
  const create = vi.fn(() => "blob:local");
  const revoke = vi.fn();
  vi.stubGlobal("URL", class extends URL {
    static createObjectURL = create;
    static revokeObjectURL = revoke;
  });
  const download = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  vi.useFakeTimers();
  try {
    click(en["draft.save"]);
    expect(create.mock.calls).toHaveLength(1);
    expect((download.mock.instances[0] as HTMLAnchorElement).download).toMatch(/^invoice-INV-\d+\.json$/);
    vi.advanceTimersByTime(30000);
    expect(revoke).toHaveBeenCalledWith("blob:local");
  } finally {
    vi.useRealTimers();
  }
});
