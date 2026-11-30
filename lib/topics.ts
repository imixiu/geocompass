// GeoCompass topic taxonomy — mapped from competitor keyword Intent Categories
export const TOPICS: Record<string, { label: string; description: string; icon: string; accent: string }> = {
  "ai-geo": {
    label: "AI / GEO",
    description: "Generative Engine Optimization, AI Overviews, answer engine visibility — how to get cited by ChatGPT, Perplexity, Gemini and Google AI mode.",
    icon: "🧭",
    accent: "#054bff",
  },
  "on-page": {
    label: "On-Page SEO",
    description: "Content structure, title tags, meta descriptions, headings, internal links and E-E-A-T signals that still move rankings.",
    icon: "📝",
    accent: "#0a7d33",
  },
  "technical": {
    label: "Technical SEO",
    description: "Crawl budget, Core Web Vitals, schema markup, JavaScript rendering, log analysis and site architecture.",
    icon: "⚙️",
    accent: "#b45309",
  },
  "link-building": {
    label: "Link Building",
    description: "Digital PR, outreach, broken-link building and authority acquisition that survives link-spam algorithms.",
    icon: "🔗",
    accent: "#5b4bc4",
  },
  "local-seo": {
    label: "Local SEO",
    description: "Google Business Profile, local packs, citations, reviews and geo-targeted landing pages.",
    icon: "📍",
    accent: "#c2255c",
  },
  "tools": {
    label: "SEO Tools",
    description: "Tool selection and comparisons — Semrush, Ahrefs, Screaming Frog, GSC and the new AI-visibility trackers.",
    icon: "🧰",
    accent: "#0b7285",
  },
  "how-to": {
    label: "How-To Guides",
    description: "Step-by-step playbooks: keyword research, site audits, content briefs, migrations and reporting.",
    icon: "🎯",
    accent: "#a67c00",
  },
  "google": {
    label: "Google Watch",
    description: "Algorithm updates, core updates, spam policies, Search Central changes and what they mean for your traffic.",
    icon: "🔭",
    accent: "#2b8a3e",
  },
  "marketing": {
    label: "Digital Marketing",
    description: "Content marketing, conversion optimization, brand search demand and how SEO fits the full-funnel picture.",
    icon: "📈",
    accent: "#d9480f",
  },
  "guides": {
    label: "SEO Guides",
    description: "Deep-dive reference guides on general SEO strategy, competitor analysis and search market intelligence.",
    icon: "📚",
    accent: "#1864ab",
  },
};

export const VALID_TYPES = new Set(Object.keys(TOPICS));

// 词表 Intent Category → 站点分类映射（pipeline 用）
export const CATEGORY_MAP: Record<string, string> = {
  "AI/GEO & Emerging Tech": "ai-geo",
  "Content & On-Page SEO": "on-page",
  "Technical SEO": "technical",
  "Link Building & Off-Page": "link-building",
  "Local SEO": "local-seo",
  "Tool Selection": "tools",
  "Competitor Comparison": "tools",
  "How-to & Learning": "how-to",
  "How-to & Execution": "how-to",
  "Concept & Learning": "how-to",
  "Google Platforms & Tools": "google",
  "Google Algorithm Updates": "google",
  "Digital Marketing": "marketing",
  "General SEO": "guides",
  "Product & Deep Content": "guides",
  "Other": "guides",
};
