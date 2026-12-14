import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { InvoicePreview } from "@/components/InvoicePreview";
import type { InvoiceData } from "@/components/InvoiceForm";
import { I18nProvider, type FileLocale } from "@/lib/i18n";
import { readFileSync } from "node:fs";

const { renderPage, addImage, addPage, save, toast } = vi.hoisted(() => ({
  renderPage: vi.fn(), addImage: vi.fn(), addPage: vi.fn(), save: vi.fn(),
  toast: { loading: vi.fn(() => 42), success: vi.fn(), error: vi.fn() },
}));
vi.mock("html2canvas", () => ({ default: renderPage }));
vi.mock("sonner", () => ({ toast }));
vi.mock("jspdf", () => ({
  default: class {
    internal = { pageSize: { getWidth: () => 210, getHeight: () => 297 } };
    addImage = addImage;
    addPage = addPage;
    save = save;
    setProperties = vi.fn();
  },
}));

const invoiceData = {
  companyName: "", companyAddress: "", logo: "", clientName: "", clientAddress: "",
  invoiceNumber: "INV-123", invoiceDate: "2026-01-01", dueDate: "2026-02-01",
  currency: "USD", taxRate: 0, shipping: 0, discountRate: 0, notes: "End of invoice",
  isVatInvoice: false, companyVatNumber: "",
  lineItems: [{ id: "1", description: "Design", quantity: 1, rate: 50, amount: 50 }],
};

let root: ReturnType<typeof createRoot>;
async function mount(locale: FileLocale, height: number, validationError?: string, data: InvoiceData = invoiceData) {
  history.replaceState(null, "", `/${locale.toLowerCase()}/`);
  const messages = JSON.parse(readFileSync(`public/i18n/${locale}.json`, "utf8"));
  vi.stubGlobal("fetch", vi.fn(async () => ({ json: async () => messages })));
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(height);
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(
    <I18nProvider>
      <InvoicePreview invoiceData={data} subtotal={50} tax={0} discount={0} total={50}
        validationError={validationError} />
    </I18nProvider>
  ));
  return { host, messages, download: () => host.querySelector("button")!.click() };
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  renderPage.mockImplementation(async (_, { width, height, scale }) => ({
    width: width * scale, height: height * scale, toDataURL: () => "image",
  }));
});

afterEach(() => {
  act(() => root.unmount());
  document.body.replaceChildren();
  history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

it("shows the supplied validation error instead of starting a download or printing", async () => {
  const print = vi.spyOn(window, "print").mockImplementation(() => {});
  const { host, download } = await mount("en", 500, "Check the amount");
  download();
  host.querySelectorAll("button")[1].click();
  expect(toast.error.mock.calls).toEqual([["Check the amount"], ["Check the amount"]]);
  expect(toast.loading).not.toHaveBeenCalled();
  expect(renderPage).not.toHaveBeenCalled();
  expect(print).not.toHaveBeenCalled();
});

it("preserves supplied VAT details, charges and logo in the exported invoice", async () => {
  const { download } = await mount("en", 1122, undefined, {
    ...invoiceData, companyName: "Studio", companyAddress: "Unit A", clientName: "Customer",
    clientAddress: "Unit B", isVatInvoice: true, companyVatNumber: "VAT-1", clientVatNumber: "VAT-2",
    supplyDate: "2026-01-02", taxRate: 20, shipping: 3, discountRate: 5, logo: "logo.png",
  });
  const decode = vi.fn().mockResolvedValue(undefined);
  // jsdom does not provide image decoding.
  const original = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "decode");
  Object.defineProperty(HTMLImageElement.prototype, "decode", { configurable: true, value: decode });
  try {
    download();
    await vi.waitFor(() => expect(save).toHaveBeenCalledOnce());
  } finally {
    if (original) Object.defineProperty(HTMLImageElement.prototype, "decode", original);
    else Reflect.deleteProperty(HTMLImageElement.prototype, "decode");
  }
  expect(decode).toHaveBeenCalledOnce();
  const content = renderPage.mock.calls[0][0].textContent;
  for (const text of ["Studio", "Customer", "Unit A", "Unit B", "VAT-1", "VAT-2", "20%", "5%", "$3.00"]) {
    expect(content).toContain(text);
  }
  expect(addPage).not.toHaveBeenCalled();
});

it.each([
  ["en", "From:", "Generating PDF…", "PDF downloaded!", "Failed to generate PDF"],
  ["es", "De:", "Generando PDF…", "¡PDF descargado!", "No se pudo generar el PDF"],
  ["pt-BR", "De:", "Gerando PDF…", "PDF baixado!", "Não foi possível gerar o PDF"],
  ["fr", "De :", "Création du PDF…", "PDF téléchargé !", "Impossible de générer le PDF"],
  ["de", "Von:", "PDF wird erstellt…", "PDF heruntergeladen!", "PDF konnte nicht erstellt werden"],
  ["zh-CN", "开票方：", "正在生成 PDF…", "PDF 已下载！", "生成 PDF 失败"],
] as const)("localizes preview, print and download feedback in %s", async (locale, from, pending, done, failed) => {
  const { host, messages, download } = await mount(locale, 500);
  for (const field of ["companyName", "companyAddress", "clientName", "clientAddress"]) {
    expect(host.textContent).toContain(messages[`form.${field}`]);
  }
  expect(host.querySelector(".from h3")?.textContent).toBe(messages["invoice.from"] ?? from);
  const print = vi.spyOn(window, "print").mockImplementation(() => {});
  host.querySelectorAll("button")[1].click();
  expect(print).toHaveBeenCalledOnce();
  download();
  expect(toast.loading).toHaveBeenCalledWith(messages["pdf.generating"] ?? pending);
  await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith(messages["pdf.downloaded"] ?? done, { id: 42 }));
  expect(addPage).not.toHaveBeenCalled();
  expect(addImage.mock.calls[0][5]).toBeCloseTo(108.44, 2);

  vi.spyOn(console, "error").mockImplementation(() => {});
  renderPage.mockRejectedValueOnce(new Error("Capture failed"));
  download();
  await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith(messages["pdf.failed"] ?? failed, { id: 42 }));
  expect(save).toHaveBeenCalledOnce();
  expect(document.querySelector(".for-pdf")).toBeNull();
});

