import { getAllAuthors, getSiteStats } from "../../../lib/db";
import { HEADER_TEMPLATE, FOOTER_TEMPLATE } from "../../../lib/templates";

export const dynamic = "force-dynamic";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export async function GET() {
  const [authors, stats] = await Promise.all([getAllAuthors(), getSiteStats()]);

  const renderedHeader = HEADER_TEMPLATE
    .replace("{{TITLE}}", "About — GeoCompass")
    .replace("{{DESCRIPTION}}", "GeoCompass is an independent SEO & GEO knowledge base: practitioner playbooks for classic search and the AI answer era.")
    .replace("{{CANONICAL}}", "https://geocompass.jinbaiwm.workers.dev/about")
    .replace("{{OG_META}}", "");

  const html = renderedHeader + `<main class="article-wrap" style="max-width:820px;">
    <div class="page-head">
      <div class="kicker">// ABOUT</div>
      <h1>Why GeoCompass Exists</h1>
    </div>
    <div class="article-content">
      <p>Search is splitting in two. Ten blue links on one side; AI Overviews, ChatGPT, Perplexity and Gemini answers on the other. Most SEO advice still only covers the first half.</p>
      <p><strong>GeoCompass</strong> maps both halves of the map. We publish practitioner-grade playbooks on classic SEO — technical, on-page, links, local — and on <strong>GEO (Generative Engine Optimization)</strong>: the discipline of getting your content found, trusted and cited by AI engines.</p>
      <h2>What we publish</h2>
      <ul>
        <li><strong>AI / GEO</strong> — answer engine optimization, AI-visibility tracking, citation-worthy content patterns</li>
        <li><strong>Core SEO</strong> — technical audits, on-page structure, link building, local search</li>
        <li><strong>How-To guides</strong> — step-by-step playbooks you can execute the same day</li>
        <li><strong>Google Watch</strong> — algorithm updates and what actually changed</li>
      </ul>
      <h2>How we work</h2>
      <p>Every guide is written to be executed, not skimmed: concrete steps, real examples, checklists and measurement plans. We reference only verifiable facts and update guides as search platforms evolve. Today the knowledge base spans ${stats.total} guides across ${Object.keys(stats.byType).length || 10} topics, maintained by a team of ${Math.max(authors.length - 1, 0)} specialists.</p>
      <h2>Editorial independence</h2>
      <p>We do not sell rankings and do not run sponsored placements. When we recommend tools, we say why. Our companion toolkit is free to use.</p>
    </div>
  </main>` + FOOTER_TEMPLATE;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300, s-maxage=86400" },
  });
}
