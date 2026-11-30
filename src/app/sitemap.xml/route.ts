import { buildUrlEntries, sitemapCount, renderIndex } from "../../../lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const entries = await buildUrlEntries();
  const xml = renderIndex(sitemapCount(entries.length));
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
