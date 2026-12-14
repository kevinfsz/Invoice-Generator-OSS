# Invoice Generator

[![CI](https://github.com/kevinfsz/Invoice-Generator-OSS/actions/workflows/ci.yml/badge.svg)](https://github.com/kevinfsz/Invoice-Generator-OSS/actions/workflows/ci.yml)
[![License MIT](https://img.shields.io/badge/license-MIT-12685c)](LICENSE)

Create, edit and print invoices in your browser. Start from a blank invoice or choose one of 25 industry templates. Save an editable draft for yourself and export a PDF for your client.

**中文简介**　浏览器端发票生成器，支持 25 个行业模板、六种界面语言、七种货币、增值税字段和多页 PDF。无需注册。刷新页面或离开编辑器前，请先下载 JSON 草稿。

## Quick start

Use Node.js 24 and npm. No environment variables or server account are required for invoicing.

```sh
git clone https://github.com/kevinfsz/Invoice-Generator-OSS.git
cd Invoice-Generator-OSS
npm ci
npm run dev
```

Open [the editor](http://127.0.0.1:8080/en/), [中文编辑器](http://127.0.0.1:8080/zh-cn/) or [the template catalog](http://127.0.0.1:8080/en/industries).

## Prepare an invoice

1. Fill in the sender and recipient. Check the invoice number, currency and dates. Enable VAT fields if needed.
2. Enter a description, quantity and price for each line. Template prices start at zero. Review the live preview before exporting.
3. Choose **Save draft** to download an editable JSON file. **Open draft** restores it. Opening another draft or starting a new invoice asks for confirmation.
4. Choose **Download PDF** for a multi-page A4 file or **Print** for the browser print dialog.

The editor supports English, 简体中文, Deutsch, Español, Français and Português do Brasil. Currencies include USD, EUR, GBP, AUD, CAD, CNY and BRL. Changing the currency changes its display without converting prices.

Each line rounds to two decimal places before summing. Tax and discount both use the subtotal. Shipping is added once. A subtotal of 100 with 10% tax, 20% discount and 5 shipping gives a total of 95. Confirm your own numbering and tax requirements before issuing an invoice.

## Privacy and limits

- The editor processes invoice fields, images and exports locally. There is no account, auto-save, payment collection or server-side invoice history.
- Drafts are unencrypted and include client details, VAT numbers and the logo. Store them privately. Save before refreshing, switching languages or following a link.
- A draft can contain up to 200 lines and 2 MiB of JSON. Upload a PNG, JPEG or WebP logo up to 1 MiB.
- PDF pages are rendered as images. The exported text is not searchable.
- The optional contact form sends its own fields to a serverless endpoint. It does not attach an invoice. Analytics and advertising require configuration and consent.

## Development

React, TypeScript, Vite and Tailwind CSS power the editor. Decimal.js handles arithmetic. Zod validates drafts and contact requests. PDF export uses html2canvas and jsPDF.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check source and tests |
| `npm run typecheck` | Type-check the application |
| `npm run test:coverage` | Run Vitest and enforce 80% coverage on the configured core modules |
| `npx playwright install chromium` | Install the browser for end-to-end tests |
| `npm run test:e2e` | Exercise the editor, templates, draft recovery, printing and downloads |
| `npm run build` | Build the static site in `dist/` |
| `npm run preview` | Serve the production build locally |

For contributions, add a regression test, run the checks above and open a pull request. Use fictional client data in fixtures and screenshots.

## Deployment

Serve `dist/` with a fallback to `index.html` for client-side routes. Set `VITE_SITE_URL` to your public origin and run `npm run sitemap` before building. Review the site branding, support links, legal pages and optional integrations before deploying a fork.

For the contact form, deploy the included Vercel function and configure `RESEND_API_KEY`, `RESEND_FROM` and `RESEND_TO` on the server only. Rate limiting is per warm instance. Use a shared limiter if your deployment needs a global limit. See [configuration](CONFIGURATION.md) and [.env.example](.env.example).

## License

[MIT](LICENSE). Third-party dependencies retain their respective licenses.
