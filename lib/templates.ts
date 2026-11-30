// Templates for Cloudflare Workers — GeoCompass
// Design: Dark mission-control theme. Deep navy canvas, cyan/lime signal colors,
// compass-ring motif, monospace data kickers. Typography-first cards (no stock imagery).
// NOTE: keep {{TITLE}} {{DESCRIPTION}} {{CANONICAL}} {{OG_META}} placeholders intact.

export const HEADER_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{{TITLE}}</title>
<meta name="description" content="{{DESCRIPTION}}">
<link rel="canonical" href="{{CANONICAL}}">
<link rel="icon" type="image/png" href="/favicon.png">
{{OG_META}}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-95PY8PSZ0Y"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-95PY8PSZ0Y');</script>
<style>
:root{
  --bg:#070b14; --panel:#0d1524; --panel2:#101b2e; --border:#1e2d45;
  --text:#e6edf7; --muted:#8b9bb4; --faint:#5a6a85;
  --cyan:#38e1ff; --lime:#b6f36a; --amber:#ffa94d; --violet:#d0bfff;
  --radius:14px; --radius-sm:10px;
  --glow:0 0 24px rgba(56,225,255,0.15);
}
*{margin:0;padding:0;box-sizing:border-box;}
html{scroll-behavior:smooth;}
body{font-family:'Inter',system-ui,sans-serif;color:var(--text);background:var(--bg);line-height:1.65;overflow-x:hidden;padding-top:68px;}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;
  background:radial-gradient(900px 420px at 85% -5%,rgba(56,225,255,0.07),transparent 60%),
             radial-gradient(700px 380px at 5% 0%,rgba(182,243,106,0.05),transparent 55%);}
a{color:inherit;text-decoration:none;}
img{max-width:100%;display:block;}
ul{list-style:none;}
.container{max-width:1200px;margin:0 auto;padding:0 24px;position:relative;z-index:1;}
.mono{font-family:'JetBrains Mono',monospace;}
.kicker{font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;letter-spacing:2px;text-transform:uppercase;color:var(--cyan);}

.site-header{position:fixed;top:0;left:0;right:0;z-index:1000;background:rgba(7,11,20,0.88);backdrop-filter:blur(14px);border-bottom:1px solid var(--border);}
.site-header::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:1px;background:linear-gradient(90deg,transparent,rgba(56,225,255,0.5),rgba(182,243,106,0.3),transparent);}
.header-inner{display:flex;align-items:center;justify-content:space-between;height:68px;max-width:1200px;margin:0 auto;padding:0 24px;}
.logo{font-family:'Space Grotesk',sans-serif;font-size:20px;font-weight:700;color:var(--text);display:flex;align-items:center;gap:10px;letter-spacing:-0.3px;}
.logo-ring{width:26px;height:26px;border-radius:50%;background:conic-gradient(from 0deg,var(--cyan),var(--lime),var(--violet),var(--cyan));position:relative;flex:none;}
.logo-ring::after{content:"";position:absolute;inset:5px;border-radius:50%;background:var(--bg);}
.logo-ring::before{content:"";position:absolute;top:2px;left:50%;width:2px;height:10px;background:var(--cyan);transform:translateX(-50%);z-index:1;border-radius:1px;}
.logo em{font-style:normal;color:var(--cyan);}
.nav{display:flex;gap:22px;align-items:center;}
.nav>a,.nav-drop>span{font-size:13px;font-weight:500;color:var(--muted);transition:color .2s;cursor:pointer;}
.nav>a:hover,.nav-drop:hover>span{color:var(--cyan);}
.nav-drop{position:relative;}
.nav-drop-menu{display:none;position:absolute;top:calc(100% + 14px);left:-16px;background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);padding:10px;width:480px;grid-template-columns:1fr 1fr;gap:2px;box-shadow:0 16px 48px rgba(0,0,0,0.5);}
.nav-drop:hover .nav-drop-menu{display:grid;}
.nav-drop-menu a{display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:8px;font-size:13px;color:var(--muted);}
.nav-drop-menu a:hover{background:var(--panel2);color:var(--text);}
.nav-cta{padding:8px 18px;background:linear-gradient(135deg,var(--cyan),#1ea8c9);color:#04121a!important;border-radius:99px;font-weight:700!important;font-size:13px;transition:all .2s;box-shadow:var(--glow);}
.nav-cta:hover{transform:translateY(-1px);filter:brightness(1.1);}
.mobile-btn{display:none;background:none;border:none;cursor:pointer;padding:8px;}
.mobile-btn svg{width:24px;height:24px;stroke:var(--text);}
.mobile-menu{display:none;position:fixed;top:68px;left:0;right:0;background:var(--panel);padding:20px 24px;box-shadow:0 24px 48px rgba(0,0,0,.5);z-index:999;max-height:calc(100vh - 68px);overflow-y:auto;}
.mobile-menu.open{display:flex;flex-direction:column;gap:4px;}
.mobile-menu a{font-size:15px;font-weight:500;color:var(--muted);padding:10px 0;border-bottom:1px solid var(--border);}
.mobile-menu a:hover{color:var(--cyan);}

.article-wrap{max-width:1200px;margin:0 auto;padding:40px 24px;position:relative;z-index:1;}
.page-head{margin-bottom:32px;}
.page-head h1{font-family:'Space Grotesk',sans-serif;font-size:2rem;font-weight:700;letter-spacing:-0.5px;margin:8px 0 10px;word-break:break-all;}
.page-head p{color:var(--muted);font-size:1rem;max-width:760px;}

.articles-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:20px;margin-top:24px;}
.a-card{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;transition:all .25s;display:flex;flex-direction:column;position:relative;}
.a-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--card-accent,var(--cyan));opacity:.7;}
.a-card:hover{transform:translateY(-3px);border-color:#2c405f;box-shadow:0 12px 32px rgba(0,0,0,.4);}
.a-card img{width:100%;height:180px;object-fit:cover;}
.a-card-body{padding:18px 20px;flex:1;display:flex;flex-direction:column;}
.a-card-body .chip{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--card-accent,var(--cyan));margin-bottom:8px;font-weight:500;}
.a-card-body h3{font-family:'Space Grotesk',sans-serif;font-size:1rem;font-weight:600;margin-bottom:8px;line-height:1.45;color:var(--text);}
.a-card-body p{font-size:.85rem;color:var(--muted);line-height:1.55;flex:1;}
.a-card-body .meta{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--faint);margin-top:12px;}

