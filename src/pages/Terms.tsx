import { Helmet } from "react-helmet";
import { canonicalUrl } from "@/lib/env";
export default function Terms() {
  return (
    <div className="min-h-screen bg-background py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <Helmet>
          <title>Terms of Use – Free Online Invoice Generator</title>
          <meta name="description" content="Terms of use for the free online invoice generator." />
          <link rel="canonical" href={canonicalUrl("/terms")} />
        </Helmet>
        <h1 className="text-4xl font-bold mb-8">Terms of Use</h1>

        <div className="prose prose-lg max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-4">Acceptance of Terms</h2>
            <p className="text-muted-foreground">
              By using our free online invoice generator, you agree to these terms of use. If you do not agree, please do not use this service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Service Description</h2>
            <p className="text-muted-foreground">
              Free Invoice Generator is a browser-based tool that allows you to create, preview, and download professional invoices as PDF files. The service is provided free of charge.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">User Responsibilities</h2>
            <p className="text-muted-foreground">
              You are responsible for the accuracy and legality of the information you enter into invoices. You agree to use this invoice generator only for lawful purposes and in compliance with all applicable laws and regulations.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">No Warranty</h2>
            <p className="text-muted-foreground">
              This online invoice generator is provided "as is" without warranty of any kind. We do not guarantee that the service will be error-free or uninterrupted. You use this invoice maker at your own risk.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Limitation of Liability</h2>
            <p className="text-muted-foreground">
              We are not liable for any damages arising from your use of this free invoice generator, including but not limited to lost profits, business interruption, or data loss.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Intellectual Property</h2>
            <p className="text-muted-foreground">
              The source code is available under the <a className="underline" href="https://github.com/kevinfsz/Invoice-Generator-OSS/blob/main/LICENSE">MIT License</a>. Third-party materials retain their respective licenses.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Changes to Terms</h2>
            <p className="text-muted-foreground">
              We reserve the right to modify these terms at any time. Continued use of the service after changes constitutes acceptance of the new terms.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
