import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { createPdfExportClone, removePdfExportClone } from "./utils";

type ExportLayout = ReturnType<typeof createPdfExportClone>;

function measureBlocks(clone: HTMLElement, pagePixels: number) {
  const origin = clone.getBoundingClientRect().top;
  const bounds = ({ top, bottom }: DOMRect) => ({
    top: Math.floor(top - origin),
    bottom: Math.ceil(bottom - origin),
  });
  const blocks = clone.querySelectorAll(".header, .parties, thead, tbody tr, .totals, .notes");
  return Array.from(blocks).flatMap(block => {
    const rect = block.getBoundingClientRect();
    if (rect.height <= pagePixels) return [bounds(rect)];

    // An entire row or notes section may exceed a page. Protect individual lines instead.
    const nodes = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const lines: ReturnType<typeof bounds>[] = [];
    while (nodes.nextNode()) {
      range.selectNodeContents(nodes.currentNode);
      for (const line of range.getClientRects()) {
        if (line.width) lines.push(bounds(line));
      }
    }
    return lines;
  });
}

async function renderPages(pdf: jsPDF, layout: ExportLayout) {
  const { clone, widthPx, heightPx, paddingPx, marginMm } = layout;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const usableHeight = pdf.internal.pageSize.getHeight() - 2 * marginMm;
  const pagePixels = Math.floor(usableHeight * widthPx / pageWidth);
  // Exclude trailing margins that could otherwise occupy a page on their own.
  const last = clone.lastElementChild?.getBoundingClientRect();
  const end = last?.height
    ? Math.ceil(last.bottom - clone.getBoundingClientRect().top)
    : clone.scrollHeight - paddingPx;
  if (end <= paddingPx) throw new Error("Empty invoice layout");
  const blocks = measureBlocks(clone, pagePixels);

  // Capture one page at a time so a tall invoice never requires a document-sized bitmap.
  let y = paddingPx;
  while (y < end) {
    const limit = Math.min(y + pagePixels, end);
    const crossing = blocks.find(block => block.top > y && block.top < limit && block.bottom > limit);
    const next = crossing?.top ?? limit;
    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
      windowWidth: widthPx,
      windowHeight: heightPx,
      width: widthPx,
      height: next - y,
      y,
    });
    if (y > paddingPx) pdf.addPage();
    const imageHeight = pageWidth * canvas.height / canvas.width;
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, marginMm, pageWidth, imageHeight);
    y = next;
  }
}

export async function downloadInvoicePdf(element: HTMLElement, invoiceNumber: string, companyName: string) {
  const layout = createPdfExportClone(element);
  try {
    await document.fonts?.ready;
    await Promise.all(Array.from(layout.clone.querySelectorAll("img"), image => image.decode()));
    const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4", compress: true });
    await renderPages(pdf, layout);
    pdf.setProperties({
      title: `Invoice ${invoiceNumber}`,
      subject: "Client Invoice",
      author: companyName || "Invoice Generator",
      keywords: "invoice,pdf,billing",
      creator: "Invoice Generator (jsPDF)",
    });
    pdf.save(`invoice-${invoiceNumber}.pdf`);
  } finally {
    removePdfExportClone(layout.container);
  }
}
