import { describe, it, expect } from "vitest";
import jsPDF from "jspdf";

describe("PDF format compliance", () => {
  it("uses A4 page size in mm", () => {
    const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    const w = pdf.internal.pageSize.getWidth();
    const h = pdf.internal.pageSize.getHeight();
    expect(Math.round(w)).toBe(210);
    expect(Math.round(h)).toBe(297);
  });

  it("has valid PDF header and trailer markers", () => {
    const pdf = new jsPDF();
    pdf.text("Invoice", 10, 10);
    const str = pdf.output();
    expect(str.startsWith("%PDF-")).toBe(true);
    expect(str.includes("startxref")).toBe(true);
    expect(str.includes("xref")).toBe(true);
    expect(str.includes("trailer")).toBe(true);
  });
});
