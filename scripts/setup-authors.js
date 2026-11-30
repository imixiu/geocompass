// GeoCompass authors — insert into shared MySQL authors table
// Run: cd /root/vercel-projects/geocompass && node --env-file=.env.local scripts/setup-authors.js
const mysql = require('mysql2/promise');

const SITE = 'geocompass';
const AUTHORS = [
  ['GeoCompass Team', 'team', 'The editorial team behind GeoCompass — an independent knowledge base covering classic SEO and the fast-moving field of Generative Engine Optimization (GEO).'],
  ['Maya Lindqvist', 'maya-lindqvist', 'SEO lead with 12 years across agency and in-house teams. Specializes in technical SEO, site migrations and architecture for large content platforms.'],
  ['Derek Osei', 'derek-osei', 'AI search visibility researcher and former search infrastructure engineer. Tracks how ChatGPT, Perplexity, Gemini and Google AI Overviews select and cite sources.'],
  ['Sofia Reyes', 'sofia-reyes', 'Content strategist focused on E-E-A-T, topical authority and content that earns citations from both search engines and generative engines.'],
  ['Liam Doyle', 'liam-doyle', 'Digital PR and link building consultant. Builds authority through data studies, expert quotes and outreach that survives link-spam algorithms.'],
  ['Priya Nair', 'priya-nair', 'Local SEO specialist. Google Business Profile optimization, local pack rankings, citations and review strategy for multi-location businesses.'],
  ['Tom Becker', 'tom-becker', 'Performance engineer turned technical SEO. Core Web Vitals, crawl budget, JavaScript rendering and log-file analysis.'],
  ['Hannah Kim', 'hannah-kim', 'Search analytics expert. GA4, Search Console and AI-traffic measurement — turning raw search data into decisions.'],
  ['Marcus Webb', 'marcus-webb', 'SEO tooling reviewer with a decade of hands-on tests across Semrush, Ahrefs, Screaming Frog and the new wave of AI-visibility trackers.'],
];

(async () => {
  const u = new URL(process.env.MYSQL_URL);
  const conn = await mysql.createConnection({
    host: u.hostname, port: parseInt(u.port || '3306'),
    user: decodeURIComponent(u.username), password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ''), connectTimeout: 10000,
  });
  for (const [name, slug, description] of AUTHORS) {
    await conn.query(
      `INSERT INTO authors (site, name, slug, description, language) VALUES (?, ?, ?, ?, 'en')
       ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description)`,
      [SITE, name, slug, description]
    );
  }
  const [rows] = await conn.query('SELECT id, name, slug, img FROM authors WHERE site = ?', [SITE]);
  console.log(JSON.stringify(rows, null, 1));
  await conn.end();
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
