import { getArticleBySlug, getRelatedArticles, getAuthorBySlug } from "../../../../lib/db";
import { VALID_TYPES } from "../../../../lib/topics";
import { HEADER_TEMPLATE, FOOTER_TEMPLATE } from "../../../../lib/templates";

export const dynamic = "force-dynamic";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// 暗色主题：剥离正文内联 style（LLM 产文常带浅色假设的 style），保留 class/href
function stripInlineStyles(html: string): string {
  return html.replace(/\s+style="[^"]*"/gi, "").replace(/\s+style='[^']*'/gi, "");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ type: string; slug: string }> }
) {
  const { type, slug } = await params;
  if (!VALID_TYPES.has(type)) return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const article = await getArticleBySlug(type, slug);
  if (!article) return new Response("Article not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const related = await getRelatedArticles(article.id, article.type ?? type);

  const title = article.title ?? "";
  const description = article.description ?? "";
  const articleUrl = `https://geocompass.jinbaiwm.workers.dev/${type}/${slug}`;
  const imageUrl = article.img ?? "";

  const ogTags = [
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:url" content="${articleUrl}">`,
    `<meta property="og:site_name" content="GeoCompass">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
  ];
  if (imageUrl) {
    ogTags.push(`<meta property="og:image" content="${escapeHtml(imageUrl)}">`);
    ogTags.push(`<meta name="twitter:image" content="${escapeHtml(imageUrl)}">`);
  }

  const renderedHeader = HEADER_TEMPLATE
    .replace("{{TITLE}}", escapeHtml(title))
    .replace("{{DESCRIPTION}}", escapeHtml(description))
    .replace("{{CANONICAL}}", articleUrl)
    .replace("{{OG_META}}", ogTags.join("\n    "))
    .replace("</head>", `<link rel="stylesheet" href="/article.css">\n</head>`);

  const authorName = article.author ?? "";
  const authorSlug = authorName.toLowerCase().replace(/\s+/g, "-");
  const pubTime = article.published_time ?? article.modified_time;
  const pubDate = pubTime ? new Date(pubTime).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "";

  // Author bio
  let authorBioHtml = "";
  if (authorName) {
    const author = await getAuthorBySlug(authorSlug);
    const authorImg = author?.img ? `<img src="${escapeHtml(author.img)}" alt="${escapeHtml(authorName)}" width="64" height="64">` : `<div style="width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,var(--cyan),var(--violet));display:flex;align-items:center;justify-content:center;color:#fff;font-size:24px;font-weight:700;">${authorName.charAt(0).toUpperCase()}</div>`;
    const authorDesc = author?.description ? escapeHtml(author.description) : `Writer at GeoCompass`;
    authorBioHtml = `<div class="author-bio">${authorImg}<div class="bio-text"><h4><a href="/author/${escapeHtml(authorSlug)}">${escapeHtml(authorName)}</a></h4><p>${authorDesc}</p></div></div>`;
  }

  const metaParts: string[] = [];
  if (authorName) metaParts.push(`By <a href="/author/${authorSlug}" class="meta-author">${escapeHtml(authorName)}</a>`);
  if (pubDate) metaParts.push(pubDate);
  const metaHtml = metaParts.length ? `<div class="article-meta">${metaParts.join(" &middot; ")}</div>` : "";

  const breadcrumb = `<div class="breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/${type}">${type.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</a> &rsaquo; ${escapeHtml(title).slice(0, 50)}</div>`;

  // Related articles
  let relatedHtml = "";
  if (related.length > 0) {
    const relCards = related.slice(0, 4).map(r => {
      const rt = escapeHtml(r.title ?? r.short_title ?? "");
      const rimg = r.img ? `<img src="${escapeHtml(r.img)}" alt="${rt}" loading="lazy" width="300" height="160">` : `<div style="height:160px;background:linear-gradient(135deg,#101b2e,#16233a);"></div>`;
      return `<a href="/${type}/${escapeHtml(r.short_title ?? "")}" class="a-card">${rimg}<div class="a-card-body"><h3>${rt}</h3></div></a>`;
    }).join("");
    relatedHtml = `<div class="related-section"><h3>Related Articles</h3><div class="related-grid">${relCards}</div></div>`;
  }

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: description,
    author: { "@type": "Person", name: authorName },
    publisher: { "@type": "Organization", name: "GeoCompass", url: "https://geocompass.jinbaiwm.workers.dev" },
    datePublished: pubTime ?? "",
    image: imageUrl,
  });

  const html = renderedHeader + `<main class="article-wrap" style="max-width:820px;">
    ${breadcrumb}
    <h1 style="font-family:'Space Grotesk',sans-serif;font-size:2.2rem;line-height:1.3;margin-bottom:16px;word-break:break-all;">${escapeHtml(title)}</h1>
    ${metaHtml}
    ${article.img ? `<img src="${escapeHtml(article.img)}" alt="${escapeHtml(title)}" style="width:100%;border-radius:var(--radius);margin-bottom:32px;" width="820" height="460">` : ""}
    <div class="article-content">${stripInlineStyles(article.body ?? "")}</div>
    <div class="tool-box">
      <span class="kicker">// RECOMMENDED TOOLKIT</span>
      <h4>Free AI-Search &amp; SEO Tools</h4>
      <p>Run a GEO audit, track AI-visibility and check on-page signals with our companion toolkit. <a href="https://ai-tool-placeholder.example.com">Explore the toolkit →</a></p>
    </div>
    ${authorBioHtml}
    ${relatedHtml}
  </main>
  <script type="application/ld+json">${jsonLd}</script>` + FOOTER_TEMPLATE;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
