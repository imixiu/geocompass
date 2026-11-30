import { getAuthorBySlug, getAllAuthors, getAllArticles } from "../../../../lib/db";
import { HEADER_TEMPLATE, FOOTER_TEMPLATE } from "../../../../lib/templates";

export const dynamic = "force-dynamic";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  if (slug === "team") {
    const authors = await getAllAuthors();
    const renderedHeader = HEADER_TEMPLATE
      .replace("{{TITLE}}", "Our Team — GeoCompass")
      .replace("{{DESCRIPTION}}", "Meet the parenting experts, pediatric consultants, and parent-writers behind GeoCompass.")
      .replace("{{CANONICAL}}", "https://geocompass.jinbaiwm.workers.dev/author/team")
      .replace("{{OG_META}}", "").replace('</head>', '<meta name="robots" content="noindex, follow">\n</head>');

    const members = authors.filter(a => a.slug !== "team");
    const cards = members.map(a => {
      const name = escapeHtml(a.name ?? "");
      const img = a.img ? `<img src="${escapeHtml(a.img)}" alt="${name}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;margin-bottom:12px;border:3px solid var(--border);">` : `<div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,var(--cyan),var(--violet));display:flex;align-items:center;justify-content:center;color:#fff;font-size:28px;font-weight:700;margin-bottom:12px;">${(a.name ?? "?").charAt(0).toUpperCase()}</div>`;
      const desc = a.description ? escapeHtml(a.description).slice(0, 120) + "..." : "";
      return `<a href="/author/${escapeHtml(a.slug ?? "")}" style="text-decoration:none;color:inherit;display:flex;flex-direction:column;align-items:center;text-align:center;border:1px solid var(--border);border-radius:var(--radius);padding:24px;transition:box-shadow 0.2s;background:var(--panel);">${img}<h3 style="margin:0 0 8px;font-size:1.1rem;font-family:'Space Grotesk',sans-serif;">${name}</h3><p style="margin:0;color:var(--muted);font-size:0.9rem;">${desc}</p></a>`;
    }).join("");

    const html = renderedHeader + `<main class="article-wrap" style="max-width:1200px;"><h1 style="font-family:'Space Grotesk',sans-serif;font-size:2rem;margin-bottom:8px;">Our Team</h1><p style="color:var(--muted);margin-bottom:32px;">The parents, experts, and writers behind GeoCompass's trusted content.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:24px;margin-top:32px;">${cards}</div></main>` + FOOTER_TEMPLATE;
    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }

  const author = await getAuthorBySlug(slug);
  if (!author) return new Response("Author not found", { status: 404 });

  const allArticles = await getAllArticles();
  const articles = allArticles.filter(a => a.author?.toLowerCase().replace(/\s+/g, "-") === slug);

  const name = author.name ?? "";
  const renderedHeader = HEADER_TEMPLATE
    .replace("{{TITLE}}", escapeHtml(`${name} — GeoCompass`))
    .replace("{{DESCRIPTION}}", escapeHtml(author.description ?? `Articles by ${name}`))
    .replace("{{CANONICAL}}", `https://geocompass.jinbaiwm.workers.dev/author/${slug}`)
    .replace("{{OG_META}}", "").replace('</head>', '<meta name="robots" content="noindex, follow">\n</head>');

  let cards = "";
  for (const a of articles.slice(0, 24)) {
    const t = escapeHtml(a.title ?? a.short_title ?? "");
    const href = `/${a.type}/${escapeHtml(a.short_title ?? "")}`;
    const img = a.img ? `<img src="${escapeHtml(a.img)}" alt="${t}" loading="lazy" width="400" height="200">` : `<div style="height:200px;background:linear-gradient(135deg,#101b2e,#16233a);"></div>`;
    cards += `<a href="${href}" class="a-card">${img}<div class="a-card-body"><h3>${t}</h3></div></a>`;
  }

  const authorImg = author.img ? `<img src="${escapeHtml(author.img)}" alt="${escapeHtml(name)}" style="width:100px;height:100px;border-radius:50%;object-fit:cover;border:4px solid var(--border);">` : "";
  const bio = author.description ? escapeHtml(author.description) : "";

  const html = renderedHeader + `<main class="article-wrap" style="max-width:1200px;">
    <div style="display:flex;align-items:center;gap:24px;margin-bottom:40px;">
      ${authorImg}
      <div><h1 style="font-family:'Space Grotesk',sans-serif;font-size:1.8rem;margin-bottom:4px;">${escapeHtml(name)}</h1><p style="color:var(--muted);max-width:500px;">${bio}</p></div>
    </div>
    <h2 style="font-family:'Space Grotesk',sans-serif;font-size:1.4rem;margin-bottom:20px;">Articles by ${escapeHtml(name)}</h2>
    <div class="articles-grid">${cards}</div>
  </main>` + FOOTER_TEMPLATE;

  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
