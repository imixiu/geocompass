import * as mysql from "mysql2/promise";

async function main() {
  const url = process.env.MYSQL_URL;
  if (!url) { console.error("MYSQL_URL not set"); process.exit(1); }
  const u = new URL(url);
  const conn = await mysql.createConnection({
    host: u.hostname,
    port: parseInt(u.port || "3306"),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ""),
    connectTimeout: 10000,
  });

  try {
    const authors = [
      ["parentcuration", "ParentCuration Team", "team", "The editorial team behind ParentCuration — curating the best parenting content from our network of experts and experienced parents.", "en"],
      ["parentcuration", "Sarah Mitchell", "sarah-mitchell", "Pediatric nurse with 12 years of NICU and well-child visit experience. Mother of two. Specializes in newborn care, feeding, and sleep science.", "en"],
      ["parentcuration", "James Chen", "james-chen", "Licensed child psychologist specializing in early childhood development, attachment theory, and behavioral strategies for ages 2-12.", "en"],
      ["parentcuration", "Maria Rodriguez", "maria-rodriguez", "Early childhood educator with a Masters in Child Development. Former preschool director. Expert in play-based learning and Montessori methods.", "en"],
      ["parentcuration", "David Okonkwo", "david-okonkwo", "Toy safety consultant and father of three. Reviews 200+ toys annually with a focus on developmental value, safety standards, and durability.", "en"],
      ["parentcuration", "Emily Watson", "emily-watson", "Certified parenting coach (PCI) and mother of four. Helps families navigate transitions, discipline strategies, and work-life balance.", "en"],
      ["parentcuration", "Rachel Kim", "rachel-kim", "Board-certified OB-GYN and maternal-fetal medicine specialist. Guides parents through pregnancy, birth planning, and postpartum recovery.", "en"],
      ["parentcuration", "Michael Brooks", "michael-brooks", "STEM educator and curriculum designer. Creates age-appropriate science and math activities that make learning feel like play.", "en"],
      ["parentcuration", "Lisa Patel", "lisa-patel", "Registered dietitian specializing in pediatric nutrition. Expert in introducing solids, managing picky eating, and family meal planning.", "en"],
    ];

    for (const [site, name, slug, description, language] of authors) {
      await conn.query(
        `INSERT IGNORE INTO authors (site, name, slug, description, language) VALUES (?, ?, ?, ?, ?)`,
        [site, name, slug, description, language]
      );
    }
    console.log(`Inserted ${authors.length} authors`);

    const [rows] = await conn.query("SELECT name, slug FROM authors WHERE site = ?", ["parentcuration"]);
    console.log(JSON.stringify(rows, null, 2));
  } finally {
    await conn.end();
  }
}

main().catch(e => { console.error(e); process.exit(1); });
