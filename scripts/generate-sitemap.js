import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { z } from "zod";

// Try loading environment files in a sensible order
const envName = process.env.VITE_ENV_NAME || process.env.NODE_ENV || "production";
const candidates = [
  `.env.${envName}.local`,
  `.env.${envName}`,
  `.env.local`,
  `.env`,
];

for (const file of candidates) {
  const full = path.resolve(process.cwd(), file);
  if (fs.existsSync(full)) {
    dotenv.config({ path: full });
    break;
  }
}

const site = new URL(process.env.VITE_SITE_URL || "https://makeinvoiceapp.com");
if (!["https:", "http:"].includes(site.protocol) || site.username || site.password) {
  throw new Error("VITE_SITE_URL must be an HTTP(S) site URL without credentials");
}

// Only include canonical industry paths. The router also accepts unprefixed English aliases.
const baseRoutes = ["/", "/about", "/contact", "/terms", "/privacy"];
const locales = ["en", "es", "pt-br", "fr", "de", "zh-cn"];
const localizedHome = locales.map(locale => `/${locale}/`);
const localizedDirectory = locales.map(locale => `/${locale}/industries`);
const text = z.string().trim().min(1);
const industry = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  industryName: text,
  seoTitle: text,
  seoDescription: text,
  heroTitle: text,
  painPoints: z.array(text).min(1),
  faqs: z.array(z.object({ question: text, answer: text })).min(1),
  defaultLineItems: z.array(z.object({ description: text, price: z.number().finite().nonnegative() })).min(1),
});
const catalog = z.array(industry).min(1).parse(JSON.parse(fs.readFileSync("seo-industries.json", "utf8")));
const slugs = catalog.map(entry => entry.slug);
if (new Set(slugs).size !== slugs.length) throw new Error("Duplicate industry slug");

const industryRoutes = slugs.flatMap(slug =>
  locales.map(locale => `/${locale}/industry/${slug}`)
);

const routes = [...baseRoutes, ...localizedHome, ...localizedDirectory, ...industryRoutes];
const xmlItems = routes.map(route => {
  const isHome = route === "/" || localizedHome.includes(route);
  const priority = isHome ? "0.8" : route.includes("/industry/") ? "0.7" : "0.6";
  return `  <url>
    <loc>${site.origin}${route}</loc>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
}).join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlItems}
</urlset>
`;

const outFile = path.resolve("public/sitemap.xml");
fs.writeFileSync(outFile, xml, "utf8");
console.log(`Sitemap generated: ${outFile} (${routes.length} URLs for ${site.origin})`);
