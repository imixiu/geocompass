import { getSiteStats, getLatestArticles, getAllAuthors } from "../../lib/db";
import { TOPICS } from "../../lib/topics";
import { HEADER_TEMPLATE, FOOTER_TEMPLATE } from "../../lib/templates";
import { SITE_NAME, SITE_ORIGIN, SITE_DESCRIPTION, TOOL_LINK_PLACEHOLDER } from "../../lib/config";

export const dynamic = "force-dynamic";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const HOME_CSS = `
.hero{position:relative;padding:72px 0 56px;overflow:hidden;}
.hero-grid{display:grid;grid-template-columns:1.4fr 1fr;gap:48px;align-items:center;max-width:1200px;margin:0 auto;padding:0 24px;position:relative;z-index:1;}
.hero h1{font-family:'Space Grotesk',sans-serif;font-size:clamp(2.2rem,5vw,3.6rem);font-weight:700;line-height:1.08;letter-spacing:-1.5px;margin:14px 0 18px;}
.hero h1 .grad{background:linear-gradient(100deg,var(--cyan),var(--lime) 55%,var(--violet));-webkit-background-clip:text;background-clip:text;color:transparent;}
.hero-sub{color:var(--muted);font-size:1.05rem;max-width:520px;margin-bottom:28px;}
.hero-ctas{display:flex;gap:14px;flex-wrap:wrap;}
.btn-primary{display:inline-flex;align-items:center;gap:8px;padding:13px 26px;background:linear-gradient(135deg,var(--cyan),#1ea8c9);color:#04121a;border-radius:99px;font-weight:700;font-size:14px;box-shadow:var(--glow);transition:all .2s;}
.btn-primary:hover{transform:translateY(-2px);filter:brightness(1.12);}
.btn-ghost{display:inline-flex;align-items:center;gap:8px;padding:13px 26px;border:1px solid var(--border);color:var(--text);border-radius:99px;font-weight:600;font-size:14px;transition:all .2s;background:var(--panel);}
.btn-ghost:hover{border-color:var(--cyan);color:var(--cyan);}
.compass-wrap{display:flex;justify-content:center;align-items:center;}
.compass{width:min(320px,70vw);aspect-ratio:1;border-radius:50%;position:relative;background:conic-gradient(from 0deg,var(--cyan),var(--violet),var(--lime),var(--amber),var(--cyan));animation:spin 14s linear infinite;padding:2px;}
.compass-inner{width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 32% 28%,#101c30,#070b14 72%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:1px solid var(--border);}
.compass-inner .c-label{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:3px;color:var(--faint);text-transform:uppercase;}
.compass-inner .c-value{font-family:'Space Grotesk',sans-serif;font-size:2.6rem;font-weight:700;color:var(--text);line-height:1;}
.compass-inner .c-sub{font-size:12px;color:var(--muted);}
.compass-needle{position:absolute;top:8%;left:50%;width:3px;height:26%;background:linear-gradient(180deg,var(--cyan),transparent);transform:translateX(-50%);border-radius:2px;z-index:2;}
@keyframes spin{to{transform:rotate(360deg);}}
.stats-bar{border-top:1px solid var(--border);border-bottom:1px solid var(--border);background:var(--panel);}
.stats-inner{display:grid;grid-template-columns:repeat(4,1fr);max-width:1200px;margin:0 auto;}
.stat{padding:22px 24px;text-align:center;border-right:1px solid var(--border);}
.stat:last-child{border-right:none;}
.stat .s-num{font-family:'Space Grotesk',sans-serif;font-size:1.7rem;font-weight:700;color:var(--cyan);}
.stat .s-label{font-family:'JetBrains Mono',monospace;font-size:10.5px;letter-spacing:2px;text-transform:uppercase;color:var(--faint);margin-top:4px;}
.section{max-width:1200px;margin:0 auto;padding:56px 24px 0;}
.section-head{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:24px;flex-wrap:wrap;}
.section-head h2{font-family:'Space Grotesk',sans-serif;font-size:1.55rem;font-weight:700;letter-spacing:-0.4px;}
.section-head a{font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--cyan);}
.topic-bento{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:14px;}
.topic-card{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);padding:20px;transition:all .22s;position:relative;overflow:hidden;}
.topic-card:hover{transform:translateY(-3px);border-color:var(--tc-accent);box-shadow:0 10px 28px rgba(0,0,0,.4);}
.topic-card .t-icon{font-size:24px;margin-bottom:10px;}
.topic-card h3{font-family:'Space Grotesk',sans-serif;font-size:.98rem;font-weight:600;margin-bottom:6px;color:var(--text);}
.topic-card p{font-size:.78rem;color:var(--muted);line-height:1.5;margin-bottom:10px;}
.topic-card .t-count{font-family:'JetBrains Mono',monospace;font-size:10.5px;color:var(--tc-accent);letter-spacing:1px;}
.authors-strip{display:flex;gap:28px;flex-wrap:wrap;justify-content:center;}
.author-chip{display:flex;flex-direction:column;align-items:center;gap:8px;width:92px;}
.author-chip img{width:64px;height:64px;border-radius:50%;object-fit:cover;border:2px solid var(--border);transition:border-color .2s;}
.author-chip:hover img{border-color:var(--cyan);}
.author-chip span{font-size:11.5px;color:var(--muted);text-align:center;line-height:1.3;}
.author-chip .ini{width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,var(--cyan),var(--violet));display:flex;align-items:center;justify-content:center;color:#04121a;font-weight:700;font-size:22px;font-family:'Space Grotesk',sans-serif;}
@media(max-width:900px){.hero-grid{grid-template-columns:1fr;}.compass-wrap{order:-1;}.stats-inner{grid-template-columns:repeat(2,1fr);}.stat:nth-child(2){border-right:none;}.stat:nth-child(-n+2){border-bottom:1px solid var(--border);}}
`;

