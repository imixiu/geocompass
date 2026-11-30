import { getSiteStats, getLatestArticles, getAllAuthors } from "../../lib/db";
import { TOPICS } from "../../lib/topics";
import { HEADER_TEMPLATE, FOOTER_TEMPLATE } from "../../lib/templates";
import { SITE_NAME, SITE_ORIGIN, SITE_DESCRIPTION, TOOL_LINK_PLACEHOLDER } from "../../lib/config";

export const dynamic = "force-dynamic";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function fmtDate(d: string | null): string {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  } catch { return ""; }
}

const HOME_CSS = `
.home-wrap{max-width:1140px;margin:0 auto;padding:40px 24px 0;}
.sec-head{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin:0 0 20px;flex-wrap:wrap;}
.sec-head h2{font-size:1.9rem;font-weight:500;letter-spacing:-0.4px;color:#000;}
.sec-head a{font-size:13px;font-weight:600;color:var(--cyan);}
.sec-head a:hover{text-decoration:underline;}

.featured{display:grid;grid-template-columns:1.55fr 1fr;gap:20px;margin-bottom:56px;}
.f-main{background:var(--navy);border-radius:var(--radius);padding:38px 36px;display:flex;flex-direction:column;justify-content:flex-end;min-height:360px;transition:background .15s;}
.f-main:hover{background:#001a55;}
.f-main .f-topic{font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#8fadff;margin-bottom:14px;}
.f-main h3{font-size:1.75rem;font-weight:500;line-height:1.3;color:#fff;letter-spacing:-0.3px;margin-bottom:12px;}
.f-main .f-date{font-size:13px;color:rgba(255,255,255,0.6);margin-bottom:14px;}
.f-main .f-ex{font-size:.95rem;color:rgba(255,255,255,0.8);line-height:1.65;margin-bottom:22px;max-width:560px;}
.f-btn{display:inline-block;padding:11px 22px;background:var(--cyan);color:#fff;border-radius:var(--radius);font-weight:600;font-size:13px;letter-spacing:0.4px;transition:background .15s;width:fit-content;}
.f-btn:hover{background:#0440d6;}
.f-side{display:flex;flex-direction:column;gap:20px;}
.f-side .a-card{flex:1;justify-content:center;}

.topics-row{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:56px;}
.topic-pill{background:#fff;border:1px solid var(--border);border-radius:var(--radius);padding:10px 18px;font-size:14px;font-weight:600;color:var(--cyan);transition:all .15s;}
.topic-pill:hover{border-color:var(--cyan);background:#f2f6ff;}
.topic-pill .n{color:var(--faint);font-weight:400;font-size:12.5px;margin-left:6px;}

.tool-cta{background:var(--navy);border-radius:var(--radius);padding:34px 36px;display:flex;align-items:center;justify-content:space-between;gap:24px;margin-bottom:56px;flex-wrap:wrap;}
.tool-cta h3{font-size:1.35rem;font-weight:500;color:#fff;margin-bottom:6px;}
.tool-cta p{font-size:.92rem;color:rgba(255,255,255,0.72);max-width:560px;}
@media(max-width:860px){.featured{grid-template-columns:1fr;}.f-main{min-height:auto;padding:28px 24px;}.f-main h3{font-size:1.4rem;}}
`;

