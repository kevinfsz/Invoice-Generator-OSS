# Configuration & Environment Management

This project uses Vite and loads configuration from environment variables. Client-visible variables MUST be prefixed with `VITE_`.

## Files

- `.env.example` – sample variables; commit this file
- `.env.development.local` – local dev secrets; DO NOT commit
- `.env.production.local` – production build secrets; DO NOT commit
- `.gitignore` – ignores `.env*` except `.env.example`

## Variables

- `VITE_GA_ID` – Google Analytics Measurement ID (e.g., `G-XXXXXXXXXX`)
- `VITE_ADSENSE_PUB_ID` – AdSense Publisher ID (e.g., `ca-pub-XXXXXXXXXXXXXX`)
- `VITE_ADSENSE_SLOT_1..3` – Optional Ad unit slot IDs
- `VITE_SITE_URL` – Canonical base URL (e.g., `https://invoice.example.com`); also used to generate `public/sitemap.xml` and update `public/robots.txt`.
- `VITE_ENV_NAME` – Optional environment name hint
- `VITE_PRIVACY_MODE` – Privacy-first build flag. When set to `1/true/yes/on`, disables Analytics and AdSense scripts.

## Loading Behavior

- Set `VITE_COOKIEBOT_ID` to load your own Cookiebot consent manager. Analytics requires statistics consent and a production GA ID. AdSense requires marketing consent. Without consent both remain disabled.
- AdSense script loads only in production when `VITE_ADSENSE_PUB_ID` and slot are present. In development, placeholders render to avoid errors.
- Canonical and JSON‑LD use `VITE_SITE_URL` when provided; otherwise fallback to `window.location.origin`.
- Privacy Mode disables GA/AdSense regardless of environment.

## CI/CD Injection

Recommended approaches:
- Set variables as protected CI/CD environment secrets, injected at build time (e.g., GitHub Actions `env` or deployment platform env).
- Alternatively, provision `.env.production.local` on the build machine/runtime with secret management (e.g., Azure/GCP Secrets Manager).

Additionally, generate sitemap and update robots in CI before build:

```yaml
      - name: Generate sitemap
        env:
          VITE_SITE_URL: ${{ secrets.SITE_URL }}
          VITE_ENV_NAME: production
        run: npm run sitemap
```

Example GitHub Actions step:

```yaml
env:
  VITE_GA_ID: ${{ secrets.VITE_GA_ID }}
  VITE_ADSENSE_PUB_ID: ${{ secrets.VITE_ADSENSE_PUB_ID }}
  VITE_ADSENSE_SLOT_1: ${{ secrets.VITE_ADSENSE_SLOT_1 }}
  VITE_ADSENSE_SLOT_2: ${{ secrets.VITE_ADSENSE_SLOT_2 }}
  VITE_ADSENSE_SLOT_3: ${{ secrets.VITE_ADSENSE_SLOT_3 }}
  VITE_SITE_URL: ${{ secrets.VITE_SITE_URL }}
```

## Versioning of Config Changes

- Keep all edits in `.env.example` synchronized and commit with descriptive messages.
- Use Git tags (e.g., `config-v1`, `config-v2`) to mark notable config releases.
- Enable the included pre‑commit hook to prevent accidental commit of `.env*` files.

Enable hook via:

```sh
npm run hooks:install
```

## Local Development

1. Copy `.env.example` to `.env.development.local` and fill in values.
2. Run `npm run dev`. In development, GA/AdSense will not load; placeholders render.
3. Optional: run `npm run sitemap` to create `public/sitemap.xml` and update `public/robots.txt` with `Sitemap:` entry based on `VITE_SITE_URL`.
4. Privacy verification:
   - Set `VITE_PRIVACY_MODE=true` to fully disable GA/AdSense.
   - Use DevTools → Network to confirm no requests carry invoice content; language files load under `/i18n/<locale>.json` only.

## Security

- Never commit real secrets.
- Restrict secret visibility in CI to release branches.
- Rotate keys regularly and update `.env.example` when variable names change.
