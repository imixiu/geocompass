// Templates for Cloudflare Workers — GeoCompass
// Design: corporate editorial blog, inspired by progress.com/blogs.
// White article cards on light-gray canvas, navy header/footer frame, electric-blue accent.
// Flat, quiet, no gradients/glow/mono-kickers. NOTE: keep {{TITLE}} {{DESCRIPTION}} {{CANONICAL}} {{OG_META}}.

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
<script async src="https://www.googletagmanager.com/gtag/js?id=G-95PY8PSZ0Y"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-95PY8PSZ0Y');</script>
<style>
:root{
  --bg:#f5f6f7; --panel:#ffffff; --panel2:#f0f2f5; --border:#e3e6ee;
  --text:#1c2333; --muted:#5b6478; --faint:#8a93a6;
  --cyan:#054bff; --lime:#0a7d33; --amber:#b45309; --violet:#5b4bc4;
  --navy:#00216b;
  --radius:5px; --radius-sm:4px;
  --glow:0 1px 3px rgba(16,24,40,0.07);
}
*{margin:0;padding:0;box-sizing:border-box;}
html{scroll-behavior:smooth;}
body{font-family:-apple-system,'Segoe UI','Helvetica Neue',Arial,sans-serif;color:var(--text);background:var(--bg);line-height:1.6;overflow-x:hidden;padding-top:64px;}
a{color:inherit;text-decoration:none;}
img{max-width:100%;display:block;}
ul{list-style:none;}
.container{max-width:1140px;margin:0 auto;padding:0 24px;}
.kicker{font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--cyan);}