export async function GET() {
  const [stats, latest, authors] = await Promise.all([
    getSiteStats(),
    getLatestArticles(6),
    getAllAuthors(),
  ]);

  const renderedHeader = HEADER_TEMPLATE
    .replace("{{TITLE}}", `${SITE_NAME} — SEO & GEO Playbooks for the AI Search Era`)
    .replace("{{DESCRIPTION}}", escapeHtml(SITE_DESCRIPTION))
    .replace("{{CANONICAL}}", `${SITE_ORIGIN}/`)
    .replace("{{OG_META}}", [
      `<meta property="og:title" content="${SITE_NAME} — Navigate the AI Search Era">`,
      `<meta property="og:description" content="${escapeHtml(SITE_DESCRIPTION)}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:url" content="${SITE_ORIGIN}/">`,
      `<meta property="og:site_name" content="${SITE_NAME}">`,
    ].join("\n    "))
    .replace("</head>", `<style>${HOME_CSS}</style>\n</head>`);

  // Latest articles — real DB rows
  const latestCards = latest.map((a) => {
    const type = a.type ?? "guides";
    const topic = TOPICS[type];
    const accent = topic?.accent ?? "#38e1ff";
    const title = escapeHtml(a.title ?? a.short_title ?? "");
    const desc = escapeHtml((a.description ?? "").slice(0, 130));
    const href = `/${type}/${escapeHtml(a.short_title ?? "")}`;
    const img = a.img
      ? `<img src="${escapeHtml(a.img)}" alt="${title}" loading="lazy" width="400" height="180">`
      : "";
    return `<a href="${href}" class="a-card" style="--card-accent:${accent}">${img}<div class="a-card-body"><div class="chip">${topic?.icon ?? ""} ${escapeHtml(topic?.label ?? type)}</div><h3>${title}</h3><p>${desc}</p></div></a>`;
  }).join("");

  // Category bento — counts from DB
  const topicCards = Object.entries(TOPICS).map(([key, t]) => {
    const count = stats.byType[key] ?? 0;
    return `<a href="/${key}" class="topic-card" style="--tc-accent:${t.accent}">
      <div class="t-icon">${t.icon}</div>
      <h3>${escapeHtml(t.label)}</h3>
      <p>${escapeHtml(t.description.slice(0, 90))}${t.description.length > 90 ? "…" : ""}</p>
      <div class="t-count">${count} ${count === 1 ? "guide" : "guides"}</div>
    </a>`;
  }).join("");

  // Authors strip — real DB avatars
  const authorChips = authors
    .filter((a) => a.slug !== "team")
    .slice(0, 8)
    .map((a) => {
      const name = escapeHtml(a.name ?? "");
      const img = a.img
        ? `<img src="${escapeHtml(a.img)}" alt="${name}" loading="lazy" width="64" height="64">`
        : `<div class="ini">${(a.name ?? "?").charAt(0).toUpperCase()}</div>`;
      return `<a href="/author/${escapeHtml(a.slug ?? "")}" class="author-chip">${img}<span>${name}</span></a>`;
    }).join("");

  const updatedDate = latest[0]?.published_time
    ? new Date(latest[0].published_time).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  const html = renderedHeader + `
<section class="hero">
  <div class="hero-grid">
    <div>
      <div class="kicker">// SEO &amp; GEO INTELLIGENCE BASE</div>
      <h1>Navigate the<br><span class="grad">AI Search Era.</span></h1>
      <p class="hero-sub">Classic SEO is splitting in two: blue links and AI answers. GeoCompass maps both — practitioner playbooks for rankings, AI Overviews, and getting cited by generative engines.</p>
      <div class="hero-ctas">
        <a href="/ai-geo" class="btn-primary">Start with AI / GEO →</a>
        <a href="/how-to" class="btn-ghost">Browse How-To Guides</a>
      </div>
    </div>
    <div class="compass-wrap">
      <div class="compass">
        <div class="compass-needle"></div>
        <div class="compass-inner">
          <div class="c-label">Guides Published</div>
          <div class="c-value">${stats.total}</div>
          <div class="c-sub">updated ${updatedDate}</div>
        </div>
      </div>
    </div>
  </div>
</section>

<div class="stats-bar">
  <div class="stats-inner">
    <div class="stat"><div class="s-num">${stats.total}</div><div class="s-label">Guides</div></div>
    <div class="stat"><div class="s-num">${Object.keys(stats.byType).length || Object.keys(TOPICS).length}</div><div class="s-label">Topics</div></div>
    <div class="stat"><div class="s-num">${Math.max(authors.length - 1, 0)}</div><div class="s-label">Experts</div></div>
    <div class="stat"><div class="s-num">Daily</div><div class="s-label">Cadence</div></div>
  </div>
</div>

<section class="section">
  <div class="section-head">
    <h2>Latest Dispatches</h2>
    <a href="/ai-geo">ALL ARTICLES →</a>
  </div>
  <div class="articles-grid">${latestCards || `<p style="color:var(--muted)">First guides are being published — check back shortly.</p>`}</div>
</section>

<section class="section">
  <div class="section-head"><h2>Topics</h2></div>
  <div class="topic-bento">${topicCards}</div>
</section>

<section class="section">
  <div class="section-head"><h2>The Team</h2><a href="/author/team">MEET EVERYONE →</a></div>
  <div class="authors-strip">${authorChips}</div>
</section>

<section class="section" style="padding-bottom:8px;">
  <div class="tool-box">
    <span class="kicker">// RECOMMENDED TOOLKIT</span>
    <h4>Free AI-Search &amp; SEO Tools</h4>
    <p>Our companion toolkit for GEO audits, AI-visibility tracking and on-page checks. <a href="${TOOL_LINK_PLACEHOLDER}">Explore the toolkit →</a></p>
  </div>
</section>
` + FOOTER_TEMPLATE;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    },
  });
}
