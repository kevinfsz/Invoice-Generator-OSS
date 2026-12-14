import React, { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Link } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Button } from "@/components/ui/button";

type TocItem = { id: string; label: string; children?: TocItem[] };

const Help: React.FC = () => {
  const { t } = useI18n();

  // Table of contents (anchors)
  const toc: TocItem[] = useMemo(
    () => [
      { id: "overview", label: "Overview" },
      {
        id: "why",
        label: "Why use Invoice Generator?",
        children: [
          { id: "why-points", label: "Key benefits" },
        ],
      },
      {
        id: "how",
        label: "How do I use Invoice Generator?",
        children: [
          { id: "making", label: "Making an invoice" },
          { id: "sending", label: "Sending invoices" },
          { id: "payments", label: "Payments" },
          { id: "downloading", label: "Downloading invoices" },
          { id: "saving", label: "Saving invoices" },
          { id: "customizing", label: "Customizing templates" },
          { id: "requirements", label: "System requirements" },
        ],
      },
      {
        id: "storage",
        label: "Storage & security",
        children: [
          { id: "store-send", label: "Storage for sending" },
          { id: "store-download", label: "Storage for downloads" },
        ],
      },
      { id: "whats-new", label: "What’s new" },
      { id: "api", label: "API & resources" },
    ],
    [],
  );

  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <section className="container mx-auto px-4 py-8 page-fade-in">
      <div className="help-card">
        {/* Header row & tools */}
        <div className="flex items-center justify-between px-5 pt-5">
          <h1 className="text-xl md:text-2xl font-bold">{t("help.title") === "help.title" ? "Help" : t("help.title")}</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setSearchOpen(true)}>Search Help</Button>
            <Link to="/guide" className="text-primary hover:underline">{t("nav.guide") === "nav.guide" ? "Invoicing Guide" : t("nav.guide")}</Link>
          </div>
        </div>

        {/* 两栏布局：左侧目录，右侧正文 */}
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 p-5">
          {/* Collapsible TOC */}
          <aside className="help-toc">
            <Accordion type="single" collapsible defaultValue="item-why" className="bg-muted rounded-md border">
              <AccordionItem value="item-overview">
                <AccordionTrigger className="pl-[10px] pr-3">Overview</AccordionTrigger>
                <AccordionContent className="pl-[10px]">
                  <ul className="space-y-2">
                    <li><a href="#overview" className="toc-link">Page intro</a></li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-why">
                <AccordionTrigger className="pl-[10px] pr-3">Why use Invoice Generator?</AccordionTrigger>
                <AccordionContent className="pl-[10px]">
                  <ul className="space-y-2">
                    <li><a href="#why" className="toc-link">Section summary</a></li>
                    <li><a href="#why-points" className="toc-link">Key benefits</a></li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-how">
                <AccordionTrigger className="pl-[10px] pr-3">How do I use it?</AccordionTrigger>
                <AccordionContent className="pl-[10px]">
                  <ul className="space-y-2">
                    <li><a href="#making" className="toc-link">Making an invoice</a></li>
                    <li><a href="#sending" className="toc-link">Sending invoices</a></li>
                    <li><a href="#payments" className="toc-link">Payments</a></li>
                    <li><a href="#downloading" className="toc-link">Downloading invoices</a></li>
                    <li><a href="#saving" className="toc-link">Saving invoices</a></li>
                    <li><a href="#customizing" className="toc-link">Customizing templates</a></li>
                    <li><a href="#requirements" className="toc-link">System requirements</a></li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-storage">
                <AccordionTrigger className="pl-[10px] pr-3">Storage & security</AccordionTrigger>
                <AccordionContent className="pl-[10px]">
                  <ul className="space-y-2">
                    <li><a href="#store-send" className="toc-link">Storage for sending</a></li>
                    <li><a href="#store-download" className="toc-link">Storage for downloads</a></li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-new">
                <AccordionTrigger className="pl-[10px] pr-3">What’s new</AccordionTrigger>
                <AccordionContent className="pl-[10px]">
                  <ul className="space-y-2">
                    <li><a href="#whats-new" className="toc-link">Release Notes</a></li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-api">
                <AccordionTrigger className="pl-[10px] pr-3">API & resources</AccordionTrigger>
                <AccordionContent className="pl-[10px]">
                  <ul className="space-y-2">
                    <li><a href="#api" className="toc-link">Resources</a></li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </aside>

          {/* Content */}
          <main className="help-content">
            <section id="overview" className="prose prose-sm text-foreground/90">
              <p>Use the editor to prepare a PDF for your client and an editable draft for yourself.</p>
              <h2 id="why">Why use Invoice Generator?</h2>
              <p id="why-points">Start with a blank invoice or an industry template. The preview updates in your browser as you type. No account is required.</p>
              <h2 id="how">How do I use Invoice Generator?</h2>
              <h3 id="making">Making an invoice</h3>
              <p>Fill in the business and client names. Check the invoice number, dates and currency. Add a description, quantity and unit price for each line. Tax and discount both use the subtotal before shipping.</p>
              <h3 id="sending">Sending invoices</h3>
              <p>Download the PDF, check the pages and attach it to your own email. The editor does not send invoices.</p>
              <h4 id="payments">Payments</h4>
              <p>Include payment instructions in Notes. Arrange and track payments separately.</p>
              <h3 id="downloading">Downloading invoices</h3>
              <p>Choose Download PDF or Print. If a field needs attention, correct it and try again.</p>
              <h4 id="saving">Saving invoices</h4>
              <p>Use Save draft to download a JSON file. Use Open draft to continue working from that file. Save before leaving the page, changing language or starting a new invoice.</p>
              <h3 id="customizing">Customizing templates</h3>
              <p>Choose a template and adjust the suggested lines. Enter your own prices and check the currency before exporting. Logos can be PNG, JPEG or WebP up to 1 MB.</p>
              <h3 id="requirements">System requirements</h3>
              <p>Use a modern browser with JavaScript and downloads enabled.</p>
              <h2 id="storage">Storage &amp; security</h2>
              <h3 id="store-send">Sharing a file</h3>
              <p>Check the recipient. A draft includes all fields, including hidden tax details. Share only the intended PDF.</p>
              <h3 id="store-download">Local files</h3>
              <p>The editor keeps no invoice history. Protect downloaded drafts and PDFs like any other client records.</p>
              <h2 id="whats-new">What’s new</h2>
              <p>Reopen a draft, switch to a fresh invoice or export several pages as one PDF.</p>
              <h2 id="api">API &amp; resources</h2>
              <p>There is no hosted invoice API. Explore the <a href="https://github.com/kevinfsz/Invoice-Generator-OSS">source code</a> or <Link to="/">open the editor</Link>.</p>
            </section>
          </main>
        </div>
      </div>

      {/* Search dialog */}
      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
        <CommandInput placeholder="Search help topics…" />
        <CommandList>
          <CommandEmpty>No results found</CommandEmpty>
          <CommandGroup heading="Table of Contents">
            {toc.flatMap((item) => [item, ...(item.children || [])]).map((item) => (
              <CommandItem key={item.id} onSelect={() => {
                const el = document.getElementById(item.id);
                if (el) {
                  el.scrollIntoView({ behavior: "smooth", block: "start" });
                }
                setSearchOpen(false);
              }}>
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </section>
  );
};

export default Help;