.pagination{display:flex;justify-content:center;gap:12px;margin-top:40px;padding:20px 0;}
.pagination a{padding:10px 20px;background:var(--panel);border:1px solid var(--border);border-radius:var(--radius-sm);font-weight:600;color:var(--cyan);font-size:14px;transition:all .2s;}
.pagination a:hover{background:var(--panel2);border-color:var(--cyan);}
.pagination span{padding:10px 20px;color:var(--faint);font-weight:500;font-family:'JetBrains Mono',monospace;font-size:13px;}

.breadcrumb{font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--faint);margin-bottom:16px;}
.breadcrumb a{color:var(--cyan);}
.article-meta{display:flex;align-items:center;gap:14px;margin-bottom:24px;font-size:13px;color:var(--muted);flex-wrap:wrap;}
.article-meta a,.meta-author{color:var(--cyan)!important;font-weight:600;}
.related-section{margin-top:48px;padding-top:32px;border-top:1px solid var(--border);}
.related-section h3{font-family:'Space Grotesk',sans-serif;font-size:1.25rem;margin-bottom:20px;}
.related-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;}

.author-bio{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);padding:24px;margin-top:36px;display:flex;gap:18px;align-items:flex-start;}
.author-bio img{width:64px;height:64px;border-radius:50%;object-fit:cover;border:2px solid var(--cyan);flex:none;}
.author-bio .bio-text h4{font-family:'Space Grotesk',sans-serif;font-size:1.05rem;margin-bottom:4px;}
.author-bio .bio-text h4 a{color:var(--cyan);}
.author-bio .bio-text p{font-size:.88rem;color:var(--muted);line-height:1.55;}

.tool-box{background:linear-gradient(135deg,rgba(56,225,255,0.08),rgba(182,243,106,0.05));border:1px solid rgba(56,225,255,0.35);border-radius:var(--radius);padding:22px 24px;margin-top:36px;}
.tool-box .kicker{margin-bottom:8px;display:block;}
.tool-box h4{font-family:'Space Grotesk',sans-serif;font-size:1.05rem;margin-bottom:6px;}
.tool-box p{font-size:.88rem;color:var(--muted);}
.tool-box a{color:var(--cyan);font-weight:600;}

