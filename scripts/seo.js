/* Writes the SEO pieces that come from the project list in content.js:
 *   - JSON-LD structured data in <head>
 *   - a <noscript> list of every project (what crawlers and no-JS visitors see)
 *   - sitemap.xml
 * Run after editing content.js by hand:  node scripts/seo.js
 * (The admin page at /admin does the JSON-LD and <noscript> part itself on every publish.)
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SITE = "https://marvzstudio.com";
const ctx = { window: {} };
new Function("window", fs.readFileSync(path.join(ROOT, "content.js"), "utf8"))(ctx.window);
const PROJECTS = ctx.window.MARVZ_CONTENT.projects;

const { CASES } = require("./case-studies.js");
const SEO = require("../admin/seo-core.js");

const file = path.join(ROOT, "projects", "index.html");
const caseItems = CASES.map((c) => `    <li><a href="/work/${c.slug}/">${SEO.esc(c.name)}</a> · ${SEO.esc(c.en.plain)}</li>`);
fs.writeFileSync(file, SEO.apply(fs.readFileSync(file, "utf8"), PROJECTS, caseItems));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>
${["services", "scan"].flatMap((p) => ["", "es/"].map((l) => `  <url><loc>${SITE}/${p}/${l}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.9</priority></url>`)).join("\n")}
  <url><loc>${SITE}/projects/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.9</priority></url>
  <url><loc>${SITE}/terms/</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>
  <url><loc>${SITE}/marvin/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.9</priority></url>
${["work/", "work/websites/", "work/stores/", "work/ai/", "work/apps/", "work/systems/", "process/", "book/"].map((p) => `  <url><loc>${SITE}/marvin/${p}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`).join("\n")}
${CASES.flatMap((c) => ["", "es/"].map((l) => `  <url><loc>${SITE}/work/${c.slug}/${l}</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.8</priority></url>`)).join("\n")}
</urlset>
`);
console.log(`Wrote JSON-LD and <noscript> for ${PROJECTS.length} projects, and sitemap.xml with ${CASES.length * 2} case-study pages plus Services and the Leak Scan`);
