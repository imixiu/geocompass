/**
 * Generate articles for ParentCuration via Qwen API
 * Reads article_ideas.json, generates full HTML for each, inserts to DB
 * Concurrency: 8, timeout: 180s per article
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const SITE_DIR = '/root/vercel-projects/parentcuration';
const IDEAS_FILE = path.join(SITE_DIR, 'article_ideas.json');
const SITE = 'parentcuration';

// Load API keys
const DASHSCOPE_KEYS = [];
try {
  const auth = JSON.parse(fs.readFileSync('/root/.hermes/auth.json', 'utf8'));
  const pool = auth.credential_pool?.alibaba || {};
  for (let i = 1; i <= 4; i++) {
    if (pool[String(i)]?.access_token) DASHSCOPE_KEYS.push(pool[String(i)].access_token);
  }
} catch (e) { console.error('Key load error:', e.message); }

let keyIndex = 0;
function getKey() { return DASHSCOPE_KEYS[keyIndex++ % DASHSCOPE_KEYS.length]; }

// Load MYSQL_URL
let MYSQL_URL;
try {
  const hex = require('child_process').execSync('xxd -p .env.local', { cwd: SITE_DIR, encoding: 'utf8' }).replace(/\n/g, '');
  // fallback: read directly
  const raw = fs.readFileSync(path.join(SITE_DIR, '.env.local'), 'utf8');
  for (const line of raw.split('\n')) {
    if (line.startsWith('MYSQL_URL=')) {
      MYSQL_URL = line.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '');
      break;
    }
  }
} catch {}
if (!MYSQL_URL) {
  // Try xxd approach
  try {
    const hexData = require('child_process').execSync('xxd -p .env.local', { cwd: SITE_DIR, encoding: 'utf8' }).replace(/\n/g, '');
    const raw = Buffer.from(hexData, 'hex').toString('utf8');
    for (const line of raw.split('\n')) {
      if (line.startsWith('MYSQL_URL=')) {
        MYSQL_URL = line.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '');
        break;
      }
    }
  } catch {}
}

function getDbConfig() {
  const u = new URL(MYSQL_URL);
  return {
    host: u.hostname,
    port: parseInt(u.port || '3306'),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ''),
    connectTimeout: 10000,
  };
}

// Random style per article
const TONES = ['conversational and warm', 'authoritative yet accessible', 'playful and encouraging', 'empathetic and supportive', 'practical and straightforward'];
const OPENINGS = [
  'Start with a vivid parenting scenario that readers immediately relate to',
  'Open with a surprising fact or counterintuitive insight about the topic',
  'Begin with a personal anecdote from a parent who faced this challenge',
  'Start with a question that challenges a common parenting assumption',
  'Open with a brief, impactful statement that hooks the reader',
];
const STRUCTURES = ['Problem-solution with practical steps', 'Expert roundup with actionable takeaways', 'Step-by-step guide with tips', 'Myth-busting format with evidence', 'Comparison and recommendation format'];

function buildArticlePrompt(idea) {
  const tone = TONES[Math.floor(Math.random() * TONES.length)];
  const opening = OPENINGS[Math.floor(Math.random() * OPENINGS.length)];
  const structure = STRUCTURES[Math.floor(Math.random() * STRUCTURES.length)];
  const maxTokens = 2500 + Math.floor(Math.random() * 3500);

  return {
    prompt: `You are an expert parenting writer for ParentCuration.com. Write a complete, engaging article.

Title: ${idea.title}
Writing guidance: ${idea.prompt}
Category: ${idea.type}

Style requirements:
- Tone: ${tone}
- Opening: ${opening}
- Structure: ${structure}
- Length: 1500-2500 words of substantive content
- Use H2 and H3 subheadings for readability
- Include practical, actionable advice parents can implement today
- Write as if you're a fellow parent sharing hard-won wisdom
- Include real scenarios and examples (but do NOT fabricate statistics or cite fake studies)
- Use short paragraphs (2-4 sentences max)
- Add a brief conclusion with key takeaways

Output ONLY the article HTML body. Do NOT include <!DOCTYPE>, <html>, <head>, or <body> tags.
Use semantic HTML: <h2>, <h3>, <p>, <ul>, <ol>, <li>, <blockquote>, <strong>, <em>, <table> where appropriate.
Do NOT use <div> wrappers. Just clean article body HTML.
Do NOT include any preamble, explanation, or markdown code fences. Just the HTML.`,
    maxTokens,
  };
}

async function generateArticle(idea) {
  const key = getKey();
  const { prompt, maxTokens } = buildArticlePrompt(idea);

  const body = JSON.stringify({
    model: 'qwen3.8-flash',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: maxTokens,
    temperature: 0.8 + Math.random() * 0.2,
  });

  return new Promise((resolve, reject) => {
    const https = require('https');
    const req = https.request({
      hostname: 'dashscope.aliyuncs.com',
      path: '/compatible-mode/v1/chat/completions',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const content = json.choices?.[0]?.message?.content || '';
          // Strip markdown fences if present
          const html = content.replace(/^```html?\n?/i, '').replace(/\n?```\s*$/i, '').trim();
          resolve(html);
        } catch (e) {
          reject(new Error(`Parse error: ${e.message}`));
        }
      });
    });
    req.setTimeout(180000, () => { req.destroy(); reject(new Error('timeout')); });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function generateSeoTitle(title) {
  // Trim to 45-60 chars
  if (title.length <= 60) return title;
  const cut = title.substring(0, 58);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 30 ? cut.substring(0, lastSpace) : cut) + '...';
}

function generateDescription(title) {
  const base = `Discover practical, parent-tested advice on ${title.toLowerCase()}. Expert tips and real-world strategies from ParentCuration.`;
  return base.length > 160 ? base.substring(0, 157) + '...' : base;
}

async function main() {
  console.log('Loading ideas...');
  const ideas = JSON.parse(fs.readFileSync(IDEAS_FILE, 'utf8'));
  console.log(`Total ideas: ${ideas.length}`);

  // Get already-done slugs from DB
  const conn = await mysql.createConnection(getDbConfig());
  const [doneRows] = await conn.query(
    `SELECT short_title FROM articles WHERE site = ? AND is_online = 'Y'`,
    [SITE]
  );
  await conn.end();
  const done = new Set(doneRows.map(r => r.short_title));
  console.log(`Already in DB: ${done.size}`);

  // Filter pending
  const pending = ideas.filter(i => !done.has(i.slug));
  console.log(`Pending: ${pending.length}`);
  if (pending.length === 0) { console.log('All done!'); return; }

  const CONCURRENCY = 8;
  let completed = 0;
  let failed = 0;
  const authors = ['Sarah Mitchell', 'James Chen', 'Maria Rodriguez', 'David Okonkwo', 'Emily Watson', 'Rachel Kim', 'Michael Brooks', 'Lisa Patel'];

  for (let i = 0; i < pending.length; i += CONCURRENCY) {
    const batch = pending.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(batch.map(async (idea, idx) => {
      try {
        const html = await generateArticle(idea);
        if (!html || html.length < 500) throw new Error('Too short: ' + html.length);

        const c = await mysql.createConnection(getDbConfig());
        const author = authors[(i + idx) % authors.length];
        const title = generateSeoTitle(idea.title);
        const description = generateDescription(idea.title);
        await c.query(
          `INSERT INTO articles (site, short_title, title, body, description, type, language, author, is_online, published_time, modified_time)
           VALUES (?, ?, ?, ?, ?, ?, 'en', ?, 'Y', DATE_SUB(NOW(), INTERVAL FLOOR(RAND()*365) DAY), NOW())
           ON DUPLICATE KEY UPDATE title=VALUES(title), body=VALUES(body), description=VALUES(description), modified_time=NOW()`,
          [SITE, idea.slug, title, html, description, idea.type, author]
        );
        await c.end();
        return true;
      } catch (e) {
        console.error(`  FAIL [${idea.slug}]: ${e.message}`);
        return false;
      }
    }));

    for (const r of results) {
      if (r.status === 'fulfilled' && r.value) completed++;
      else failed++;
    }

    if ((i + CONCURRENCY) % 80 === 0 || i + CONCURRENCY >= pending.length) {
      console.log(`Progress: ${completed}/${pending.length} done, ${failed} failed`);
    }
  }

  console.log(`\n=== COMPLETE: ${completed} articles generated, ${failed} failed ===`);
}

main().catch(e => { console.error(e); process.exit(1); });
