import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Upload } from "lucide-react";
import { InvoicePreview } from "./InvoicePreview";
import { AdsenseSlot } from "./AdsenseSlot";
import { BuyMeACoffeeButton } from "./BuyMeACoffeeButton";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";
import { DraftActions } from "./DraftActions";
import { MAX_LOGO_BYTES } from "@/lib/draft";
import { createInvoice, calculateTotals, lineAmount, validateInvoice, MAX_ITEMS, MAX_RATE, MAX_QUANTITY, type Prefill } from "@/lib/invoice";

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface InvoiceData {
  companyName: string;
  companyAddress: string;
  logo: string;
  clientName: string;
  clientAddress: string;
  invoiceNumber: string;
  invoiceDate: string;
  supplyDate?: string;
  dueDate: string;
  currency: string;
  lineItems: LineItem[];
  taxRate: number;
  shipping: number;
  discountRate: number;
  notes: string;
  isVatInvoice: boolean;
  companyVatNumber: string;
  clientVatNumber?: string;
}

export const InvoiceForm = ({ prefill }: { prefill?: Prefill }) => {
  const { t, locale } = useI18n();
  const [invoiceData, setInvoiceData] = useState(() => createInvoice(locale, prefill));
  const upload = useRef<FileReader | null>(null);
  const replaceInvoice = (data?: InvoiceData) => {
    upload.current?.abort();
    upload.current = null;
    setInvoiceData(data ?? createInvoice(locale));
  };

  const addLineItem = () => {
    const newItem: LineItem = {
      id: Date.now().toString(),
      description: "",
      quantity: 1,
      rate: 0,
      amount: 0,
    };
    setInvoiceData({ ...invoiceData, lineItems: [...invoiceData.lineItems, newItem] });
  };

  const removeLineItem = (id: string) => {
    setInvoiceData({
      ...invoiceData,
      lineItems: invoiceData.lineItems.filter((item) => item.id !== id),
    });
  };

  const updateLineItem = (id: string, field: "quantity" | "rate" | "description", value: string | number) => {
    const updatedItems = invoiceData.lineItems.map((item) => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        return { ...updated, amount: lineAmount(updated.quantity, updated.rate) };
      }
      return item;
    });
    setInvoiceData({ ...invoiceData, lineItems: updatedItems });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    upload.current?.abort();
    const fail = () => toast.error(t("draft.logoError"));
    if (!["image/png","image/jpeg","image/webp"].includes(file.type) || file.size > MAX_LOGO_BYTES) {
      fail();
      return;
    }
    const reader = new FileReader();
    upload.current = reader;
    reader.onerror = fail;
    reader.onload = () => {
      const logo = String(reader.result);
      const image = new Image();
      image.onerror = fail;
      image.onload = () => {
        if (upload.current === reader) setInvoiceData(current => ({ ...current, logo }));
      };
      image.src = logo;
    };
    reader.readAsDataURL(file);
  };

  const { subtotal, tax, discount, total } = calculateTotals(invoiceData);
  const validation = validateInvoice(invoiceData);

  return (
    <section id="invoice-builder" className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("section.createTitle")}</h2>
          <p className="text-muted-foreground text-lg">{t("section.createSubtitle")}</p>
        </div>

        <DraftActions invoice={invoiceData} onReplace={replaceInvoice} />
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="space-y-6">
            {/* VAT Invoice Toggle */}
            <div className="bg-card p-6 rounded-lg shadow-md border border-border max-w-full box-border">
              <h3 className="text-xl font-semibold mb-4">{t("form.invoiceType")}</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t("form.isVatInvoice")}</p>
                  <p className="text-xs text-muted-foreground">{t("form.isVatInvoiceHint")}</p>
                </div>
                <label className="inline-flex items-center gap-3 cursor-pointer">
                  <span className="text-sm">{invoiceData.isVatInvoice ? t("invoice.vatInvoiceLabel") : t("invoice.invoiceLabel")}</span>
                  <input
                    type="checkbox"
                    role="switch"
                    aria-label={t("form.isVatInvoice")}
                    className="peer sr-only"
                    checked={invoiceData.isVatInvoice}
                    onChange={(e) => setInvoiceData({ ...invoiceData, isVatInvoice: e.target.checked })}
                  />
                  <span className="block w-12 h-7 rounded-full bg-muted relative transition-colors peer-checked:bg-primary">
                    <span className="absolute top-1 left-1 w-5 h-5 rounded-full bg-background shadow transition-transform peer-checked:translate-x-5" />
                  </span>
                </label>
              </div>
            </div>
            <div className="bg-card p-6 rounded-lg shadow-md border border-border max-w-full box-border">
              <h3 className="text-xl font-semibold mb-4">{t("form.company")}</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="companyName">{t("form.companyName")}</Label>
                  <Input
                    id="companyName"
                    value={invoiceData.companyName}
                    onChange={(e) => setInvoiceData({ ...invoiceData, companyName: e.target.value })}
                    placeholder={t("form.companyName")}
                  />
                </div>
                <div>
                  <Label htmlFor="companyVatNumber">{t("form.companyVatNumber")}</Label>
                  <Input
                    id="companyVatNumber"
                    value={invoiceData.companyVatNumber}
                    onChange={(e) => setInvoiceData({ ...invoiceData, companyVatNumber: e.target.value })}
                    placeholder={t("form.companyVatNumber")}
                  />
                </div>
                <div>
                  <Label htmlFor="companyAddress">{t("form.companyAddress")}</Label>
                  <Textarea
                    id="companyAddress"
                    value={invoiceData.companyAddress}
                    onChange={(e) => setInvoiceData({ ...invoiceData, companyAddress: e.target.value })}
                    placeholder={t("form.companyAddress")}
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="logo">{t("form.uploadLogo")}</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="logo"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("logo")?.click()}
                      className="w-full min-h-[44px]"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {t("form.uploadLogo")}
                    </Button>
                    {invoiceData.logo && (
                      <Button variant="outline" aria-label={t("draft.removeLogo")} onClick={() => replaceInvoice({...invoiceData,logo:""})}>
                        <Trash2 />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg shadow-md border border-border max-w-full box-border">
              <h3 className="text-xl font-semibold mb-4">{t("form.client")}</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="clientName">{t("form.clientName")}</Label>
                  <Input
                    id="clientName"
                    value={invoiceData.clientName}
                    onChange={(e) => setInvoiceData({ ...invoiceData, clientName: e.target.value })}
                    placeholder={t("form.clientName")}
                  />
                </div>
                <div>
                  <Label htmlFor="clientVatNumber">{t("form.clientVatNumber")}</Label>
                  <Input
                    id="clientVatNumber"
                    value={invoiceData.clientVatNumber || ""}
                    onChange={(e) => setInvoiceData({ ...invoiceData, clientVatNumber: e.target.value })}
                    placeholder={t("form.clientVatNumber")}
                  />
                </div>
                <div>
                  <Label htmlFor="clientAddress">{t("form.clientAddress")}</Label>
                  <Textarea
                    id="clientAddress"
                    value={invoiceData.clientAddress}
                    onChange={(e) => setInvoiceData({ ...invoiceData, clientAddress: e.target.value })}
                    placeholder={t("form.clientAddress")}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg shadow-md border border-border max-w-full box-border">
              <h3 className="text-xl font-semibold mb-4">{t("form.invoiceDetails")}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="invoiceNumber">{t("form.invoiceNumber")}</Label>
                  <Input
                    id="invoiceNumber"
                    value={invoiceData.invoiceNumber}
                    onChange={(e) => setInvoiceData({ ...invoiceData, invoiceNumber: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="currency">{t("form.currency")}</Label>
                  <Select
                    value={invoiceData.currency}
                    onValueChange={(value) => setInvoiceData({ ...invoiceData, currency: value })}
                  >
                    <SelectTrigger id="currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                      <SelectItem value="AUD">AUD (A$)</SelectItem>
                      <SelectItem value="CAD">CAD (C$)</SelectItem>
                      <SelectItem value="BRL">BRL (R$)</SelectItem>
                      <SelectItem value="CNY">CNY (¥)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="invoiceDate">{t("form.invoiceDate")}</Label>
                  <Input
                    id="invoiceDate"
                    type="date"
                    value={invoiceData.invoiceDate}
                    onChange={(e) => setInvoiceData({ ...invoiceData, invoiceDate: e.target.value, supplyDate: invoiceData.supplyDate || e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="dueDate">{t("form.dueDate")}</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={invoiceData.dueDate}
                    onChange={(e) => setInvoiceData({ ...invoiceData, dueDate: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="supplyDate">{t("form.supplyDate")}</Label>
                  <Input
                    id="supplyDate"
                    type="date"
                    value={invoiceData.supplyDate ?? ""}
                    onChange={(e) => setInvoiceData({ ...invoiceData, supplyDate: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg shadow-md border border-border max-w-full box-border overflow-x-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">{t("form.lineItems")}</h3>
                <Button onClick={addLineItem} disabled={invoiceData.lineItems.length >= MAX_ITEMS} size="sm" variant="outline" className="min-h-[44px]">
                  <Plus className="w-4 h-4 mr-2" />
                  {t("form.addLine")}
                </Button>
              </div>
              <div className="space-y-4">
                {invoiceData.lineItems.map((item) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-12 sm:col-span-5">
                      <Label htmlFor={"description-" + item.id}>{t("form.description")}</Label>
                      <Input id={"description-" + item.id}
                        value={item.description}
                        onChange={(e) => updateLineItem(item.id, "description", e.target.value)}
                        placeholder={t("form.description")}
                      />
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <Label htmlFor={"quantity-" + item.id}>{t("form.quantity")}</Label>
                      <Input id={"quantity-" + item.id} max={MAX_QUANTITY} step="any"
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateLineItem(item.id, "quantity", parseFloat(e.target.value) || 0)}
                        min="0"
                      />
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <Label htmlFor={"rate-" + item.id}>{t("form.rate")}</Label>
                      <Input id={"rate-" + item.id} max={MAX_RATE}
                        type="number"
                        value={item.rate}
                        onChange={(e) => updateLineItem(item.id, "rate", parseFloat(e.target.value) || 0)}
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <Label htmlFor={"amount-" + item.id}>{t("form.amount")}</Label>
                      <Input id={"amount-" + item.id} value={item.amount.toFixed(2)} disabled />
                    </div>
                    <div className="col-span-3 sm:col-span-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={t("draft.removeRow")}
                        onClick={() => removeLineItem(item.id)}
                        disabled={invoiceData.lineItems.length === 1}
                        className="min-h-[44px] min-w-[44px]"
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg shadow-md border border-border max-w-full box-border">
              <h3 className="text-xl font-semibold mb-4">{t("form.tax")}/{t("form.shipping")}/{t("form.discount")}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="taxRate">{t("form.tax")} (%)</Label>
                  <Input
                    id="taxRate" max="1000"
                    type="number"
                    value={invoiceData.taxRate}
                    onChange={(e) => setInvoiceData({ ...invoiceData, taxRate: parseFloat(e.target.value) || 0 })}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <Label htmlFor="shipping">{t("form.shipping")}</Label>
                  <Input
                    id="shipping" max={MAX_RATE}
                    type="number"
                    value={invoiceData.shipping}
                    onChange={(e) => setInvoiceData({ ...invoiceData, shipping: parseFloat(e.target.value) || 0 })}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <Label htmlFor="discountRate">{t("form.discount")}</Label>
                  <Input
                    id="discountRate" max="100"
                    type="number"
                    value={invoiceData.discountRate}
                    onChange={(e) => setInvoiceData({ ...invoiceData, discountRate: parseFloat(e.target.value) || 0 })}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg shadow-md border border-border max-w-full box-border">
              <Label htmlFor="notes">{t("form.notes")}</Label>
              <Textarea
                id="notes"
                value={invoiceData.notes}
                onChange={(e) => setInvoiceData({ ...invoiceData, notes: e.target.value })}
                placeholder={t("form.notes")}
                rows={4}
              />
            </div>
          </div>

          {/* Preview Section */}
          <div className="lg:sticky lg:top-4 h-fit max-w-full overflow-x-auto">
            <InvoicePreview
              invoiceData={invoiceData}
              subtotal={subtotal}
              tax={tax}
              discount={discount}
              total={total}
              validationError={validation ? t(validation) : undefined}
            />
            <div className="mt-4 text-center max-w-full">
              <AdsenseSlot name="slot2" sizeHint="728x90" />
              <div className="mt-3 md:mt-4">
                <BuyMeACoffeeButton />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
