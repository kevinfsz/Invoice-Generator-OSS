import { describe, it, expect } from "vitest";
import { createPdfExportClone, mmToPx, removePdfExportClone } from "@/lib/utils";

describe("PDF export clone", () => {
  it("converts mm to px at 96dpi", () => {
    expect(mmToPx(210, 96)).toBe(794); // A4 width
    expect(mmToPx(297, 96)).toBe(1123); // A4 height
    expect(mmToPx(12, 96)).toBe(45); // padding approx
  });

  it("keeps A4 page dimensions separate from the full invoice height", () => {
    const el = document.createElement("div");
    el.id = "invoice-preview-content";
    el.style.height = "100px";
    el.style.maxHeight = "100px";
    el.textContent = "last line";
    document.body.appendChild(el);

    const { container, clone, widthPx, heightPx } = createPdfExportClone(el, 96);
    expect(clone.classList.contains("pdf-export")).toBe(true);
    expect(widthPx).toBe(794);
    expect(heightPx).toBe(1123);
    expect(clone.style.width).toBe("794px");
    expect(clone.style.height).toBe("auto");
    expect(clone.style.maxHeight).toBe("none");
    expect(clone.textContent).toBe("last line");
    expect(document.querySelectorAll("#invoice-preview-content")).toHaveLength(1);
    removePdfExportClone(container);
    el.remove();
  });
});