.site-header{position:fixed;top:0;left:0;right:0;z-index:1000;background:var(--navy);}
.header-inner{display:flex;align-items:center;justify-content:space-between;height:64px;max-width:1140px;margin:0 auto;padding:0 24px;}
.logo{font-size:19px;font-weight:700;color:#fff;display:flex;align-items:center;gap:9px;letter-spacing:-0.2px;}
.logo-ring{width:22px;height:22px;border-radius:50%;border:2px solid #fff;position:relative;flex:none;}
.logo-ring::before{content:"";position:absolute;top:2px;left:50%;width:2px;height:8px;background:#fff;transform:translateX(-50%);border-radius:1px;}
.logo-ring::after{content:"";position:absolute;bottom:3px;left:50%;width:6px;height:2px;background:#4d7cff;transform:translateX(-50%);border-radius:1px;}
.logo em{font-style:normal;color:#8fadff;}
.nav{display:flex;gap:24px;align-items:center;}
.nav>a,.nav-drop>span{font-size:14px;font-weight:500;color:rgba(255,255,255,0.82);transition:color .15s;cursor:pointer;}
.nav>a:hover,.nav-drop:hover>span{color:#fff;}
.nav-drop{position:relative;}
.nav-drop-menu{display:none;position:absolute;top:calc(100% + 12px);left:-16px;background:#fff;border:1px solid var(--border);border-radius:var(--radius);padding:8px;width:460px;grid-template-columns:1fr 1fr;gap:2px;box-shadow:0 8px 28px rgba(16,24,40,0.14);}
.nav-drop:hover .nav-drop-menu{display:grid;}
.nav-drop-menu a{display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:4px;font-size:13.5px;color:var(--muted);}
.nav-drop-menu a:hover{background:var(--panel2);color:var(--cyan);}
.nav-cta{padding:9px 18px;background:var(--cyan);color:#fff!important;border-radius:var(--radius);font-weight:600!important;font-size:13px;transition:background .15s;}
.nav-cta:hover{background:#0440d6;}
.mobile-btn{display:none;background:none;border:none;cursor:pointer;padding:8px;}
.mobile-btn svg{width:24px;height:24px;stroke:#fff;}
.mobile-menu{display:none;position:fixed;top:64px;left:0;right:0;background:#fff;padding:16px 24px;box-shadow:0 16px 32px rgba(16,24,40,.12);z-index:999;max-height:calc(100vh - 64px);overflow-y:auto;}
.mobile-menu.open{display:flex;flex-direction:column;gap:2px;}
.mobile-menu a{font-size:15px;font-weight:500;color:var(--text);padding:10px 0;border-bottom:1px solid var(--border);}
.mobile-menu a:hover{color:var(--cyan);}

.article-wrap{max-width:1140px;margin:0 auto;padding:36px 24px;}
.page-head{margin-bottom:28px;}
.page-head h1{font-size:2.1rem;font-weight:500;letter-spacing:-0.5px;margin:8px 0 10px;color:#000;word-break:break-all;}
.page-head p{color:var(--muted);font-size:1rem;max-width:760px;}

.articles-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:20px;margin-top:24px;}
.a-card{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;transition:box-shadow .18s,border-color .18s;display:flex;flex-direction:column;box-shadow:var(--glow);}
.a-card:hover{border-color:#c9d2e3;box-shadow:0 4px 14px rgba(16,24,40,0.1);}
.a-card img{width:100%;height:180px;object-fit:cover;}
.a-card-body{padding:18px 20px;flex:1;display:flex;flex-direction:column;}
.a-card-body .chip{font-size:11.5px;letter-spacing:0.6px;text-transform:uppercase;color:var(--card-accent,var(--cyan));margin-bottom:8px;font-weight:700;}
.a-card-body h3{font-size:1.02rem;font-weight:600;margin-bottom:8px;line-height:1.45;color:#000;}
.a-card-body h3:hover{color:var(--cyan);}
.a-card-body p{font-size:.87rem;color:var(--muted);line-height:1.55;flex:1;}
.a-card-body .meta{font-size:12px;color:var(--faint);margin-top:12px;padding-top:10px;border-top:1px solid var(--border);}

.pagination{display:flex;justify-content:center;gap:10px;margin-top:40px;padding:20px 0;}
.pagination a{padding:9px 18px;background:#fff;border:1px solid var(--border);border-radius:var(--radius);font-weight:600;color:var(--cyan);font-size:14px;transition:all .15s;}
.pagination a:hover{background:var(--cyan);color:#fff;border-color:var(--cyan);}
.pagination span{padding:9px 18px;color:var(--faint);font-weight:500;font-size:13px;}

.breadcrumb{font-size:12.5px;color:var(--faint);margin-bottom:16px;}
.breadcrumb a{color:var(--cyan);}
.article-meta{display:flex;align-items:center;gap:14px;margin-bottom:24px;font-size:13.5px;color:var(--muted);flex-wrap:wrap;}
.article-meta a,.meta-author{color:var(--cyan)!important;font-weight:600;}
.related-section{margin-top:48px;padding-top:32px;border-top:1px solid var(--border);}
.related-section h3{font-size:1.3rem;font-weight:600;margin-bottom:20px;color:#000;}
.related-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;}

.author-bio{background:#fff;border:1px solid var(--border);border-radius:var(--radius);padding:24px;margin-top:36px;display:flex;gap:18px;align-items:flex-start;}
.author-bio img{width:64px;height:64px;border-radius:50%;object-fit:cover;border:1px solid var(--border);flex:none;}
.author-bio .bio-text h4{font-size:1.05rem;font-weight:600;margin-bottom:4px;color:#000;}
.author-bio .bio-text h4 a{color:var(--cyan);}
.author-bio .bio-text p{font-size:.88rem;color:var(--muted);line-height:1.55;}

.tool-box{background:#fff;border:1px solid var(--border);border-left:4px solid var(--cyan);border-radius:var(--radius);padding:22px 24px;margin-top:36px;}
.tool-box .kicker{margin-bottom:8px;display:block;}
.tool-box h4{font-size:1.08rem;font-weight:600;margin-bottom:6px;color:#000;}
.tool-box p{font-size:.9rem;color:var(--muted);}
.tool-box a{color:var(--cyan);font-weight:600;}
.tool-box a:hover{text-decoration:underline;}

.site-footer{background:var(--navy);padding:52px 0 24px;margin-top:60px;}
.footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:40px;margin-bottom:36px;max-width:1140px;margin-left:auto;margin-right:auto;padding:0 24px;}
.footer-brand{font-size:18px;font-weight:700;color:#fff;margin-bottom:12px;display:flex;align-items:center;gap:9px;}
.site-footer p{font-size:13.5px;color:rgba(255,255,255,0.62);line-height:1.7;}
.footer-col-title{font-size:12px;font-weight:700;color:#8fadff;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:16px;}
.footer-links{display:flex;flex-direction:column;gap:10px;}
.footer-links a{font-size:13.5px;color:rgba(255,255,255,0.72);transition:color .15s;}
.footer-links a:hover{color:#fff;}
.footer-bottom{border-top:1px solid rgba(255,255,255,0.14);padding-top:22px;text-align:center;font-size:12.5px;color:rgba(255,255,255,0.5);max-width:1140px;margin:0 auto;padding-left:24px;padding-right:24px;}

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
          <a href="/ai-geo">AI / GEO</a>
          <a href="/on-page">On-Page SEO</a>
          <a href="/technical">Technical SEO</a>
          <a href="/link-building">Link Building</a>
          <a href="/local-seo">Local SEO</a>
          <a href="/tools">SEO Tools</a>
          <a href="/how-to">How-To Guides</a>
          <a href="/google">Google Watch</a>
          <a href="/marketing">Digital Marketing</a>
          <a href="/guides">SEO Guides</a>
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
  <a href="/ai-geo">AI / GEO</a>
  <a href="/on-page">On-Page SEO</a>
  <a href="/technical">Technical SEO</a>
  <a href="/link-building">Link Building</a>
  <a href="/local-seo">Local SEO</a>
  <a href="/tools">SEO Tools</a>
  <a href="/how-to">How-To Guides</a>
  <a href="/google">Google Watch</a>
  <a href="/marketing">Digital Marketing</a>
  <a href="/guides">SEO Guides</a>
  <a href="/author/team">Meet the Team</a>
  <a href="/about">About</a>
</div>`;

export const FOOTER_TEMPLATE = `<footer class="site-footer">
  <div class="footer-grid">
    <div>
      <div class="footer-brand"><span class="logo-ring"></span>GeoCompass</div>
      <p>SEO &amp; GEO playbooks for the AI search era. Practical guides on rankings, AI Overviews and getting cited by generative engines — independent and data-driven.</p>
    </div>
    <div>
      <div class="footer-col-title">Core Topics</div>
      <div class="footer-links">
        <a href="/ai-geo">AI / GEO</a>
        <a href="/on-page">On-Page SEO</a>
        <a href="/technical">Technical SEO</a>
        <a href="/link-building">Link Building</a>
        <a href="/local-seo">Local SEO</a>
      </div>
    </div>
    <div>
      <div class="footer-col-title">Learn</div>
      <div class="footer-links">
        <a href="/how-to">How-To Guides</a>
        <a href="/google">Google Watch</a>
        <a href="/tools">SEO Tools</a>
        <a href="/marketing">Digital Marketing</a>
        <a href="/guides">SEO Guides</a>
      </div>
    </div>
    <div>
      <div class="footer-col-title">Site</div>
      <div class="footer-links">
        <a href="/about">About</a>
        <a href="/author/team">Our Team</a>
        <a href="/sitemap/sitemapindex.xml">Sitemap</a>
      </div>
    </div>
  </div>
  <div class="footer-bottom">© 2026 GeoCompass. All rights reserved.</div>
</footer>
</body>
</html>`;
