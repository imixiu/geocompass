/**
 * Generate article outlines for ParentCuration
 * 8 categories × ~63 articles each = ~500 total
 * Uses Qwen API with parallel batches of 25
 */
const fs = require('fs');
const path = require('path');

const SITE_DIR = '/root/vercel-projects/parentcuration';
const OUTPUT = path.join(SITE_DIR, 'article_ideas.json');

const CATEGORIES = [
  { type: 'baby-care', label: 'Baby Care', desc: 'Feeding, sleeping, milestones, diapering, bathing, colic, reflux, teething, and first-year essentials for new parents.' },
  { type: 'toddler-life', label: 'Toddler Life', desc: 'Tantrums, potty training, picky eating, discipline, social skills, daycare transitions, sibling dynamics, and daily routines for 1-4 year olds.' },
  { type: 'kids-learning', label: 'Kids Learning', desc: 'STEM activities, reading programs, homework help, creative play, screen time management, educational apps, homeschooling tips, and school readiness.' },
  { type: 'toy-guides', label: 'Toy Guides', desc: 'Age-appropriate toy reviews, buying guides, safety picks, educational toy recommendations, outdoor play equipment, and gift guides by age.' },
  { type: 'family-wellness', label: 'Family Wellness', desc: 'Family nutrition, fitness routines, mental health, self-care for parents, work-life balance, family therapy, mindfulness, and healthy habits.' },
  { type: 'parenting-hacks', label: 'Parenting Hacks', desc: 'Time-saving tricks, meal prep, organization, travel with kids, budget parenting, DIY solutions, laundry hacks, and household management.' },
  { type: 'kids-safety', label: 'Kids Safety', desc: 'Childproofing, car seats, water safety, online safety, first aid, playground safety, stranger danger, bully prevention, and emergency preparedness.' },
  { type: 'pregnancy-journey', label: 'Pregnancy Journey', desc: 'Trimester guides, prenatal nutrition, birth plans, labor and delivery, postpartum recovery, breastfeeding, nursery setup, and baby gear prep.' },
];

const DASHSCOPE_KEYS = [];
try {
  const auth = JSON.parse(fs.readFileSync('/root/.hermes/auth.json', 'utf8'));
  const pool = auth.credential_pool?.alibaba || {};
  for (let i = 1; i <= 4; i++) {
    if (pool[String(i)]?.access_token) DASHSCOPE_KEYS.push(pool[String(i)].access_token);
  }
} catch (e) {
  console.error('Failed to load keys:', e.message);
}

let keyIndex = 0;
function getKey() {
  const k = DASHSCOPE_KEYS[keyIndex % DASHSCOPE_KEYS.length];
  keyIndex++;
  return k;
}

async function generateBatch(category, batchNum, batchSize = 25) {
  const key = getKey();
  const prompt = `You are a parenting content strategist. Generate exactly ${batchSize} unique, compelling article ideas for a parenting website category called "${category.label}".

Category description: ${category.desc}

Requirements:
- Each idea must have a specific, actionable title (45-65 chars for SEO)
- Include a URL-friendly slug (lowercase, hyphens, no special chars)
- Include a 1-sentence writing prompt that guides the LLM
- Vary the angle: how-to guides, listicles, expert interviews, myth-busting, comparison pieces, personal stories
- Target parents at different stages within this category
- Avoid generic titles like "Tips for X" — be specific and intriguing
- NO fabricated statistics or fake expert quotes

Return ONLY a JSON array with this exact structure:
[{"title": "...", "slug": "...", "prompt": "...", "type": "${category.type}"}]

Return ONLY the JSON array, no markdown, no explanation.`;

  const body = JSON.stringify({
    model: 'qwen3.8-flash',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 8000,
    temperature: 0.85,
  });

  return new Promise((resolve, reject) => {
    const https = require('https');
    const req = https.request({
      hostname: 'dashscope.aliyuncs.com',
      path: '/compatible-mode/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
      },
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const content = json.choices?.[0]?.message?.content || '';
          // Extract JSON array
          const match = content.match(/\[[\s\S]*\]/);
          if (!match) {
            console.error(`  [${category.type}] batch ${batchNum}: no JSON array found`);
            resolve([]);
            return;
          }
          const ideas = JSON.parse(match[0]);
          console.log(`  [${category.type}] batch ${batchNum}: ${ideas.length} ideas`);
          resolve(ideas.map(i => ({ ...i, type: category.type })));
        } catch (e) {
          console.error(`  [${category.type}] batch ${batchNum} parse error: ${e.message}`);
          resolve([]);
        }
      });
    });
    req.setTimeout(180000, () => { req.destroy(); reject(new Error('timeout')); });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  console.log(`Generating outlines for ${CATEGORIES.length} categories, ~63 per category`);
  console.log(`API keys available: ${DASHSCOPE_KEYS.length}`);

  // Load existing ideas if any
  let existing = [];
  try { existing = JSON.parse(fs.readFileSync(OUTPUT, 'utf8')); } catch {}
  // Count per category to decide what's done
  const existingCounts = {};
  existing.forEach(e => { existingCounts[e.type] = (existingCounts[e.type] || 0) + 1; });
  console.log(`Existing outlines: ${existing.length}`, existingCounts);


  // For each category, generate 3 batches of 25 = 75 ideas (will trim to 63)
  const batchesPerCategory = 3;
  const batchSize = 25;

  let allIdeas = [...existing];

  for (let c = 0; c < CATEGORIES.length; c++) {
    const cat = CATEGORIES[c];
    if ((existingCounts[cat.type] || 0) >= 60) {
      console.log(`\n[${c+1}/${CATEGORIES.length}] ${cat.label} — already has ${existingCounts[cat.type]} ideas, skipping`);
      continue;
    }
    console.log(`\n[${c+1}/${CATEGORIES.length}] ${cat.label}`);

    // Parallel groups of 2 (to avoid rate limiting)
    for (let g = 0; g < batchesPerCategory; g += 2) {
      const batchNums = [g, g + 1].filter(n => n < batchesPerCategory);
      const promises = batchNums.map(n => generateBatch(cat, n + 1, batchSize));
      const results = await Promise.all(promises);
      for (const batch of results) {
        allIdeas.push(...batch);
      }
      // Incremental save after each group
      fs.writeFileSync(OUTPUT, JSON.stringify(allIdeas, null, 2));
      // Small delay between groups
      if (g + 2 < batchesPerCategory) await new Promise(r => setTimeout(r, 1000));
    }
  }

  // Trim each category to ~63
  const trimmed = [];
  for (const cat of CATEGORIES) {
    const catIdeas = allIdeas.filter(i => i.type === cat.type);
    // Shuffle
    for (let i = catIdeas.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [catIdeas[i], catIdeas[j]] = [catIdeas[j], catIdeas[i]];
    }
    trimmed.push(...catIdeas.slice(0, 63));
  }

  fs.writeFileSync(OUTPUT, JSON.stringify(trimmed, null, 2));
  console.log(`\n=== Total outlines: ${trimmed.length} ===`);
  for (const cat of CATEGORIES) {
    const count = trimmed.filter(i => i.type === cat.type).length;
    console.log(`  ${cat.type}: ${count}`);
  }
}

main().catch(e => { console.error(e); process.exit(1); });
