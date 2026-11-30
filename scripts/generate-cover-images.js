/**
 * Generate cover images for ParentCuration
 * Qwen → OSS URL → alicdn GET upload → DB update
 */
const https = require("https");
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

const SITE = "parentcuration";
const SITE_DIR = "/root/vercel-projects/parentcuration";
const CONCURRENCY = 4;
const STAGGER_MS = 3000;
const BATCH_PAUSE_MS = 5000;
const CDN_TOKEN = "alibaba-icbu-seo-image-to-alicdn-verify";

// Load API keys
const auth = JSON.parse(fs.readFileSync("/root/.hermes/auth.json", "utf8"));
const pool = auth.credential_pool?.alibaba || {};
const KEYS = [];
for (let i = 1; i <= 4; i++) {
  if (pool[String(i)]?.access_token) KEYS.push(pool[String(i)].access_token);
}
let keyIndex = 0;
function getKey() { return KEYS[keyIndex++ % KEYS.length]; }

// Load MYSQL_URL
let MYSQL_URL;
const raw = fs.readFileSync(path.join(SITE_DIR, ".env.local"), "utf8");
for (const line of raw.split("\n")) {
  if (line.startsWith("MYSQL_URL=")) {
    MYSQL_URL = line.split("=").slice(1).join("=").trim().replace(/^["']|["']$/g, "");
    break;
  }
}

function getDbConfig() {
  const u = new URL(MYSQL_URL);
  return {
    host: u.hostname, port: parseInt(u.port || "3306"),
    user: decodeURIComponent(u.username), password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ""), connectTimeout: 10000,
  };
}

// Title-derived image prompts per category
const CATEGORY_THEMES = {
  "baby-care": "gentle baby care scene, soft pastel nursery, warm lighting, tender moment",
  "toddler-life": "playful toddler activity, bright cheerful colors, outdoor play, fun learning",
  "kids-learning": "children learning and exploring, books and creative play, classroom setting",
  "toy-guides": "colorful children's toys arranged creatively, clean bright background, product photography",
  "family-wellness": "happy family wellness moment, healthy lifestyle, nature setting, warm tones",
  "parenting-hacks": "organized family home, practical solutions, clean modern aesthetic, bright",
  "kids-safety": "child safety scene, protective caring atmosphere, reassuring warm tones",
  "pregnancy-journey": "maternity and nursery preparation, soft dreamy lighting, gentle pastel colors",
};

function buildPrompt(title, type) {
  const theme = CATEGORY_THEMES[type] || "warm family lifestyle, professional photography";
  // Extract keywords from title
  const keywords = title.toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter(w => w.length > 3 && !["this","that","with","from","your","their","what","when","about","have","will","been","just","like","than","them","then","these","those","some","could","would","should"].includes(w))
    .slice(0, 4)
    .join(", ");
  return `${keywords}, ${theme}, photorealistic, high quality editorial photography, no text, no words, no letters, 16:9 aspect ratio`;
}

function generateImage(prompt) {
  return new Promise((resolve, reject) => {
    const key = getKey();
    const body = JSON.stringify({
      model: "qwen-image-plus",
      input: { messages: [{ role: "user", content: [{ text: prompt }] }] },
      parameters: { size: "1024*576" },
    });
    const req = https.request("https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation", {
      method: "POST",
      headers: { "Authorization": "Bearer " + key, "Content-Type": "application/json" },
    }, (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        try {
          const json = JSON.parse(data);
          const imgUrl = json.output?.choices?.[0]?.message?.content?.[0]?.image;
          if (!imgUrl) { resolve(null); return; }
          resolve(imgUrl);
        } catch (e) { resolve(null); }
      });
    });
    req.setTimeout(120000, () => { req.destroy(); resolve(null); });
    req.on("error", () => resolve(null));
    req.write(body);
    req.end();
  });
}

function uploadToAlicdn(ossUrl) {
  return new Promise((resolve, reject) => {
    const url = `https://ranking.alibaba.com/verticalSite/image2cdn.json?url=${encodeURIComponent(ossUrl)}&token=${CDN_TOKEN}`;
    https.get(url, (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        try {
          const json = JSON.parse(data);
          if (json.code === 200 && json.cdn_url) {
            resolve(json.cdn_url);
          } else {
            resolve(null);
          }
        } catch (e) { resolve(null); }
      });
    }).on("error", () => resolve(null));
  });
}

async function main() {
  console.log("Querying articles without images...");
  const conn = await mysql.createConnection(getDbConfig());
  const [articles] = await conn.query(
    `SELECT id, short_title, title, type FROM articles WHERE site = ? AND is_online = 'Y' AND img IS NULL ORDER BY id`,
    [SITE]
  );
  await conn.end();
  console.log(`Articles needing images: ${articles.length}`);
  if (articles.length === 0) { console.log("All done!"); return; }

  let completed = 0;
  let failed = 0;

  for (let i = 0; i < articles.length; i += CONCURRENCY) {
    const batch = articles.slice(i, i + CONCURRENCY);

    const promises = batch.map((article, idx) => {
      return new Promise(async (resolve) => {
        await new Promise(r => setTimeout(r, idx * STAGGER_MS));
        try {
          const prompt = buildPrompt(article.title, article.type);
          const ossUrl = await generateImage(prompt);
          if (!ossUrl) { failed++; resolve(false); return; }

          const cdnUrl = await uploadToAlicdn(ossUrl);
          if (!cdnUrl) { failed++; resolve(false); return; }

          const c = await mysql.createConnection(getDbConfig());
          await c.query(`UPDATE articles SET img = ? WHERE id = ?`, [cdnUrl, article.id]);
          await c.end();
          completed++;
          resolve(true);
        } catch (e) {
          failed++;
          resolve(false);
        }
      });
    });

    await Promise.all(promises);

    if ((i + CONCURRENCY) % 40 === 0 || i + CONCURRENCY >= articles.length) {
      console.log(`Images: ${completed}/${articles.length} done, ${failed} failed`);
    }

    if (i + CONCURRENCY < articles.length) {
      await new Promise(r => setTimeout(r, BATCH_PAUSE_MS));
    }
  }

  console.log(`\n=== IMAGES COMPLETE: ${completed} uploaded, ${failed} failed ===`);
}

main().catch(e => { console.error(e); process.exit(1); });
