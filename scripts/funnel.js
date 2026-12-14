/* Builds the lead funnel's static files from funnel/config.js and pricing.js:
 *   - funnel/prices.js        prices, markets and the WhatsApp number, read from pricing.js and content.js
 *   - services/ and services/es/   the Services page (English and Spanish)
 *   - scan/ and scan/es/           the Revenue Leak Scan page shell (the scan itself is funnel/scan.js)
 * Run after editing funnel/config.js, pricing.js prices or the WhatsApp number:
 *   node scripts/funnel.js
 * Then `node scripts/seo.js` keeps the pages in sitemap.xml.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SITE = "https://marvzstudio.com";
const FN = require("../funnel/config.js");

// ---------- Prices from pricing.js (only the plain data blocks, not the page code) ----------
function block(src, name) {
  const start = src.indexOf(`const ${name} = `);
  if (start < 0) throw new Error(`pricing.js: ${name} not found`);
  let i = src.indexOf("=", start) + 1;
  while (/\s/.test(src[i])) i++;
  const open = src[i], close = open === "{" ? "}" : "]";
  let depth = 0, str = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (str) { if (c === "\\") j++; else if (c === str) str = null; continue; }
    if (c === '"' || c === "'" || c === "`") { str = c; continue; }
    if (c === "/" && src[j + 1] === "/") { j = src.indexOf("\n", j); continue; }
    if (c === open) depth++;
    else if (c === close && --depth === 0) return new Function(`return (${src.slice(i, j + 1)});`)();
  }
  throw new Error(`pricing.js: ${name} is not closed`);
}
const pricingSrc = fs.readFileSync(path.join(ROOT, "pricing.js"), "utf8");
const PRICING = block(pricingSrc, "PRICING"), MARKETS = block(pricingSrc, "MARKETS");
const ADDONS = block(pricingSrc, "ADDONS"), CARE = block(pricingSrc, "CARE"), PACKAGES = block(pricingSrc, "PACKAGES");

const ctx = {};
new Function("window", fs.readFileSync(path.join(ROOT, "content.js"), "utf8"))(ctx);
const CONTENT = ctx.MARVZ_CONTENT;

const PRICES = {
  slots: PRICING.slots, base: PRICING.base, whatsapp: CONTENT.config.whatsapp, projects: CONTENT.projects.length,
  markets: Object.fromEntries(Object.entries(MARKETS).map(([id, m]) => [id, { cur: m.cur, sym: m.sym, f: m.f }])),
  packages: Object.fromEntries(PACKAGES.map((p) => [p.id, { price: p.price, weeks: p.weeks, plan: p.plan, en: p.en[0], es: p.es[0] }])),
  addons: Object.fromEntries(ADDONS.map((a) => [a.id, { price: a.price, monthly: a.monthly || 0 }])),
  care: Object.fromEntries(CARE.filter((c) => c.price).map((c) => [c.id, c.price])),
};
fs.writeFileSync(path.join(ROOT, "funnel/prices.js"), `/* Written by scripts/funnel.js from pricing.js and content.js. Don't edit by hand: change pricing.js, then run node scripts/funnel.js. */
window.MARVZ_PRICES = ${JSON.stringify(PRICES)};
`);

// ---------- Helpers ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const strip = (s) => s.replace(/<[^>]+>/g, "");
const usd = (v) => "US$ " + Math.round(v).toLocaleString("en-US");
const wa = (text) => `https://wa.me/${PRICES.whatsapp}?text=${encodeURIComponent(text)}`;
function usdFrom(s) {
  const p = s.price;
  if (p.pkg) return PRICES.packages[p.pkg].price.US;
  if (p.care) return PRICES.care[p.care];
  return p.addons.reduce((t, id) => t + PRICES.addons[id].price, 0);
}
const pageUrl = (base, l) => `${SITE}/${base}/${l === "es" ? "es/" : ""}`;