it("exports every pixel once in bounded A4 captures and preserves the last page ratio", async () => {
  const { download } = await mount("en", 2590);
  download();
  await vi.waitFor(() => expect(save).toHaveBeenCalledWith("invoice-INV-123.pdf"));
  expect(renderPage.mock.calls.map(([, { y, height }]) => [y, height])).toEqual([
    [45, 1032], [1077, 1032], [2109, 436],
  ]);
  expect(addPage).toHaveBeenCalledTimes(2);
  expect(addImage).toHaveBeenCalledTimes(3);
  for (const [, , x, y, width, height] of addImage.mock.calls) {
    expect([x, y, width]).toEqual([0, 12, 210]);
    expect(height).toBeLessThanOrEqual(273);
  }
  expect(addImage.mock.calls[2][5]).toBeCloseTo(115.315, 2);
  expect(document.querySelector(".for-pdf")).toBeNull();
});

it("moves rows and totals crossing a page boundary to the next page", async () => {
  const { download } = await mount("en", 2290);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (this.matches("tbody tr")) return new DOMRect(0, 1050, 700, 48);
    if (this.matches(".totals")) return new DOMRect(0, 2030, 700, 130);
    return new DOMRect();
  });
  download();
  await vi.waitFor(() => expect(save).toHaveBeenCalledOnce());
  expect(renderPage.mock.calls.map(([, { y, height }]) => [y, height])).toEqual([
    [45, 1005], [1050, 980], [2030, 215],
  ]);
});

it("uses space left on the page for oversized notes and breaks between text lines", async () => {
  const { download } = await mount("en", 2000);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.matches(".notes") ? new DOMRect(0, 550, 700, 1405) : new DOMRect();
  });
  vi.spyOn(document, "createRange").mockReturnValue({
    selectNodeContents: vi.fn(),
    getClientRects: () => [new DOMRect(0, 1070, 150, 14)],
  } as unknown as Range);
  download();
  await vi.waitFor(() => expect(save).toHaveBeenCalledOnce());
  expect(renderPage.mock.calls.map(([, { y, height }]) => [y, height])).toEqual([
    [45, 1025], [1070, 885],
  ]);
});

it("does not create a blank page for the trailing space after the last section", async () => {
  const { download } = await mount("en", 1128);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.matches(".notes") ? new DOMRect(0, 600, 700, 477) : new DOMRect();
  });
  download();
  await vi.waitFor(() => expect(save).toHaveBeenCalledOnce());
  expect(renderPage).toHaveBeenCalledOnce();
  expect(addPage).not.toHaveBeenCalled();
});
