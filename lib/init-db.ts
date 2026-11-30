import * as mysql from "mysql2/promise";

/**
 * MySQL schema initializer for Cloudflare Workers sites.
 * Ensures articles + authors tables exist with all required columns and indexes.
 */
async function init() {
  const url = process.env.MYSQL_URL;
  if (!url) {
    console.error("MYSQL_URL is not set");
    process.exit(1);
  }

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
    // Ensure articles table has all required columns
    await conn.query(`
      CREATE TABLE IF NOT EXISTS articles (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        site VARCHAR(255) NOT NULL,
        type VARCHAR(100),
        short_title VARCHAR(500),
        language VARCHAR(10),
        published_time DATETIME,
        modified_time DATETIME,
        author VARCHAR(255),
        img TEXT,
        title TEXT,
        description TEXT,
        url TEXT,
        body MEDIUMTEXT,
        subtype VARCHAR(100),
        tag VARCHAR(500),
        is_online VARCHAR(1) DEFAULT 'Y',
        INDEX idx_articles_site_short_title (site, short_title),
        INDEX idx_articles_site_type (site, type),
        INDEX idx_articles_site_online (site, is_online)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // Add columns if missing (for existing tables)
    const [cols] = await conn.query(`SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_NAME = 'articles' AND TABLE_SCHEMA = ?`, [u.pathname.replace(/^\//, "")]) as any;
    const colNames = (cols as any[]).map((r: any) => r.COLUMN_NAME);

    const addCol = async (name: string, def: string) => {
      if (!colNames.includes(name)) {
        await conn.query(`ALTER TABLE articles ADD COLUMN ${name} ${def}`);
      }
    };

    await addCol("body", "MEDIUMTEXT");
    await addCol("subtype", "VARCHAR(100)");
    await addCol("tag", "VARCHAR(500)");
    await addCol("is_online", "VARCHAR(1) DEFAULT 'Y'");

    // Ensure authors table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS authors (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        site VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        slug VARCHAR(255),
        img TEXT,
        description TEXT,
        language VARCHAR(10),
        INDEX idx_authors_site_slug (site, slug)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    console.log("Schema OK: articles + authors tables ensured.");
  } finally {
    await conn.end();
  }
}

init().catch((e) => {
  console.error(e);
  process.exit(1);
});
