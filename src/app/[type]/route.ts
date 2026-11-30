import { getArticlesByTypePaged } from "../../../lib/db";
import { TOPICS, VALID_TYPES } from "../../../lib/topics";
import { HEADER_TEMPLATE, FOOTER_TEMPLATE } from "../../../lib/templates";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 24;

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ type: string }> }
) {
  const { type: rawType } = await params;
  if (!VALID_TYPES.has(rawType)) {
    return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const url = new URL(_request.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  if (page > 1) {
    return new Response("", { status: 301, headers: { Location: `/${rawType}/page/${page}` } });
  }

  const { articles, total } = await getArticlesByTypePaged(rawType, 1, PAGE_SIZE);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const topicInfo = TOPICS[rawType];
  const title = topicInfo?.label ?? rawType;
  const description = topicInfo?.description ?? "";

  const renderedHeader = HEADER_TEMPLATE
    .replace("{{TITLE}}", escapeHtml(`${title} — GeoCompass`))
    .replace("{{DESCRIPTION}}", escapeHtml(description))
    .replace("{{CANONICAL}}", `https://geocompass.jinbaiwm.workers.dev/${rawType}`)
    .replace("{{OG_META}}", "");

  let cards = "";
  for (const a of articles) {
    const t = escapeHtml(a.title ?? a.short_title ?? "");
    const href = `/${rawType}/${escapeHtml(a.short_title ?? "")}`;
    const img = a.img ? `<img src="${escapeHtml(a.img)}" alt="${t}" loading="lazy" width="400" height="200">` : `<div style="height:200px;background:linear-gradient(135deg,#101b2e,#16233a);"></div>`;
    const desc = a.description ? escapeHtml(a.description).slice(0, 120) : "";
    cards += `<a href="${href}" class="a-card">${img}<div class="a-card-body"><h3>${t}</h3><p>${desc}</p></div></a>`;
  }

  let pagination = "";
  if (totalPages > 1) {
    const links: string[] = [];
    links.push(`<span>Page 1 of ${totalPages}</span>`);
    if (totalPages > 1) links.push(`<a href="/${rawType}/page/2">Next &raquo;</a>`);
    pagination = `<div class="pagination">${links.join("")}</div>`;
  }

  const html = renderedHeader + `<main class="article-wrap">
    <h1 style="font-family:'Space Grotesk',sans-serif;font-size:2rem;margin-bottom:8px;">${escapeHtml(topicInfo?.icon ?? "")} ${escapeHtml(title)}</h1>
    <p style="color:var(--muted);margin-bottom:32px;font-size:1.05rem;">${escapeHtml(description)}</p>
    <div class="articles-grid">${cards}</div>${pagination}</main>` + FOOTER_TEMPLATE;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
