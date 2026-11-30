/**
 * Generate author headshots for ParentCuration
 * Qwen → alicdn → DB update
 */
const https = require("https");
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

const SITE = "parentcuration";
const SITE_DIR = "/root/vercel-projects/parentcuration";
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

function generateImage(prompt) {
  return new Promise((resolve, reject) => {
    const key = getKey();
    const body = JSON.stringify({
      model: "qwen-image-plus",
      input: { messages: [{ role: "user", content: [{ text: prompt }] }] },
      parameters: { size: "1024*1024" },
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
  console.log("Querying authors without headshots...");
  const conn = await mysql.createConnection(getDbConfig());
  const [authors] = await conn.query(
    `SELECT id, name, slug FROM authors WHERE site = ? AND slug != 'team' AND img IS NULL ORDER BY id`,
    [SITE]
  );
  await conn.end();
  console.log(`Authors needing headshots: ${authors.length}`);
  if (authors.length === 0) { console.log("All done!"); return; }

  let completed = 0;
  let failed = 0;

  for (const author of authors) {
    console.log(`\nGenerating headshot for ${author.name}...`);
    const prompt = `Professional headshot portrait of ${author.name}, warm friendly smile, clean neutral background, soft studio lighting, high quality professional photography, no text`;
    
    const ossUrl = await generateImage(prompt);
    if (!ossUrl) {
      console.log(`  Failed to generate image`);
      failed++;
      continue;
    }

    const cdnUrl = await uploadToAlicdn(ossUrl);
    if (!cdnUrl) {
      console.log(`  Failed to upload to CDN`);
      failed++;
      continue;
    }

    const c = await mysql.createConnection(getDbConfig());
    await c.query(`UPDATE authors SET img = ? WHERE id = ?`, [cdnUrl, author.id]);
    await c.end();
    completed++;
    console.log(`  ✓ Uploaded: ${cdnUrl.substring(0, 60)}...`);
  }

  console.log(`\n=== HEADSHOTS COMPLETE: ${completed} uploaded, ${failed} failed ===`);
}

main().catch(e => { console.error(e); process.exit(1); });
