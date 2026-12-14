import { Helmet } from "react-helmet";
import { canonicalUrl } from "@/lib/env";
export default function Privacy() {
  return (
    <div className="min-h-screen bg-background py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <Helmet>
          <title>Privacy Policy – Free Online Invoice Generator</title>
          <meta
            name="description"
            content="Legal-grade privacy policy for the free invoice generator. Your invoice data remains on your device."
          />
          <link rel="canonical" href={canonicalUrl("/privacy")} />
        </Helmet>
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>

        <div className="prose prose-lg max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-4">Overview & Scope</h2>
            <p className="text-muted-foreground">
              This Privacy Policy explains how we handle information when you use our free, browser-based invoice generator
              available at this website (the "Service"). The Service is designed to operate entirely client-side. We do not
              transmit, collect, or store your invoice content on our servers.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Controller & Contact</h2>
            <p className="text-muted-foreground">
              The website operator of Free Invoice Generator ("we", "us") acts as the data controller for limited site data
              described below. For questions or rights requests, please contact us via the {" "}
              <a href="/contact">Contact</a> page.
            </p>
            <p className="text-muted-foreground mt-4">
              Google acts as an independent controller for Google Analytics and Google AdSense when those services are enabled and you
              have provided consent.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Data We Process</h2>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-2">
              <li>
                <strong>Invoice content (entered by you):</strong> processed locally in your browser and used only to generate
                a printable invoice, PDF or editable JSON draft. Drafts are unencrypted files on your device. We do not send or store your invoice content on our servers.
              </li>
              <li>
                <strong>Preferences:</strong> language and theme settings may be stored in your browser's local storage to improve
                usability. No identifiers or invoice data are stored.
              </li>
              <li>
                <strong>Contact form data:</strong> when you submit the <a href="/contact">Contact</a> form, we process your name,
                email address, subject, and message for the sole purpose of responding to your inquiry. We do not use contact form
                submissions for marketing or profiling.
              </li>
              <li>
                <strong>Usage data:</strong> anonymous page events (e.g., page views) may be collected via Google Analytics if you consent
                and privacy mode is not enabled. IP anonymization is enabled. We do not associate usage data with invoice content.
              </li>
              <li>
                <strong>Advertising data:</strong> if you consent, Google AdSense may place cookies to deliver ads and measure effectiveness.
                You can manage ad personalization through Google's Ad Settings.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Purposes & Legal Bases</h2>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-2">
              <li>
                <strong>Service operation (strictly necessary):</strong> deliver the website, remember preferences, and render invoices
                locally. Legal basis: our legitimate interests in providing the Service and your use of it.
              </li>
              <li>
                <strong>Responding to inquiries:</strong> process contact form submissions to reply to your requests. Legal basis: our
                legitimate interests in supporting users and, where applicable, steps taken at your request prior to entering into a
                contract.
              </li>
              <li>
                <strong>Analytics (optional):</strong> improve the Service through aggregated usage statistics. Legal basis: your consent.
              </li>
              <li>
                <strong>Advertising (optional):</strong> display non-intrusive ads and measure performance. Legal basis: your consent.
              </li>
            </ul>
            <p className="text-muted-foreground mt-4">
              When privacy mode is enabled via configuration, analytics and advertising scripts are disabled by design regardless of consent.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Cookies & Consent</h2>
            <p className="text-muted-foreground">
              We use strictly necessary local storage for preferences. Analytics and advertising use cookies only with your consent.
              You may withdraw consent at any time by adjusting your browser's cookie settings or clearing site data. If you do not
              consent, analytics and advertising will not load.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Third-Party Providers</h2>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-2">
              <li>
                <strong>Resend (email delivery):</strong> used to send contact form emails to our support inbox. Resend acts as a
                processor on our behalf. We send only the fields you provide in the contact form (name, email, subject, message). Policies:
                {" "}
                <a href="https://resend.com/legal/privacy" target="_blank" rel="noopener noreferrer">Resend Privacy Policy</a>.
              </li>
              <li>
                <strong>Google Analytics:</strong> used for aggregated statistics when consented. We configure IP anonymization and do not
                send invoice content. Policies: {" "}
                <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google Privacy Policy</a>.
              </li>
              <li>
                <strong>Google AdSense:</strong> used to display ads when consented. You may manage ad personalization via {" "}
                <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Ad Settings</a>.
                Policies: {" "}
                <a href="https://support.google.com/adsense/answer/7670013" target="_blank" rel="noopener noreferrer">AdSense Privacy</a>.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">International Transfers</h2>
            <p className="text-muted-foreground">
              Third-party providers may process data in multiple jurisdictions (including outside your country). We rely on those
              providers' published safeguards and contractual commitments. For EEA/UK users, transfers are handled by those providers
              under applicable mechanisms (e.g., Standard Contractual Clauses). We do not transfer your invoice content to any server.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Retention</h2>
            <p className="text-muted-foreground">
              We do not retain invoice content. Browser preferences remain until you clear site data. Contact form submissions are
              retained only as long as necessary to address your inquiry and for reasonable record-keeping (typically up to 12 months,
              unless required longer to resolve ongoing support or legal obligations). Third-party retention (analytics, advertising,
              email delivery) follows their policies linked above.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Security</h2>
            <p className="text-muted-foreground">
              Invoices are generated client-side without server processing. Transport-layer security (HTTPS) protects general site
              traffic. As we do not collect invoice data, the risk surface is minimized. You can further protect privacy by using your
              browser's private mode and clearing site data.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Your Rights</h2>
            <p className="text-muted-foreground">
              Depending on your location, you may have rights to access, rectify, delete, restrict, object, or withdraw consent. Because
              we do not store invoice content, these rights mainly apply to cookie-based analytics/advertising. You may withdraw consent
              or disable cookies at any time. EEA/UK users may also lodge a complaint with a supervisory authority.
            </p>
            <p className="text-muted-foreground mt-4">
              California (CCPA/CPRA): we do not sell personal information. Cross-context behavioral advertising through AdSense occurs only
              if you consent to advertising cookies; opt out by rejecting such cookies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Children's Privacy</h2>
            <p className="text-muted-foreground">
              The Service is not directed to children, and we do not knowingly collect personal information from children.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Do Not Track</h2>
            <p className="text-muted-foreground">
              We honor your consent choices for analytics and advertising. While "Do Not Track" (DNT) signals are not consistently
              recognized across the industry, declining consent prevents these optional services from loading.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Changes to This Policy</h2>
            <p className="text-muted-foreground">
              We may update this policy to reflect operational, legal, or regulatory changes. Material changes will be highlighted on this page.
              Last updated: 12 November 2025.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Verification Guide</h2>
            <p className="text-muted-foreground">You can independently verify our privacy claims without sharing data:</p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-2">
              <li>Open developer tools → Network. Fill invoice fields and download/print; no requests contain invoice content.</li>
              <li>Language switching only fetches static translation files under <code>/i18n/&lt;locale&gt;.json</code>.</li>
              <li>Enable "Offline" in Network. Invoice creation still works, showing no server dependency.</li>
              <li>Privacy Mode build: when enabled, analytics and ad scripts are disabled by design.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact</h2>
            <p className="text-muted-foreground">
              For questions about this policy, please reach us via the {" "}
              <a href="/contact">Contact</a> page. Contact form data is used solely to respond to your inquiry; we do not add you to
              mailing lists without a clear opt-in.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
