import { useRef, type ChangeEvent } from "react";
import { FilePlus2, FolderOpen, Save } from "lucide-react";
import { toast } from "sonner";
import { decodeDraft, encodeDraft, MAX_DRAFT_BYTES } from "@/lib/draft";
import { useI18n } from "@/lib/i18n";
import type { InvoiceData } from "./InvoiceForm";
import { Button } from "./ui/button";

type Props = {
  invoice: InvoiceData;
  onReplace: (data?: InvoiceData) => void;
};

export function DraftActions({ invoice, onReplace }: Props) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);

  function save() {
    try {
      const blob = new Blob([encodeDraft(invoice)], {type: "application/json"});
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "invoice-" + invoice.invoiceNumber.replace(/[^\w.-]/g, "_").slice(0, 64) + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      toast.error(t("draft.saveError"));
    }
  }

  async function open(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.size > MAX_DRAFT_BYTES) throw new Error("Draft too large");
      const data = decodeDraft(await file.text());
      if (data.logo) {
        const image = new Image();
        image.src = data.logo;
        await image.decode();
      }
      if (window.confirm(t("draft.replace"))) onReplace(data);
    } catch {
      toast.error(t("draft.openError"));
    }
  }

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3 print:hidden">
      <Button variant="outline" onClick={save}><Save />{t("draft.save")}</Button>
      <Button variant="outline" onClick={() => input.current?.click()}><FolderOpen />{t("draft.open")}</Button>
      <input hidden id="open-draft" type="file" accept=".json,application/json" ref={input} onChange={open} />
      <Button variant="ghost" onClick={() => window.confirm(t("draft.replace")) && onReplace()}>
        <FilePlus2 />{t("draft.new")}
      </Button>
      <p className="text-xs text-muted-foreground px-2">{t("draft.hint")}</p>
    </div>
  );
}
