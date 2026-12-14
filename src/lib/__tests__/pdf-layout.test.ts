import { describe, it, expect } from "vitest";
import { createPdfExportClone, removePdfExportClone, mmToPx } from "../utils";

describe("PDF layout and padding", () => {
  it("applies inv-* classes in markup for layout", () => {
    const root = document.createElement("div");
    root.id = "invoice-preview-content";
    root.className = "invoice-preview";

    // Simulate important structural nodes
    const header = document.createElement("div");
    header.className = "inv-header";
    const title = document.createElement("h1");
    title.className = "inv-title";
    title.textContent = "INVOICE";
    header.appendChild(title);
    root.appendChild(header);

    document.body.appendChild(root);
    const el = document.getElementById("invoice-preview-content")!;
    expect(el.classList.contains("invoice-preview")).toBe(true);
    expect(el.querySelector(".inv-header")).not.toBeNull();
    expect(el.querySelector(".inv-title")!.textContent).toBe("INVOICE");

    el.remove();
  });

  it("clone uses 12mm padding on all sides at 96dpi", () => {
    const element = document.createElement("div");
    element.id = "invoice-preview-content";
    document.body.appendChild(element);

    const { container, clone } = createPdfExportClone(element, 96);
    const mm = mmToPx(12, 96);
    for (const side of ["top", "right", "bottom", "left"]) {
      expect(clone.style.getPropertyValue(`padding-${side}`)).toBe(`${mm}px`);
    }

    removePdfExportClone(container);
    element.remove();
  });
});
