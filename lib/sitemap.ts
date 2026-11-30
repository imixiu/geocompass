// Dynamic sitemap — numbered files, ≤5000 URLs each (fleet convention: sitemap1/2/3, no categories)
import { getAllArticles } from "./db";
import { TOPICS } from "./topics";

export const dynamic = "force-dynamic";

const ORIGIN = `https://${process.env.SITE_DOMAIN || "geocompass.jinbaiwm.workers.dev"}`;
const PER_FILE = 5000;

export async function buildUrlEntries(): Promise<{ loc: string; lastmod: string }[]> {
  const articles = await getAllArticles();
  const entries: { loc: string; lastmod: string }[] = [
    { loc: `${ORIGIN}/`, lastmod: new Date().toISOString().slice(0, 10) },
  ];
  for (const key of Object.keys(TOPICS)) {
    entries.push({ loc: `${ORIGIN}/${key}`, lastmod: new Date().toISOString().slice(0, 10) });
  }
  for (const a of articles) {
    const mod = (a.modified_time || a.published_time || "").toString().slice(0, 10);
    entries.push({
      loc: `${ORIGIN}/${a.type}/${a.short_title}`,
      lastmod: mod || new Date().toISOString().slice(0, 10),
    });
  }
  return entries;
}

export function sitemapCount(total: number): number {
  return Math.max(1, Math.ceil(total / PER_FILE));
}

export function renderIndex(count: number): string {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  for (let i = 1; i <= count; i++) {
    xml += `  <sitemap><loc>${ORIGIN}/sitemap/sitemap${i}.xml</loc></sitemap>\n`;
  }
  xml += `</sitemapindex>`;
  return xml;
}

export function renderUrlset(entries: { loc: string; lastmod: string }[]): string {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  for (const e of entries) {
    const loc = e.loc.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    xml += `  <url><loc>${loc}</loc><lastmod>${e.lastmod}</lastmod></url>\n`;
  }
  xml += `</urlset>`;
  return xml;
}

