import { getArticlesByTypePaged } from "../../../../../lib/db";
import { TOPICS, VALID_TYPES } from "../../../../../lib/topics";
import { HEADER_TEMPLATE, FOOTER_TEMPLATE } from "../../../../../lib/templates";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 24;

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ type: string; pageNum: string }> }
) {
  const { type: rawType, pageNum } = await params;
  if (!VALID_TYPES.has(rawType)) {
    return new Response("Not Found", { status: 404 });
  }
  const page = Math.max(1, parseInt(pageNum, 10));
  if (page <= 1) {
    return new Response("", { status: 301, headers: { Location: `/${rawType}` } });
  }

  const { articles, total } = await getArticlesByTypePaged(rawType, page, PAGE_SIZE);
  const totalPages = Math.ceil(total / PAGE_SIZE);
  if (page > totalPages) {
    return new Response("Not Found", { status: 404 });
  }

  const topicInfo = TOPICS[rawType];
  const title = topicInfo?.label ?? rawType;
  const description = topicInfo?.description ?? "";

  const renderedHeader = HEADER_TEMPLATE
    .replace("{{TITLE}}", escapeHtml(`${title} — Page ${page} — GeoCompass`))
    .replace("{{DESCRIPTION}}", escapeHtml(description))
    .replace("{{CANONICAL}}", `https://geocompass.jinbaiwm.workers.dev/${rawType}/page/${page}`)
    .replace("{{OG_META}}", "");

  let cards = "";
  for (const a of articles) {
    const t = escapeHtml(a.title ?? a.short_title ?? "");
    const href = `/${rawType}/${escapeHtml(a.short_title ?? "")}`;
    const img = a.img ? `<img src="${escapeHtml(a.img)}" alt="${t}" loading="lazy" width="400" height="200">` : `<div style="height:200px;background:linear-gradient(135deg,#101b2e,#16233a);"></div>`;
    const desc = a.description ? escapeHtml(a.description).slice(0, 120) : "";
    cards += `<a href="${href}" class="a-card">${img}<div class="a-card-body"><h3>${t}</h3><p>${desc}</p></div></a>`;
  }

  const links: string[] = [];
  if (page > 1) links.push(`<a href="/${rawType}/page/${page - 1}">&laquo; Prev</a>`);
  links.push(`<span>Page ${page} of ${totalPages}</span>`);
  if (page < totalPages) links.push(`<a href="/${rawType}/page/${page + 1}">Next &raquo;</a>`);
  const pagination = `<div class="pagination">${links.join("")}</div>`;

  const renderedHeaderNoindex = renderedHeader.replace("</head>", '<meta name="robots" content="noindex, follow">\n</head>');
  const html = renderedHeaderNoindex + `<main class="article-wrap">
    <h1 style="font-family:'Space Grotesk',sans-serif;font-size:2rem;margin-bottom:8px;">${escapeHtml(topicInfo?.icon ?? "")} ${escapeHtml(title)} <span style="font-size:0.8rem;color:var(--muted);font-weight:400;">— Page ${page}</span></h1>
    <p style="color:var(--muted);margin-bottom:32px;">${escapeHtml(description)}</p>
    <div class="articles-grid">${cards}</div>${pagination}</main>` + FOOTER_TEMPLATE;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
