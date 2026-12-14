import { Helmet } from "react-helmet";
import { canonicalUrl } from "@/lib/env";
export default function About() {
  return (
    <div className="min-h-screen bg-background py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <Helmet>
          <title>About – Free Online Invoice Generator</title>
          <meta name="description" content="Learn about our mission to make invoicing simple, fast, and free." />
          <link rel="canonical" href={canonicalUrl("/about")} />
        </Helmet>
        <h1 className="text-4xl font-bold mb-8">About Free Invoice Generator</h1>

        <div className="prose prose-lg max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-4">Our Mission</h2>
            <p className="text-muted-foreground">
              We created this free online invoice generator to help freelancers, contractors, and small businesses create professional invoices without the hassle of complicated software or expensive subscriptions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Why We Built This</h2>
            <p className="text-muted-foreground">
              Invoicing should be simple. Too many invoice tools require sign-ups, credit cards, or complicated setups. We wanted to create an invoice maker that works instantly in your browser, respects your privacy, and produces professional results every time.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Key Features</h2>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Completely free - no hidden costs or premium tiers</li>
              <li>No sign-up required - start creating invoices immediately</li>
              <li>Privacy-focused - your data never leaves your browser</li>
              <li>Professional PDF output - ready to send to clients</li>
              <li>Multi-currency support - work with international clients</li>
              <li>Logo upload - brand your invoices professionally</li>
              <li>Responsive design - works on desktop, tablet, and mobile</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Who This Is For</h2>
            <p className="text-muted-foreground">
              This online invoice generator is perfect for:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
              <li>Freelancers who need quick invoice creation</li>
              <li>Contractors billing clients for services</li>
              <li>Small businesses without accounting software</li>
              <li>Consultants invoicing multiple clients</li>
              <li>Anyone who needs professional invoices fast</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Our Commitment</h2>
            <p className="text-muted-foreground">
              We're committed to keeping this invoice generator free and simple. We fund the service through non-intrusive advertising, ensuring everyone can access professional invoicing tools regardless of budget.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
