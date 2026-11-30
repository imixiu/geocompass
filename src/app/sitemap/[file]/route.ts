// /sitemap/sitemapindex.xml  -> sitemap index
// /sitemap/sitemapN.xml      -> numbered urlset (≤5000 URLs each)
import { buildUrlEntries, sitemapCount, renderIndex, renderUrlset } from "../../../../lib/sitemap";

export const dynamic = "force-dynamic";
const PER_FILE = 5000;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;
  const xmlHeaders = {
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "public, max-age=3600, s-maxage=86400",
  };

  if (file === "sitemapindex.xml") {
    const entries = await buildUrlEntries();
    return new Response(renderIndex(sitemapCount(entries.length)), { headers: xmlHeaders });
  }

  const m = file.match(/^sitemap(\d+)\.xml$/);
  if (!m) return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const n = parseInt(m[1], 10);
  const entries = await buildUrlEntries();
  const count = sitemapCount(entries.length);
  if (n < 1 || n > count) return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const slice = entries.slice((n - 1) * PER_FILE, n * PER_FILE);
  return new Response(renderUrlset(slice), { headers: xmlHeaders });
}
