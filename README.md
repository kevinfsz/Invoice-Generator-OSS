# Invoice Generator

**English** · [简体中文](README-CN.md)

[![CI](https://github.com/kevinfsz/Invoice-Generator-OSS/actions/workflows/ci.yml/badge.svg)](https://github.com/kevinfsz/Invoice-Generator-OSS/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-12685c)](LICENSE)

Create an invoice in your browser, keep an editable copy and download a multi-page A4 PDF for your client. Start with a blank form or choose from **25 industry templates**. The editor runs without an account, database or API key.

- **Live preview** updates as you edit line items, VAT details, discounts, shipping, notes and your logo.
- **Six editor languages** include English, Simplified Chinese, French, German, Spanish and Brazilian Portuguese.
- **Seven currencies** are available — USD, EUR, GBP, AUD, CAD, CNY and BRL. Switching currency changes formatting only. It does not convert prices.

## Run locally

Install Git and Node.js 24 with npm. From a terminal, run the following commands.

```sh
git clone https://github.com/kevinfsz/Invoice-Generator-OSS.git
cd Invoice-Generator-OSS
npm ci
npm run dev
```

Open the [English editor](http://127.0.0.1:8080/en/) or [template catalog](http://127.0.0.1:8080/en/industries). If port 8080 is busy, use the address Vite prints in the terminal. You can skip environment setup for local invoicing.

## Create your first invoice

1. Choose a template and replace the suggested descriptions and zero prices with your own. Check the currency before entering amounts.
2. Enter the seller and client names, confirm the invoice number and dates, and enable VAT fields if needed. The suggested number is randomly generated. Check it against your records.
3. Add quantities, unit prices and any payment instructions. Review the total in the preview.
4. Choose **Save draft** before leaving the page. Choose **Download PDF** to share the invoice or **Print** to open your browser’s print dialog.

| File | What it contains | How to use it |
| --- | --- | --- |
| JSON draft | Editable fields, including client details, logo and VAT numbers | Choose **Open draft**, select the file and confirm replacement. |
| A4 PDF | An image of each page of the invoice | Send to the client or print. The text is not searchable and the editor cannot reopen PDFs. |

**Save before refreshing, switching languages or changing templates.** There is no autosave or invoice history. Drafts are unencrypted and can include VAT fields hidden in the current preview. Store them privately. **New invoice** clears the editor after confirmation.

### How totals work

The editor rounds each line to two decimal places before summing. It computes tax and discount independently from that subtotal, rounds each to cents and adds shipping once.

| Example | Amount |
| --- | ---: |
| 2 hours × 50.00 | 100.00 |
| Tax at 10% | +10.00 |
| Discount at 20% | −20.00 |
| Shipping | +5.00 |
| **Total** | **95.00** |

For fractional quantities, 1.5 × 8.03 rounds to 12.05. Check that the calculation and invoice fields meet your requirements. The app does not file tax documents, collect payments or email invoices.

### Troubleshooting

| Problem | What to check |
| --- | --- |
| Download or print is blocked | Fill in both names, invoice number and dates. The due date must be on or after the issue date. Each line needs a description, a positive quantity and a nonnegative price with at most two decimal places. Remove unused lines. |
| A draft will not open | Use a JSON draft from this editor, up to 2 MiB and 200 lines. Invalid drafts leave the current invoice intact. |
| A logo fails to load | Use a valid PNG, JPEG or WebP file up to 1 MiB. |
| A deployed template returns 404 on refresh | Configure the host to serve `index.html` for client-side routes while preserving static assets and API routes. |

## Deploy your own instance

### Static hosting

Set the following in `.env.production.local` or your hosting provider’s build environment. Replace the example origin with your own domain, then run the build commands from the project root.

```dotenv
VITE_SITE_URL=https://invoice.example.com
VITE_PRIVACY_MODE=true
```

```sh
npm run sitemap
npm run build
npm run preview
```

Publish `dist/`. Test a direct visit to `/en/industries` and a page refresh. The sitemap command rewrites `public/sitemap.xml` and `public/robots.txt`. Review the branding, donation links, legal pages and contact details before publishing a fork.

### Optional services and privacy

The editor processes invoice data and generates PDFs in the browser. Only enable the integrations your deployment needs.

- **Contact form** — [The Vercel function](api/contact.ts) sends contact form fields through Resend. It does not attach invoices. Configure `RESEND_API_KEY`, `RESEND_FROM` and `RESEND_TO` on the server. A static host or Vite alone cannot run this endpoint. The limit of five requests per IP per minute applies separately to each running instance.
- **Analytics and ads** — Privacy mode disables the built-in consent, analytics and ad scripts. To enable optional tracking, configure your own Cookiebot and provider IDs, turn off privacy mode and rebuild. Analytics requires statistics consent and ads require marketing consent.
- **Secrets** — Everything prefixed with `VITE_` is available to client code. Keep private keys out of those variables and out of Git. See [.env.example](.env.example) and [configuration](CONFIGURATION.md).

## Development and contributions

The app uses React, TypeScript, Vite and Tailwind CSS. Start with these files when making changes.

| Area | Source |
| --- | --- |
| Editor and preview | [InvoiceForm](src/components/InvoiceForm.tsx) · [InvoicePreview](src/components/InvoicePreview.tsx) |
| Decimal arithmetic and draft validation | [invoice.ts](src/lib/invoice.ts) · [draft.ts](src/lib/draft.ts) |
| PDF pagination with html2canvas and jsPDF | [pdf.ts](src/lib/pdf.ts) |
| Templates and translations | [Catalog](seo-industries.json) · [Industry copy](src/lib/industryCopy.ts) · [Editor translations](public/i18n/) |
| Test suites | [Unit and integration](src/lib/__tests__/) · [Browser](e2e/) |

Add a regression test for behavior changes. Run these checks before opening a pull request. Use fictional client data in examples, screenshots and bug reports.

```sh
npm run lint
npm run typecheck
npm run test:coverage
npx playwright install chromium
npm run test:e2e
npm run build
```

Vitest enforces 80% coverage for the [configured core modules](vite.config.ts). Playwright checks the editor, draft recovery, templates, PDF downloads and printing. [GitHub Actions](.github/workflows/ci.yml) runs the checks and uploads the build artifact. Hosting is a separate step.

## License

[MIT](LICENSE). Third-party dependencies retain their respective licenses.
