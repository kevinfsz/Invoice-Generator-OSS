import React from "react";
import { useI18n } from "@/lib/i18n";

const InvoicingGuide: React.FC = () => {
  const { t } = useI18n();
  const title = t("guide.title") === "guide.title" ? "Invoicing Guide" : t("guide.title");
  const introTitle = t("guide.intro.title") === "guide.intro.title" ? "Introduction to the Essential Invoicing Guide for Freelancers and Small Business Owners" : t("guide.intro.title");
  const p1 = t("guide.intro.p1") === "guide.intro.p1" ? "Welcome to our comprehensive guide, designed to demystify the invoicing and accounting processes for freelancers and small business owners. Mastering these crucial skills is essential for ensuring that your business runs smoothly, payments are received on time, and your financial health is maintained. Proper invoicing and accounting not only secure your cash flow but also provide clarity into your business operations, allowing for informed decision-making and strategic planning." : t("guide.intro.p1");
  const p2 = t("guide.intro.p2");
  const p3 = t("guide.intro.p3") === "guide.intro.p3" ? "Let's embark on this journey to financial organization and success together, starting with the basics and moving towards mastering effective invoicing and foundational accounting principles." : t("guide.intro.p3");

  return (
    <section className="container mx-auto px-4 page-fade-in">
      <div className="guide-card">
        <main className="guide-content">
          <h1 className="text-3xl font-extrabold mb-6">{title}</h1>
          <h2 className="text-xl font-bold mb-4">{introTitle}</h2>
          <article className="prose prose-sm md:prose text-foreground/90 space-y-4">
            <p>{p1}</p>
            <p>{p2}</p>
            <p>{p3}</p>
          </article>
        </main>
      </div>
    </section>
  );
};

export default InvoicingGuide;
