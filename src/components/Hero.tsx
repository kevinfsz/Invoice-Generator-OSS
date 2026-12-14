import { Button } from "@/components/ui/button";
import { InvoicePreview } from "./InvoicePreview";
import { InvoiceData } from "./InvoiceForm";
import { AdsenseSlot } from "./AdsenseSlot";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";

export const Hero = () => {
  const { t } = useI18n();
  const formatHeroTitle = (title: string) => {
    // 将破折号后的重点内容以强调样式展示（兼容多语言）
    const parts = title.split("—");
    if (parts.length > 1) {
      return (
        <>
          {parts[0]} — <span className="text-primary font-semibold">{parts.slice(1).join("—")}</span>
        </>
      );
    }
    return title;
  };
  const scrollToInvoice = () => {
    document.getElementById("invoice-builder")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="bg-gradient-to-b from-accent to-background py-20 md:py-24">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center max-w-[800px] min-w-[280px] mx-auto px-3 md:px-4 transition-all">
            <div className="flex justify-end lg:justify-start mb-3">
              <LanguageSwitcher />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-[1.5] tracking-tight break-words hyphens-auto text-balance">
              {formatHeroTitle(t("heroTitle"))}
            </h1>
            <p className="text-base md:text-lg lg:text-xl leading-[1.75] text-muted-foreground mb-8 break-words hyphens-auto">
              {t("heroSubtitle")}
            </p>
            <Button
              onClick={scrollToInvoice}
              className="text-lg px-6 sm:px-8 py-4 sm:py-5 shadow-lg hover:shadow-xl transition-all w-full sm:w-auto max-w-[90%] sm:max-w-none !h-auto min-h-11 whitespace-normal break-words text-center"
            >
              {t("ctaStart")}
            </Button>
            <p className="mt-8 text-sm leading-[1.75] text-muted-foreground break-words hyphens-auto">
              {t("heroChecklist")}
            </p>
          </div>

          <div className="hidden lg:block">
            <div className="bg-card p-4 rounded-lg shadow-xl border border-border">
            {(() => {
              const sample: InvoiceData = {
                companyName: "Your Company",
                companyAddress: "Company Address",
                logo: "",
                clientName: "Client Company Name",
                clientAddress: "Client Address",
                invoiceNumber: "INV-0001",
                invoiceDate: new Date().toISOString().slice(0, 10),
                supplyDate: new Date().toISOString().slice(0, 10),
                dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
                currency: "USD",
                lineItems: [
                  { id: "s1", description: "Consulting", quantity: 1, rate: 6000, amount: 6000 },
                  { id: "s2", description: "Design", quantity: 1, rate: 4000, amount: 4000 },
                  { id: "s3", description: "Development", quantity: 1, rate: 3333, amount: 3333 },
                ],
                taxRate: 6,
                shipping: 1,
                discountRate: 10,
                notes: "",
                isVatInvoice: false,
                companyVatNumber: "",
                clientVatNumber: "",
              };
              const subtotal = sample.lineItems.reduce((sum, i) => sum + i.amount, 0);
              const tax = (subtotal * sample.taxRate) / 100;
              const discount = (subtotal * sample.discountRate) / 100;
              const total = subtotal + tax + sample.shipping - discount;
              return (
                <InvoicePreview
                  variant="mini"
                  invoiceData={sample}
                  subtotal={subtotal}
                  tax={tax}
                  discount={discount}
                  total={total}
                />
              );
            })()}
            </div>
            <div className="mt-4 text-center">
              <AdsenseSlot name="slot1" sizeHint="336x280 or 300x250" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
