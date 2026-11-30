// GeoCompass central config
// SITE_DOMAIN 换成真实域名后重新 build+deploy 即可，全站 canonical/og/sitemap 自动跟随
export const SITE_NAME = "GeoCompass";
export const SITE_DOMAIN =
  process.env.SITE_DOMAIN || "geocompass.jinbaiwm.workers.dev";
export const SITE_ORIGIN = `https://${SITE_DOMAIN}`;
export const SITE_TAGLINE = "Navigate the AI Search Era";
export const SITE_DESCRIPTION =
  "Practitioner-grade SEO & GEO (Generative Engine Optimization) guides — AI search visibility, answer engine optimization, technical SEO, and link building playbooks.";

// 工具站外链占位符 — 工具站上线后批量 UPDATE body 替换此域名
export const TOOL_LINK_PLACEHOLDER = "https://ai-tool-placeholder.example.com";
