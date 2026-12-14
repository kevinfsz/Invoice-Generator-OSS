import fs from "fs";
import path from "path";
import dotenv from "dotenv";

// Load env similar to sitemap script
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
const siteUrl = site.origin;

const robotsPath = path.resolve(process.cwd(), "public/robots.txt");
const robots = fs.readFileSync(robotsPath, "utf8");

const sitemapLine = `Sitemap: ${siteUrl}/sitemap.xml`;

let updated;
if (/^Sitemap:\s*/mi.test(robots)) {
  updated = robots.replace(/^Sitemap:\s*.*$/mi, sitemapLine);
} else {
  updated = robots.trimEnd() + "\n\n" + sitemapLine + "\n";
}

fs.writeFileSync(robotsPath, updated, { encoding: "utf8" });
console.log(`robots.txt updated with: ${sitemapLine}`);