function head(l, base, title, desc, extra = "") {
  const other = l === "es" ? "en" : "es";
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#181616">
<link rel="canonical" href="${pageUrl(base, l)}">
<link rel="alternate" hreflang="en" href="${pageUrl(base, "en")}">
<link rel="alternate" hreflang="es" href="${pageUrl(base, "es")}">
<link rel="alternate" hreflang="x-default" href="${pageUrl(base, "en")}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Marvz Studio">
<meta property="og:locale" content="${l === "es" ? "es_ES" : "en_US"}">
<meta property="og:url" content="${pageUrl(base, l)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/assets/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Roboto+Mono:wght@500&display=swap">
<link rel="stylesheet" href="/work/case.css">
<link rel="stylesheet" href="/funnel/funnel.css">
${extra}${l === "en" ? `<script>try{var l=localStorage.getItem("lang");if((l==="es"||(!l&&/^es\\b/i.test(navigator.language||"")))&&!/[?&]lang=en/.test(location.search))location.replace("/${base}/es/"+location.search+location.hash)}catch(e){}</script>\n` : ""}<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>
</head>
<body class="fx-page">
<header class="top">
  <a class="brand" href="/">Marvz <em>Studio</em></a>
  <nav class="top__nav mono">
    <a class="link hide-sm" href="/projects/${l === "es" ? "?lang=es" : ""}">${l === "es" ? "← Proyectos" : "← All work"}</a>
    ${base === "scan" ? `<a class="link hide-sm" href="/services/${l === "es" ? "es/" : ""}">${l === "es" ? "Servicios" : "Services"}</a>` : `<a class="link hide-sm" href="/scan/${l === "es" ? "es/" : ""}">${l === "es" ? "Escaneo gratis" : "Free scan"}</a>`}
    <a class="lang" href="/${base}/${other === "es" ? "es/" : ""}${other === "en" ? "?lang=en" : ""}" hreflang="${other}" lang="${other}" aria-label="${other === "es" ? "Español" : "English"}" data-setlang="${other}">${other.toUpperCase()}</a>
    <a class="btn btn--red" href="/projects/#start">${l === "es" ? "Empezar un proyecto" : "Start a project"}</a>
  </nav>
</header>
`;
}
const foot = (l) => `<footer class="case__foot mono">
  <a href="/projects/${l === "es" ? "?lang=es" : ""}">${FN.SVC[l].allWork}</a>
  <span>${FN.SVC[l].foot}</span>
</footer>
<script src="/funnel/prices.js"></script>
<script src="/funnel/config.js"></script>
<script src="/funnel/core.js"></script>
`;

// ---------- Services page ----------
function servicesPage(l) {
  const T = FN.SVC[l], S = FN.SOURCES, scanUrl = `/scan/${l === "es" ? "es/" : ""}`;
  const srcKeys = [];
  const cite = (k) => { if (!srcKeys.includes(k)) srcKeys.push(k); return `<a class="fx-cite" href="#src-${k}" aria-label="${T.sources} ${srcKeys.indexOf(k) + 1}">${srcKeys.indexOf(k) + 1}</a>`; };
  const pricePlain = (s) => (s.price.care ? `${T.from} ${usd(usdFrom(s))}${T.fromMo}` : `${T.from} ${usd(usdFrom(s))}`);

  const arts = FN.SERVICES.map((s, i) => {
    const c = s[l];
    const stats = s.cost.map(([n, k], j) => `<div><b>${esc(n)}</b><span>${esc(c.costText[j])}${cite(k)}</span></div>`).join("");
    const proofHref = s.proof && (l === "es" && s.proof.es ? s.proof.es : (s.proof.href === "/" ? "/projects/" : s.proof.href) + (l === "es" && s.proof.href === "/" ? "?lang=es" : ""));
    const proofText = typeof c.proofText === "function" ? c.proofText(PRICES.projects) : c.proofText;
    const quoteMsg = l === "es" ? `¡Hola Marvz! 👋 Me interesa: ${c.name}. ¿Me ayudas con una cotización?` : `Hi Marvz! 👋 I'm interested in: ${c.name}. Can you help me with a quote?`;
    return `
  <article class="svc" id="${s.id}">
    <div class="svc__head">
      <p class="mono svc__eyebrow"><span>${String(i + 1).padStart(2, "0")}</span>${esc(c.name)}</p>
      <h2 class="svc__title">${c.outcome}</h2>
      <p class="svc__what">${esc(c.what)}</p>
      <div class="svc__meta">
        <b data-svc-price="${s.id}">${s.custom ? `${pricePlain(s)} · ${T.custom}` : pricePlain(s)}</b>
        ${s.weeks ? `<span class="mono">${T.live(s.weeks)}</span>` : ""}
      </div>
      <div class="svc__btns">
        ${s.leak ? `<a class="btn btn--red" href="${scanUrl}?from=services-${s.id}" data-track="Services Scan" data-track-service="${s.id}">${T.check}</a>` : ""}
        <a class="btn btn--line" href="${wa(quoteMsg)}" target="_blank" rel="noopener" data-track="Services WhatsApp" data-track-service="${s.id}">${T.quote}</a>
      </div>
    </div>
    <div class="svc__body">
      <h3 class="mono">${T.who}</h3>
      <p class="svc__who">${esc(c.who)}</p>
      <h3 class="mono">${T.gets}</h3>
      <ul class="svc__gets">${c.gets.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
      <div class="svc__cost">
        <h3 class="mono">${T.cost}</h3>
        ${stats ? `<div class="svc__stats">${stats}</div>` : ""}
        <p>${esc(c.costLine)}</p>
      </div>
      ${proofHref && proofText ? `<a class="link mono svc__proof" href="${proofHref}">${esc(proofText)}</a>` : ""}
    </div>
  </article>`;
  }).join("");

  const rows = FN.SERVICES.filter((s) => s.cost.length).map((s) => {
    const c = s[l];
    return `<tr><th scope="row">${esc(c.problem)}</th><td><b>${esc(s.cost[0][0])}</b> ${esc(c.costText[0])}${cite(s.cost[0][1])}</td><td><a href="#${s.id}">${esc(c.name)}</a></td></tr>`;
  }).join("");

  const jsonld = {
    "@context": "https://schema.org", "@type": "ItemList", name: strip(T.h1),
    itemListElement: FN.SERVICES.map((s, i) => ({
      "@type": "ListItem", position: i + 1,
      item: { "@type": "Service", name: s[l].name, description: s[l].what, url: `${pageUrl("services", l)}#${s.id}`,
        provider: { "@type": "Organization", name: "Marvz Studio", url: SITE },
        ...(s.custom ? {} : { offers: { "@type": "Offer", priceCurrency: "USD", price: usdFrom(s) } }) },
    })),
  };

  return head(l, "services", T.title, T.metaDesc, `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n`) + `<main class="fx">
  <section class="fx-hero">
    <p class="mono case__eyebrow"><span class="dot"></span>${T.eyebrow}</p>
    <h1 class="fx-hero__title">${T.h1}</h1>
    <p class="fx-hero__lead">${T.lead}</p>
    <div class="fx-ctas">
      <a class="btn btn--red" href="${scanUrl}?from=services" data-track="Services Scan" data-track-service="hero">${T.ctaScan}</a>
      <a class="btn btn--line" href="/projects/${l === "es" ? "?lang=es" : ""}#pricing">${T.ctaPricing}</a>
    </div>
    <p class="fx-note">${T.ctaNote}</p>
  </section>

  <nav class="fx-jump mono" aria-label="${T.jump}">${FN.SERVICES.map((s) => `<a href="#${s.id}">${esc(s[l].name)}</a>`).join("")}</nav>
${arts}

  <section class="fx-sec">
    <p class="mono case__eyebrow"><span class="dot"></span>${T.tableEyebrow}</p>
    <h2 class="fx-sec__title">${T.tableTitle}</h2>
    <div class="fx-table-wrap"><table class="fx-table">
      <thead><tr>${T.tableCols.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="fx-note">${T.bundle}</p>
  </section>

  <section class="fx-sec">
    <p class="mono case__eyebrow"><span class="dot"></span>${T.gEyebrow}</p>
    <h2 class="fx-sec__title">${T.gTitle}</h2>
    <ul class="fx-guars">${T.guar.map(([h, p]) => `<li><strong>${h}</strong><span>${p}</span></li>`).join("")}</ul>
    <a class="link mono" href="/projects/${l === "es" ? "?lang=es" : ""}#pricing">${T.gLink}</a>
  </section>

  <section class="case__cta fx-final">
    <div>
      <h2>${T.finalTitle}</h2>
      <p>${T.finalText(PRICES.slots)}</p>
    </div>
    <a class="btn btn--red" href="${scanUrl}?from=services-final" data-track="Services Scan" data-track-service="final">${T.ctaScan}</a>
  </section>

  <section class="fx-sources">
    <h2 class="mono">${T.sources}</h2>
    <ol>${srcKeys.map((k) => `<li id="src-${k}">${S[k].url ? `<a href="${S[k].url}" target="_blank" rel="noopener">${esc(S[k].name)}</a>` : esc(S[k].name)}</li>`).join("")}</ol>
    <p data-price-note>${T.priceNote}</p>
  </section>
</main>
` + foot(l) + `<script src="/funnel/services.js"></script>
</body>
</html>
`;
}

