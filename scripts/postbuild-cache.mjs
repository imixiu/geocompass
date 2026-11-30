/**
 * Postbuild script: inject CF Cache API into OpenNext worker.js
 * GeoCompass variant (daily-publish site):
 *  - ONLY article detail pages (/type/slug, depth==2) are cached
 *  - Homepage, category listings, pagination, author pages, about, sitemap: always fresh
 *  - Cache key includes _cv=CACHE_VERSION (wrangler var) — bump to invalidate everything
 *    (workers.dev has no zone purge API; version bump is the purge)
 *  - Backfill of tool links MUST bump CACHE_VERSION + redeploy
 */
import { readFileSync, writeFileSync } from "fs";

const WORKER_PATH = ".open-next/worker.js";
const worker = readFileSync(WORKER_PATH, "utf-8");

// 1. Cache helpers
const cacheHelpers = `
            // --- CF Cache API (article pages only, versioned keys) ---
            function shouldCache(url) {
                const u = new URL(url);
                const p = u.pathname;
                if (p === "/" || p.startsWith("/sitemap") || p.startsWith("/_next/") || p.startsWith("/api/") || p.startsWith("/author") || p === "/about") return false;
                if (p.includes("/page/")) return false;
                if (/\\.[a-z]{2,5}$/.test(p) && !p.endsWith(".html")) return false;
                const depth = p.split("/").filter(Boolean).length;
                return depth === 2;
            }
            function cacheKey(url, env) {
                const u = new URL(url);
                u.searchParams.set("_cv", (env && env.CACHE_VERSION) || "1");
                return new Request(u.toString(), { method: "GET", headers: {} });
            }
            async function cacheGet(url, env) {
                try {
                    const hit = await caches.default.match(cacheKey(url, env));
                    if (hit) {
                        const r = new Response(hit.body, hit);
                        r.headers.set("x-cache", "HIT");
                        return r;
                    }
                } catch(e) {}
                return null;
            }
            async function cachePut(url, resp, env) {
                if (resp.status !== 200) {
                    resp.headers.set("x-cache", "SKIP-" + resp.status);
                    return resp;
                }
                try {
                    const body = await resp.arrayBuffer();
                    const h = new Headers(resp.headers);
                    h.delete("vary");
                    if (!h.get("cache-control")) {
                        h.set("cache-control", "public, max-age=31536000, s-maxage=31536000");
                    }
                    await caches.default.put(cacheKey(url, env), new Response(body, { status: 200, headers: h }));
                    const rh = new Headers(h);
                    rh.set("x-cache", "MISS");
                    return new Response(body, { status: 200, headers: rh });
                } catch(e) {
                    resp.headers.set("x-cache", "ERR");
                    return resp;
                }
            }`;

// Inject after skew protection check
let patched = worker.replace(
    "const url = new URL(request.url);",
    cacheHelpers + "\n            const url = new URL(request.url);"
);

// 2. Cache lookup before middleware
const lastHelperLine = cacheHelpers.split("\n").pop().trim();
patched = patched.replace(
    lastHelperLine + "\n            const url = new URL(request.url);",
    lastHelperLine + `
            if (request.method === "GET" && shouldCache(request.url)) {
                const hit = await cacheGet(request.url, env);
                if (hit) return hit;
            }
            const url = new URL(request.url);`
);

// 3. Intercept middleware Response return
patched = patched.replace(
    `            if (reqOrResp instanceof Response) {
                return reqOrResp;
            }`,
    `            if (reqOrResp instanceof Response) {
                if (request.method === "GET" && shouldCache(request.url)) {
                    return await cachePut(request.url, reqOrResp, env);
                }
                return reqOrResp;
            }`
);

// 4. Intercept handler return
patched = patched.replace(
    `            return handler(reqOrResp, env, ctx, request.signal);`,
    `            const resp = await handler(reqOrResp, env, ctx, request.signal);
            if (request.method === "GET" && shouldCache(request.url)) {
                return await cachePut(request.url, resp, env);
            }
            return resp;`
);

writeFileSync(WORKER_PATH, patched);
console.log("✓ Injected CF Cache API (article-only, versioned keys)");

// Delete static index.html from assets so route handler takes over
import { unlinkSync } from "fs";
try {
  unlinkSync(".open-next/assets/index.html");
  console.log("✓ Deleted .open-next/assets/index.html");
} catch(e) {
  console.log("(no static index.html to delete)");
}
