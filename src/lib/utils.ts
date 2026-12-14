import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Convert millimeters to pixels for a given DPI
export function mmToPx(mm: number, dpi: number) {
  return Math.round((mm / 25.4) * dpi);
}

// Prepare a cloned element for PDF export using print-equivalent sizing
export function createPdfExportClone(element: HTMLElement, dpi = 96) {
  const A4_WIDTH_MM = 210;
  const A4_HEIGHT_MM = 297;
  const marginMm = 12;

  const widthPx = mmToPx(A4_WIDTH_MM, dpi);
  const heightPx = mmToPx(A4_HEIGHT_MM, dpi);
  const paddingPx = mmToPx(marginMm, dpi);

  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.left = "-10000px";
  container.style.top = "0";
  container.style.zIndex = "-1";
  container.style.background = "white";
  container.classList.add("for-pdf");
  container.setAttribute("aria-hidden", "true");

  const clone = element.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  clone.classList.add("pdf-export");
  clone.style.boxSizing = "border-box";
  clone.style.width = `${widthPx}px`;
  clone.style.height = "auto";
  clone.style.maxWidth = "none";
  clone.style.maxHeight = "none";
  clone.style.setProperty("padding", `${paddingPx}px`, "important");
  clone.style.margin = "0 auto";
  clone.style.background = "white";
  clone.style.border = "0";
  clone.style.boxShadow = "none";
  //强制表格的标题垂直居中
  clone.querySelectorAll("th").forEach((th) => {
    th.style.verticalAlign = "middle";
  });

  container.appendChild(clone);
  document.body.appendChild(container);

  return { container, clone, widthPx, heightPx, paddingPx, marginMm };
}

export function removePdfExportClone(container: HTMLElement) {
  container.remove();
}

export { applyIndustryTemplate } from "./industry";
