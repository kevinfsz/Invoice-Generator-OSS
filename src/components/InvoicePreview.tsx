import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";
import { InvoiceData } from "./InvoiceForm";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { formatCurrency, formatDate } from "@/lib/intl";
import { pdfMessages } from "@/lib/pdfMessages";

interface InvoicePreviewProps {
  invoiceData: InvoiceData;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  variant?: "full" | "mini";
  validationError?: string;
}

export const InvoicePreview = ({
  invoiceData, subtotal, tax, discount, total, variant, validationError,
}: InvoicePreviewProps) => {
  const { t, locale, messages } = useI18n();
  const pdfText = (key: keyof typeof pdfMessages.en) => messages[key] ?? pdfMessages[locale][key];

  const handleDownloadPDF = async () => {
    if (validationError) {
      toast.error(validationError);
      return;
    }
    const element = document.getElementById("invoice-preview-content");
    if (!element) return;

    const id = toast.loading(pdfText("pdf.generating"));
    try {
      const { downloadInvoicePdf } = await import("@/lib/pdf");
      await downloadInvoicePdf(element, invoiceData.invoiceNumber, invoiceData.companyName);
      toast.success(pdfText("pdf.downloaded"), { id });
    } catch (error) {
      toast.error(pdfText("pdf.failed"), { id });
      console.error(error);
    }
  };

  const handlePrint = () => {
    if (validationError) {
      toast.error(validationError);
      return;
    }
    window.print();
  };

  const isMini = (variant ?? "full") === "mini";

  return (
    <div className="bg-card rounded-lg shadow-lg border border-border overflow-hidden">
      {!isMini && (
        <div className="p-4 bg-accent border-b border-border flex gap-2 lg:static fixed bottom-0 left-0 right-0 z-20">
          <Button type="button" onClick={handleDownloadPDF} className="flex-1">
            <Download className="w-4 h-4 mr-2" />
            {t("action.downloadPdf")}
          </Button>
          <Button type="button" onClick={handlePrint} variant="outline" className="flex-1">
            <Printer className="w-4 h-4 mr-2" />
            {t("action.print")}
          </Button>
        </div>
      )}

      <div id={isMini ? undefined : "invoice-preview-content"} className="invoice-preview bg-card text-foreground invoice max-w-full">
        {/* Header: Branding + Meta (facts) */}
        <div className="header">
          <div className="branding">
            {invoiceData.logo && (
              <img src={invoiceData.logo} alt="Logo" className="logo" />
            )}
            <h1 className="title">{invoiceData.isVatInvoice ? t("invoice.vatInvoiceLabel") : t("invoice.invoiceLabel")}</h1>
          </div>
          <div className="facts">
            <div className="row">
              <div className="label">{t("invoice.numberShort")}</div>
              <div className="value">{invoiceData.invoiceNumber}</div>
            </div>
            <div className="row">
              <div className="label">{t("invoice.date")}</div>
              <div className="value">{formatDate(invoiceData.invoiceDate, { locale })}</div>
            </div>
            <div className="row">
              <div className="label">{t("invoice.dueDate")}</div>
              <div className="value">{formatDate(invoiceData.dueDate, { locale })}</div>
            </div>
            {invoiceData.supplyDate && (
              <div className="row">
                <div className="label">{t("invoice.supplyDate")}</div>
                <div className="value">{formatDate(invoiceData.supplyDate, { locale })}</div>
              </div>
            )}
          </div>
        </div>

        {/* Parties: Sent to / Sent by */}
        <div className="parties">
          <div className="to">
            <h3 className="section">{t("invoice.billTo")}</h3>
            <div className="strong">{invoiceData.clientName || t("form.clientName")}</div>
            {invoiceData.isVatInvoice && invoiceData.clientVatNumber && (
              <div className="muted">{t("invoice.vatNumber")}: {invoiceData.clientVatNumber}</div>
            )}
            <div className="muted whitespace-pre-line">{invoiceData.clientAddress || t("form.clientAddress")}</div>
          </div>
          <div className="from text-right">
            <h3 className="section">{pdfText("invoice.from")}</h3>
            <div className="strong">{invoiceData.companyName || t("form.companyName")}</div>
            {invoiceData.isVatInvoice && invoiceData.companyVatNumber && (
              <div className="muted">{t("invoice.vatNumber")}: {invoiceData.companyVatNumber}</div>
            )}
            <div className="muted whitespace-pre-line">{invoiceData.companyAddress || t("form.companyAddress")}</div>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="items-wrapper overflow-x-auto">
        <table className="items min-w-[560px]">
          <thead>
            <tr>
              <th>{t("form.description")}</th>
              <th>{t("form.quantity")}</th>
              <th>{t("form.rate")}</th>
              <th>{t("form.amount")}</th>
            </tr>
          </thead>
          <tbody>
            {invoiceData.lineItems.map((item) => (
              <tr key={item.id}>
                <td>{item.description || "—"}</td>
                <td>{item.quantity}</td>
                <td>{formatCurrency(item.rate, { locale, currency: invoiceData.currency })}</td>
                <td>{formatCurrency(item.amount, { locale, currency: invoiceData.currency })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        {/* Totals */}
        <div className="totals">
          <div className="box">
            <div className="row">
              <span className="muted">{t("invoice.subtotal")}</span>
              <span>{formatCurrency(subtotal, { locale, currency: invoiceData.currency })}</span>
            </div>
            {invoiceData.taxRate > 0 && (
              <div className="row">
                <span className="muted">{invoiceData.isVatInvoice ? t("invoice.vat") : t("invoice.tax")} ({invoiceData.taxRate}%):</span>
                <span>{formatCurrency(tax, { locale, currency: invoiceData.currency })}</span>
              </div>
            )}
            {invoiceData.shipping > 0 && (
              <div className="row">
                <span className="muted">{t("invoice.shipping")}</span>
                <span>{formatCurrency(invoiceData.shipping, { locale, currency: invoiceData.currency })}</span>
              </div>
            )}
            {invoiceData.discountRate > 0 && (
              <div className="row">
                <span className="muted">{t("invoice.discount")} ({invoiceData.discountRate}%):</span>
                <span>-{formatCurrency(discount, { locale, currency: invoiceData.currency })}</span>
              </div>
            )}
            <div className="row total">
              <span>{t("invoice.total")}</span>
              <span>{formatCurrency(total, { locale, currency: invoiceData.currency })}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoiceData.notes && (
          <div className="notes">
            <h3 className="section">{t("invoice.notes")}</h3>
            <p className="muted whitespace-pre-line">{invoiceData.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};