.site-footer{background:#05080f;border-top:1px solid var(--border);padding:56px 0 24px;margin-top:64px;position:relative;z-index:1;}
.footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:40px;margin-bottom:40px;max-width:1200px;margin-left:auto;margin-right:auto;padding:0 24px;}
.footer-brand{font-family:'Space Grotesk',sans-serif;font-size:19px;font-weight:700;color:var(--text);margin-bottom:12px;display:flex;align-items:center;gap:9px;}
.site-footer p{font-size:13.5px;color:var(--faint);line-height:1.7;}
.footer-col-title{font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;color:var(--cyan);text-transform:uppercase;letter-spacing:1.5px;margin-bottom:16px;}
.footer-links{display:flex;flex-direction:column;gap:10px;}
.footer-links a{font-size:13.5px;color:var(--muted);transition:color .2s;}
.footer-links a:hover{color:var(--lime);}
.footer-bottom{border-top:1px solid var(--border);padding-top:24px;text-align:center;font-size:12.5px;color:var(--faint);max-width:1200px;margin:0 auto;padding-left:24px;padding-right:24px;}

@media(max-width:900px){
  .nav{display:none;}
  .mobile-btn{display:block;}
  .footer-grid{grid-template-columns:1fr 1fr;}
  .page-head h1{font-size:1.6rem;}
}
@media(max-width:560px){
  .articles-grid{grid-template-columns:1fr;}
  .footer-grid{grid-template-columns:1fr;}
}
</style>
</head>
<body>
<header class="site-header">
  <div class="header-inner">
    <a href="/" class="logo"><span class="logo-ring"></span>Geo<em>Compass</em></a>
    <nav class="nav">
      <a href="/ai-geo">AI / GEO</a>
      <a href="/on-page">On-Page</a>
      <a href="/technical">Technical</a>
      <a href="/how-to">How-To</a>
      <div class="nav-drop"><span>All Topics ▾</span>
        <div class="nav-drop-menu">
          <a href="/ai-geo">🧭 AI / GEO</a>
          <a href="/on-page">📝 On-Page SEO</a>
          <a href="/technical">⚙️ Technical SEO</a>
          <a href="/link-building">🔗 Link Building</a>
          <a href="/local-seo">📍 Local SEO</a>
          <a href="/tools">🧰 SEO Tools</a>
          <a href="/how-to">🎯 How-To Guides</a>
          <a href="/google">🔭 Google Watch</a>
          <a href="/marketing">📈 Digital Marketing</a>
          <a href="/guides">📚 SEO Guides</a>
        </div>
      </div>
      <a href="/author/team" class="nav-cta">Meet the Team</a>
    </nav>
    <button class="mobile-btn" onclick="document.getElementById('mmenu').classList.toggle('open')" aria-label="Menu">
      <svg fill="none" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </button>
  </div>
</header>
<div class="mobile-menu" id="mmenu">
  <a href="/ai-geo">🧭 AI / GEO</a>
  <a href="/on-page">📝 On-Page SEO</a>
  <a href="/technical">⚙️ Technical SEO</a>
  <a href="/link-building">🔗 Link Building</a>
  <a href="/local-seo">📍 Local SEO</a>
  <a href="/tools">🧰 SEO Tools</a>
  <a href="/how-to">🎯 How-To Guides</a>
  <a href="/google">🔭 Google Watch</a>
  <a href="/marketing">📈 Digital Marketing</a>
  <a href="/guides">📚 SEO Guides</a>
  <a href="/author/team">Meet the Team</a>
  <a href="/about">About</a>
</div>`;

export const FOOTER_TEMPLATE = `<footer class="site-footer">
  <div class="footer-grid">
    <div>
      <div class="footer-brand"><span class="logo-ring"></span>GeoCompass</div>
      <p>Navigate the AI search era. Practitioner-grade SEO &amp; GEO playbooks — from classic technical SEO to getting cited by generative engines. Independent, data-driven, no fluff.</p>
    </div>
    <div>
      <div class="footer-col-title">// Core Topics</div>
      <div class="footer-links">
        <a href="/ai-geo">AI / GEO</a>
        <a href="/on-page">On-Page SEO</a>
        <a href="/technical">Technical SEO</a>
        <a href="/link-building">Link Building</a>
        <a href="/local-seo">Local SEO</a>
      </div>
    </div>
    <div>
      <div class="footer-col-title">// Learn</div>
      <div class="footer-links">
        <a href="/how-to">How-To Guides</a>
        <a href="/google">Google Watch</a>
        <a href="/tools">SEO Tools</a>
        <a href="/marketing">Digital Marketing</a>
        <a href="/guides">SEO Guides</a>
      </div>
    </div>
    <div>
      <div class="footer-col-title">// Site</div>
      <div class="footer-links">
        <a href="/about">About</a>
        <a href="/author/team">Our Team</a>
        <a href="/sitemap/sitemapindex.xml">Sitemap</a>
      </div>
    </div>
  </div>
  <div class="footer-bottom">© 2026 GeoCompass. All rights reserved. · Built for the AI search era.</div>
</footer>
</body>
</html>`;