// ---------- Scan page shell ----------
function scanPage(l) {
  const T = FN.SCAN[l], h = FN.HEADLINES.variants[FN.HEADLINES.winner][l];
  return head(l, "scan", T.title, T.metaDesc) + `<main class="fx scan" id="scan">
  <section class="scan__intro" id="scanIntro">
    <p class="mono case__eyebrow"><span class="dot"></span>${T.eyebrow}</p>
    <h1 class="fx-hero__title" id="scanH1">${h}</h1>
    <p class="fx-hero__lead">${T.sub}</p>
    <div class="fx-ctas"><button class="btn btn--red scan__go" type="button" id="scanStart" disabled>${T.start} →</button></div>
    <p class="fx-note">${T.startNote}</p>
    <p class="fx-note scan__why">${T.why}</p>
    <p class="mono scan__proof">${T.proof(PRICES.projects)}</p>
    <noscript><p class="fx-note">${T.noscript} <a href="/projects/#start">marvzstudio.com</a></p></noscript>
  </section>
  <section class="scan__app" id="scanApp" aria-live="polite" hidden></section>
</main>
` + foot(l) + `<script src="/funnel/scan.js"></script>
</body>
</html>
`;
}

for (const l of ["en", "es"]) {
  for (const [base, fn] of [["services", servicesPage], ["scan", scanPage]]) {
    const dir = path.join(ROOT, base, l === "es" ? "es" : "");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), fn(l));
  }
}
console.log(`Wrote funnel/prices.js, services/ and scan/ in English and Spanish (${FN.SERVICES.length} services, ${PRICES.projects} projects).`);