export async function GET() {
  const [stats, latest, authors] = await Promise.all([
    getSiteStats(),
    getLatestArticles(9),
    getAllAuthors(),
  ]);

  const renderedHeader = HEADER_TEMPLATE
    .replace("{{TITLE}}", `${SITE_NAME} — SEO & GEO Playbooks for the AI Search Era`)
    .replace("{{DESCRIPTION}}", escapeHtml(SITE_DESCRIPTION))
    .replace("{{CANONICAL}}", `${SITE_ORIGIN}/`)
    .replace("{{OG_META}}", [
      `<meta property="og:title" content="${SITE_NAME} — SEO & GEO Playbooks">`,
      `<meta property="og:description" content="${escapeHtml(SITE_DESCRIPTION)}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:url" content="${SITE_ORIGIN}/">`,
      `<meta property="og:site_name" content="${SITE_NAME}">`,
    ].join("\n    "))
    .replace("</head>", `<style>${HOME_CSS}</style>\n</head>`);

  const authorName = (slug: string | null) =>
    authors.find((x) => x.slug === slug)?.name || (slug ?? "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const cardHtml = (a: any, withMeta = true) => {
    const type = a.type ?? "guides";
    const topic = TOPICS[type];
    const title = escapeHtml(a.title ?? a.short_title ?? "");
    const desc = escapeHtml((a.description ?? "").slice(0, 140));
    const href = `/${type}/${escapeHtml(a.short_title ?? "")}`;
    const img = a.img ? `<img src="${escapeHtml(a.img)}" alt="${title}" loading="lazy" width="400" height="180">` : "";
    const meta = withMeta
      ? `<div class="meta">${escapeHtml(authorName(a.author))} · ${fmtDate(a.published_time)}</div>`
      : "";
    return `<a href="${href}" class="a-card" style="--card-accent:${topic?.accent ?? "#054bff"}">${img}<div class="a-card-body"><div class="chip">${escapeHtml(topic?.label ?? type)}</div><h3>${title}</h3><p>${desc}</p>${meta}</div></a>`;
  };

  // Featured: latest article as navy hero, next two as side cards
  const [feat, ...rest] = latest;
  let featuredHtml = "";
  if (feat) {
    const fTopic = TOPICS[feat.type ?? "guides"];
    featuredHtml = `<section>
      <div class="sec-head"><h2>Featured Stories</h2><a href="/ai-geo">Browse all articles</a></div>
      <div class="featured">
        <a class="f-main" href="/${feat.type}/${escapeHtml(feat.short_title ?? "")}">
          <div class="f-topic">${escapeHtml(fTopic?.label ?? feat.type ?? "")}</div>
          <h3>${escapeHtml(feat.title ?? "")}</h3>
          <div class="f-date">${fmtDate(feat.published_time)} · ${escapeHtml(authorName(feat.author))}</div>
          <div class="f-ex">${escapeHtml((feat.description ?? "").slice(0, 220))}</div>
          <span class="f-btn">READ ARTICLE</span>
        </a>
        <div class="f-side">${rest.slice(0, 2).map((a) => cardHtml(a, false)).join("")}</div>
      </div>
    </section>`;
  }

  // Topics row with counts
  const topicsHtml = `<section>
    <div class="sec-head"><h2>Blog Topics</h2></div>
    <div class="topics-row">
      ${Object.entries(TOPICS).map(([key, t]) =>
        `<a class="topic-pill" href="/${key}">${escapeHtml(t.label)}<span class="n">${stats.byType[key] ?? 0}</span></a>`
      ).join("")}
    </div>
  </section>`;

  // Latest stories grid
  const latestItems = latest.slice(feat ? 3 : 0);
  const latestHtml = `<section>
    <div class="sec-head"><h2>Latest Stories</h2></div>
    <div class="articles-grid" style="margin-top:0;">
      ${latestItems.map((a) => cardHtml(a)).join("") || `<p style="color:var(--muted)">New guides are published daily — check back soon.</p>`}
    </div>
  </section>`;

  // Tool CTA (external link slot)
  const toolHtml = `<section>
    <div class="tool-cta">
      <div>
        <h3>Free AI-Search &amp; SEO Tools</h3>
        <p>Our companion toolkit for GEO audits, AI-visibility tracking and on-page checks — built by the same team.</p>
      </div>
      <a class="f-btn" href="${TOOL_LINK_PLACEHOLDER}">EXPLORE TOOLKIT</a>
    </div>
  </section>`;

  const html = renderedHeader + `<main class="home-wrap">
    ${featuredHtml}
    ${topicsHtml}
    ${latestHtml}
    ${toolHtml}
  </main>` + FOOTER_TEMPLATE;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    },
  });
}
