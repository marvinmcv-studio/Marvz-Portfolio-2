/* Builds the /marvin/ website from marvin/kb.js:
 *   marvin/index.html                 home
 *   marvin/work/index.html            all work, by service
 *   marvin/work/<service>/index.html  websites, stores, ai, apps, systems (case studies)
 *   marvin/process/index.html         how we work, pricing, guarantees, FAQ
 *   marvin/book/index.html            book a call (Google Meet, Zoom or WhatsApp)
 * Run after editing marvin/kb.js:  node scripts/marvin-site.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SITE = "https://marvzstudio.com";
const V = "4"; // bump to bust caches of marvin.css / js

(async () => {
  const KB = await import(path.join(ROOT, "marvin/kb.js"));
  const { CATEGORIES, PROJECTS, PRICING, GUARANTEES, PROCESS, FAQ, CONTACT, wa, img, projectsFor } = KB;

  const lc = (t) => t.replace(/^[A-Z][a-z]/, (m) => m.toLowerCase()); // "Online stores" → "online stores", keeps "AI", "CRMs"
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const WA_HELLO = wa("Hi Marvin, I saw your site and I'd like to talk about a project.");

  /* ---------------- Shared pieces ---------------- */
  const head = ({ title, desc, url, body = "" }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0e0d0d">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Marvz Studio">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..800&family=Fraunces:ital,opsz,wght,SOFT,WONK@1,9..144,400..700,100,1&family=Geist:wght@400..600&family=Geist+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/assets/fx/jump.css?v=${V}">
<link rel="stylesheet" href="/assets/fx/wa-funnel.css?v=${V}">
<link rel="stylesheet" href="/marvin/marvin.css?v=${V}">
<script>document.documentElement.classList.add("js");</script>
</head>
<body${body} data-jump-auto="h1,h2,.h2">
<a class="skip" href="#main">Skip to content</a>
`;

  const navLink = (href, label, cur) => `<a href="${href}"${cur === href ? ' aria-current="page"' : ""}>${label}</a>`;
  const nav = (cur = "") => `
<header class="nav" id="nav">
  <a class="nav__brand" href="/marvin/" aria-label="Marvin · Marvz Studio, home"><span class="nav__mark" aria-hidden="true">${miniFace()}</span>Marvin<span class="nav__studio">/ Marvz Studio</span></a>
  <nav class="nav__links" aria-label="Main">
    <div class="nav__drop">
      <a href="/marvin/work/"${cur.startsWith("/marvin/work/") ? ' aria-current="page"' : ""}>Work <span aria-hidden="true">▾</span></a>
      <div class="nav__menu">
        ${CATEGORIES.map((c) => `<a href="${c.path}"><span>${esc(c.tab)}</span><small>${esc(c.outcome)}</small></a>`).join("\n        ")}
      </div>
    </div>
    ${navLink("/marvin/process/", "How it works", cur)}
    ${navLink("/marvin/process/#pricing", "Pricing", "")}
    <a href="/projects/">Projects</a>
  </nav>
  <div class="nav__cta">
    <a class="btn btn--line btn--sm hide-md" href="${WA_HELLO}" target="_blank" rel="noopener">WhatsApp</a>
    <a class="btn btn--red btn--sm" href="/marvin/book/" data-track="nav-book"><span>Book a call</span></a>
    <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="sheet"><i></i><i></i></button>
  </div>
</header>
<div class="sheet" id="sheet" hidden>
  <nav aria-label="Mobile">
    <a href="/marvin/">Home</a>
    ${CATEGORIES.map((c) => `<a href="${c.path}">${esc(c.tab)}</a>`).join("\n    ")}
    <a href="/marvin/process/">How it works</a>
    <a href="/marvin/process/#pricing">Pricing</a>
    <a href="/projects/">Projects</a>
  </nav>
  <div class="sheet__cta">
    <a class="btn btn--red" href="/marvin/book/">Book a free call</a>
    <a class="btn btn--line" href="${WA_HELLO}" target="_blank" rel="noopener">WhatsApp me</a>
  </div>
</div>
`;

  const ctaBand = (title = "Your turn.", sub = "Book a free 20-minute call. You'll leave with a plan to get more customers from your website, even if we never work together.") => `
<section class="band" aria-label="Book a call">
  <p class="kicker"><span class="dot"></span>${PRICING.slots} new projects a month</p>
  <h2 class="band__title">${title}</h2>
  <p class="band__sub">${sub}</p>
  <div class="band__ctas">
    <a class="btn btn--red btn--lg" href="/marvin/book/">Book a free call <span class="btn__arrow">→</span></a>
    <a class="btn btn--line btn--lg" href="${WA_HELLO}" target="_blank" rel="noopener">WhatsApp me</a>
  </div>
  <p class="band__fine mono">Google Meet · Zoom · WhatsApp · English or Spanish</p>
</section>`;

  const footer = () => `
<footer class="foot">
  <div class="foot__grid">
    <div>
      <p class="foot__brand">Marvin <span>/ Marvz Studio</span></p>
      <p class="foot__line">Websites, stores, apps, systems and AI that pay for themselves. Built in Santa Cruz, Bolivia, for businesses everywhere.</p>
    </div>
    <nav aria-label="Services"><p class="mono">Work</p>${CATEGORIES.map((c) => `<a href="${c.path}">${esc(c.tab)}</a>`).join("")}</nav>
    <nav aria-label="Studio"><p class="mono">Studio</p><a href="/marvin/process/">How it works</a><a href="/marvin/process/#pricing">Pricing</a><a href="/marvin/book/">Book a call</a><a href="/scan/?from=marvin">Free leak scan</a><a href="/projects/">Projects canvas</a><a href="/">Marvz Studio home</a></nav>
    <nav aria-label="Contact"><p class="mono">Talk</p><a href="${WA_HELLO}" target="_blank" rel="noopener">WhatsApp</a><a href="/marvin/book/">Google Meet / Zoom</a><a href="https://github.com/marvinmcv-svg" target="_blank" rel="noopener">GitHub</a><a href="/terms/">Terms</a></nav>
  </div>
  <div class="foot__big" aria-hidden="true">MARVIN</div>
  <div class="foot__row mono"><span>© <span data-year>2026</span> Marvz Studio</span><span>All designs are mine. Some are live client work, some are concept work. <a href="/terms/">Terms</a></span></div>
</footer>
`;

  const tail = (scripts = "") => `
<div class="rx" id="rx" data-state="closed">
  <button class="rx__fab" id="rxFab" aria-controls="rxPanel" aria-expanded="false">
    <span class="rx__face" aria-hidden="true">${miniFace()}</span>
    <span class="rx__fabtxt"><b>Ask my AI receptionist</b><small><i class="pulse"></i>Prices, projects, timelines</small></span>
  </button>
  <section class="rx__panel" id="rxPanel" role="dialog" aria-modal="false" aria-label="AI receptionist" hidden>
    <header class="rx__head">
      <span class="rx__face" aria-hidden="true">${miniFace()}</span>
      <div><b>Marvin's AI receptionist</b><small><i class="pulse"></i>Online · replies in seconds</small></div>
      <button class="rx__close" id="rxClose" aria-label="Close chat">×</button>
    </header>
    <div class="rx__log" id="rxLog" aria-live="polite"></div>
    <div class="rx__chips" id="rxChips"></div>
    <form class="rx__form" id="rxForm" autocomplete="off">
      <label class="sr" for="rxInput">Your question</label>
      <input id="rxInput" name="q" maxlength="600" placeholder="Ask about prices, projects, timelines…" enterkeyhint="send">
      <button aria-label="Send">↑</button>
    </form>
    <div class="rx__foot mono"><a href="/marvin/book/">Book a call</a><a href="${WA_HELLO}" target="_blank" rel="noopener">WhatsApp Marvin</a></div>
  </section>
</div>
<script type="module" src="/marvin/site.js?v=${V}"></script>
<script src="/assets/fx/jump.js?v=${V}" defer></script>
<script src="/assets/fx/wa-funnel.js?v=${V}" defer></script>
<script src="/assets/fx/tilt.js?v=${V}" defer></script>
${scripts}
</body>
</html>
`;

  /* ---------------- Character (SVG) ---------------- */
  // A friendly, Pixar-style character: big eyes that follow the pointer, blinks, breathes.
  function face({ id = "hero", look = "front", hoodie = "#1d1a1a" } = {}) {
    const down = look === "down";
    return `<svg class="toon toon--${id}" viewBox="0 0 400 480" role="img" aria-label="Illustrated Marvin" data-toon>
  <defs>
    <radialGradient id="${id}-skin" cx=".45" cy=".38" r=".75"><stop offset="0" stop-color="#e7b38c"/><stop offset=".65" stop-color="#cf9067"/><stop offset="1" stop-color="#a9694a"/></radialGradient>
    <linearGradient id="${id}-hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a22"/><stop offset="1" stop-color="#16100d"/></linearGradient>
    <linearGradient id="${id}-hood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hoodie}"/><stop offset="1" stop-color="#0b0a0a"/></linearGradient>
    <radialGradient id="${id}-iris" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#8a5a33"/><stop offset=".7" stop-color="#4b2c17"/><stop offset="1" stop-color="#2a170b"/></radialGradient>
    <clipPath id="${id}-eyeL"><ellipse cx="160" cy="232" rx="27" ry="31"/></clipPath>
    <clipPath id="${id}-eyeR"><ellipse cx="240" cy="232" rx="27" ry="31"/></clipPath>
  </defs>
  <g class="toon__body">
    <path d="M44 480c8-74 62-112 156-112s148 38 156 112z" fill="url(#${id}-hood)"/>
    <path d="M150 372c14 20 32 30 50 30s36-10 50-30" fill="none" stroke="#2b2626" stroke-width="10" stroke-linecap="round"/>
    <path d="M110 404c-6 22-8 46-6 76M290 404c6 22 8 46 6 76" stroke="#2b2626" stroke-width="4" fill="none" opacity=".7"/>
    <rect x="168" y="300" width="64" height="80" rx="26" fill="#b87a55"/>
    <path d="M120 388c0-46 36-70 80-70s80 24 80 70" fill="none" stroke="#ff3831" stroke-width="12" stroke-linecap="round" opacity=".95"/>
    <rect x="102" y="382" width="34" height="46" rx="14" fill="#ff3831"/><rect x="264" y="382" width="34" height="46" rx="14" fill="#ff3831"/>
  </g>
  <g class="toon__head">
    <path d="M94 214c-12-86 36-136 110-136 76 0 122 50 108 136-6-24-16-40-30-50H124c-14 10-24 26-30 50z" fill="url(#${id}-hair)"/>
    <ellipse cx="108" cy="240" rx="20" ry="28" fill="#c4825b"/><ellipse cx="292" cy="240" rx="20" ry="28" fill="#c4825b"/>
    <path d="M200 104c66 0 104 46 104 116 0 74-44 128-104 128S96 294 96 220c0-70 38-116 104-116z" fill="url(#${id}-skin)"/>
    <ellipse cx="146" cy="278" rx="20" ry="12" fill="#ff6a5c" opacity=".28"/><ellipse cx="254" cy="278" rx="20" ry="12" fill="#ff6a5c" opacity=".28"/>
    <path class="toon__hair" d="M98 214c-6-74 40-118 106-118 62 0 104 40 104 112-10-28-30-48-58-54-6 14-22 22-40 22 10-8 12-18 8-26-30 18-72 22-100 14-8 14-14 30-20 50z" fill="url(#${id}-hair)"/>
    <path d="M150 128c22-14 62-18 92-6M236 150c10-8 12-18 8-26" stroke="#6a4c3c" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>
    <g class="toon__brows">
      <rect class="toon__brow" x="132" y="${down ? 196 : 186}" width="50" height="11" rx="5.5" fill="#22160f" transform="rotate(-6 157 191)"/>
      <rect class="toon__brow" x="218" y="${down ? 196 : 186}" width="50" height="11" rx="5.5" fill="#22160f" transform="rotate(6 243 191)"/>
    </g>
    <g class="toon__eyes">
      <ellipse cx="160" cy="232" rx="27" ry="31" fill="#fffef6"/><ellipse cx="240" cy="232" rx="27" ry="31" fill="#fffef6"/>
      <g clip-path="url(#${id}-eyeL)"><g class="toon__pupil" data-eye="L"${down ? ' transform="translate(0 10)"' : ""}><circle cx="160" cy="234" r="16" fill="url(#${id}-iris)"/><circle cx="160" cy="234" r="8" fill="#0c0705"/><circle cx="166" cy="227" r="5" fill="#fff"/><circle cx="155" cy="240" r="2.2" fill="#fff" opacity=".8"/></g></g>
      <g clip-path="url(#${id}-eyeR)"><g class="toon__pupil" data-eye="R"${down ? ' transform="translate(0 10)"' : ""}><circle cx="240" cy="234" r="16" fill="url(#${id}-iris)"/><circle cx="240" cy="234" r="8" fill="#0c0705"/><circle cx="246" cy="227" r="5" fill="#fff"/><circle cx="235" cy="240" r="2.2" fill="#fff" opacity=".8"/></g></g>
      <g class="toon__lids"><ellipse class="toon__lid" cx="160" cy="232" rx="29" ry="33" fill="#c98a62"/><ellipse class="toon__lid" cx="240" cy="232" rx="29" ry="33" fill="#c98a62"/></g>
      <path d="M133 222c8-16 46-16 54 0M213 222c8-16 46-16 54 0" stroke="#22160f" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>
    </g>
    <path d="M196 252c-6 14-8 24 0 28 6 3 12 2 16-1" fill="none" stroke="#9b5d3d" stroke-width="5" stroke-linecap="round"/>
    <g class="toon__mouth">
      <path d="M164 298c18 22 54 22 72 0-8 30-64 30-72 0z" fill="#5b1d16"/>
      <path d="M170 299c16 8 44 8 60 0l-2 8c-18 6-38 6-56 0z" fill="#fff"/>
      <path d="M182 318c10 4 26 4 36 0" stroke="#ff7b6b" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>
    </g>
    <path d="M128 314c18 40 52 52 72 52s54-12 72-52" fill="none" stroke="#2a1b14" stroke-width="3" opacity=".18"/>
  </g>
</svg>`;
  }
  function miniFace() {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#ff3831"/><path d="M32 13c13 0 20 8 20 21 0 13-9 22-20 22S12 47 12 34c0-13 7-21 20-21z" fill="#d9996f"/><path d="M12 33c-2-15 6-24 20-24 12 0 20 6 21 17-3-5-7-8-12-9-7 3-15 3-22 1-4 3-6 9-7 15z" fill="#21160f"/><ellipse cx="25" cy="35" rx="4.6" ry="5.4" fill="#fff"/><ellipse cx="39" cy="35" rx="4.6" ry="5.4" fill="#fff"/><circle cx="25.5" cy="36" r="2.8" fill="#2a170b"/><circle cx="39.5" cy="36" r="2.8" fill="#2a170b"/><path d="M26 45c4 4 8 4 12 0" stroke="#5b1d16" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
  }

  /* ---------------- Cards ---------------- */
  const browser = (slug, name, size = "sm", eager = false) => `<div class="shot"><div class="shot__bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(PROJECTS[slug].url.replace(/^https?:\/\//, "").replace(/\/.*$/, ""))}</span></div><img ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" src="${img(slug, size)}" srcset="${img(slug, "sm")} 800w, ${img(slug, "")} 1440w" sizes="(max-width: 760px) 92vw, 46vw" width="800" height="500" alt="${esc(name)}: the live site"></div>`;

  const workCard = (slug, cat) => {
    const p = PROJECTS[slug];
    return `<a class="wcard tilt" href="${cat.path}#${slug}" data-cursor="Read">
      ${browser(slug, p.name)}
      <div class="wcard__meta"><span class="mono">${esc(p.sector)}</span><h3>${esc(p.name)}</h3><p>${esc(p.result)}</p></div>
    </a>`;
  };

  /* ================================================================ */
  /* HOME                                                              */
  /* ================================================================ */
  const ROT1 = ["websites", "online stores", "AI automations", "chatbots", "AI receptionists", "mobile apps", "CRMs", "ERPs", "booking systems"];
  const ROT2 = ["sell.", "convert.", "think.", "book.", "scale.", "never sleep.", "get paid.", "grow."];

  const home = () => head({
    title: "Marvin · Websites, stores, apps & AI that sell · Marvz Studio",
    desc: "Marvin designs and builds websites, online stores, AI receptionists, chatbots, automations, mobile apps, CRMs and ERPs that pay for themselves. 50 live projects. Book a free call.",
    url: "/marvin/", body: ' class="home"',
  }) + `
<div class="pre" id="pre" aria-hidden="true"><div class="pre__name"><span>Marvin</span></div><div class="pre__bar"><i id="preBar"></i></div></div>
<div class="cursor" id="cursor" aria-hidden="true"><span class="cursor__label" id="cursorLabel"></span></div>
<canvas class="field" id="field" aria-hidden="true"></canvas>
<div class="grain" aria-hidden="true"></div>
<div class="progress" aria-hidden="true"><i id="progress"></i></div>
<div class="peek" id="peek" aria-hidden="true"><div class="peek__inner" id="peekInner"></div></div>
${nav("/marvin/")}
<main id="main">

<section class="hero" id="top">
  <div class="hero__eyebrow mono">
    <span><i class="pulse"></i>Taking ${PRICING.slots} new projects this month</span>
    <span class="hide-sm">Santa Cruz, Bolivia → clients worldwide</span>
  </div>

  <div class="hero__copy">
    <h1 class="hero__title">
      <span class="hero__name" data-split>Marvin</span>
      <span class="hero__line hero__line--a"><span class="hero__verb">builds</span> <span class="rot rot--a" id="rotA" data-rot="${esc(JSON.stringify(ROT1))}" aria-hidden="true"><span class="rot__w">${ROT1[0]}</span></span></span>
      <span class="hero__line hero__line--b"><span class="hero__verb">that</span> <span class="rot rot--b" id="rotB" data-rot="${esc(JSON.stringify(ROT2))}" aria-hidden="true"><span class="rot__w">${ROT2[0]}</span></span></span>
      <span class="sr">Marvin builds websites, online stores, AI automations, chatbots, AI receptionists, mobile apps, CRMs and ERPs that sell.</span>
    </h1>
    <p class="hero__lead">Most websites cost you money. Slow pages, unanswered messages, carts nobody finishes. I build the kind that pays for itself: it answers customers in seconds, books them and takes their money, even at 3 a.m. <b>50 live projects. One person, start to finish.</b></p>
    <div class="hero__ctas">
      <a class="btn btn--red btn--lg magnetic" href="/marvin/book/" data-cursor="Book" data-track="hero-book">Book a free 20-min call <span class="btn__arrow">→</span></a>
      <a class="btn btn--line btn--lg magnetic" href="#work" data-cursor="Scroll">See the work</a>
    </div>
    <ul class="hero__proof mono" aria-label="Highlights">
      <li><b>50</b> live projects</li><li><b>7</b> AI assistants shipped</li><li><b>2–5</b> weeks to launch</li>
    </ul>
  </div>

  <figure class="avatar" id="avatar" data-cursor="Hi!">
    <div class="avatar__halo" aria-hidden="true"></div>
    <div class="avatar__frame">
      ${face({ id: "hero" })}
      <img class="avatar__photo" src="/assets/marvin.jpg" alt="Marvin" width="800" height="1000" onerror="this.remove()" onload="this.closest('.avatar').classList.add('has-photo')">
    </div>
    <div class="avatar__chip chip--a mono"><i></i>New order · Hattori</div>
    <div class="avatar__chip chip--b mono"><i></i>Booking confirmed ✓</div>
    <div class="avatar__chip chip--c mono"><i></i>AI replied in 3 s</div>
    <figcaption class="sr">An illustrated Marvin whose eyes follow your cursor.</figcaption>
  </figure>
</section>

<section class="marquees" aria-label="What I build">
  <div class="marquee" data-speed="1"><div class="marquee__track">${["Websites", "Online stores", "AI receptionists", "Chatbots", "AI automations", "Mobile apps", "CRMs", "ERPs", "Booking systems", "WhatsApp ordering"].map((w, i) => `<span>${i % 2 ? `<em>${w}</em>` : w}</span><i>✦</i>`).join("")}</div></div>
</section>

<section class="manifesto" id="manifesto">
  <p class="kicker"><span class="dot"></span>Here's the deal</p>
  <p class="manifesto__text" data-words>You don't need a prettier website. You need more customers. Every slow page, every unanswered message and every confusing checkout is money walking to your competitor. I find where it leaks, then build the thing that plugs it. Then I put an AI on it that works the night shift for free.</p>
</section>

<section class="stats" aria-label="In numbers">
  <div class="stat"><span class="stat__num"><b data-count="50">50</b></span><span class="mono">Live websites &amp; apps</span></div>
  <div class="stat"><span class="stat__num"><b data-count="7">7</b></span><span class="mono">AI assistants answering right now</span></div>
  <div class="stat"><span class="stat__num"><b data-count="20">20</b>+</span><span class="mono">Industries</span></div>
  <div class="stat"><span class="stat__num">0<b class="pct">%</b></span><span class="mono">Commission on your sales</span></div>
</section>

<section class="work" id="work">
  <div class="sec-head">
    <p class="kicker"><span class="dot"></span>Selected work · pick what you need</p>
    <h2 class="h2">Proof, <em>not promises.</em></h2>
  </div>
  <div class="tabs" role="tablist" aria-label="Type of work">
    ${CATEGORIES.map((c, i) => `<button class="tab" role="tab" id="tab-${c.id}" aria-controls="panel-${c.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${c.id}">${esc(c.tab)}<sup>${c.projects.length}</sup></button>`).join("\n    ")}
    <span class="tabs__ink" aria-hidden="true"></span>
  </div>
  ${CATEGORIES.map((c, i) => `
  <div class="tabpanel" role="tabpanel" id="panel-${c.id}" aria-labelledby="tab-${c.id}"${i ? " hidden" : ""}>
    <div class="tabpanel__intro"><p>${esc(c.pitch)}</p><a class="link-u mono" href="${c.path}">Every ${esc(lc(c.tab))} project, with the problem and the fix →</a></div>
    <div class="wgrid">
      ${c.projects.slice(0, 4).map((s) => workCard(s, c)).join("\n      ")}
    </div>
  </div>`).join("")}
</section>

<section class="services" id="services">
  <div class="sec-head">
    <p class="kicker"><span class="dot"></span>What I build</p>
    <h2 class="h2">Five ways to <em>make more money.</em></h2>
  </div>
  <ol class="svc" id="svc">
    ${CATEGORIES.map((c, i) => `<li class="svc__row" data-img="${img(c.projects[0], "sm")}">
      <a href="${c.path}" class="svc__link">
        <span class="svc__n mono">0${i + 1}</span>
        <span class="svc__t">${esc(c.title.split(",")[0].split(" & ")[0])}</span>
        <span class="svc__d">${esc(c.outcome)} <span class="svc__price">${esc(c.price)}</span></span>
        <img class="svc__thumb" loading="lazy" src="${img(c.projects[0], "xs")}" alt="" width="480" height="300">
        <span class="svc__arrow" aria-hidden="true">↗</span>
      </a>
    </li>`).join("\n    ")}
  </ol>
</section>

<section class="ai" id="ai">
  <div class="ai__glow" aria-hidden="true"></div>
  <div class="sec-head">
    <p class="kicker"><span class="dot"></span>The AI part</p>
    <h2 class="h2">Your best employee <em>never sleeps.</em></h2>
    <p class="sec-lead">It's 3 a.m. You're asleep. Your AI receptionist just answered a price question, booked a table and sent a warm lead to your WhatsApp. It knows your menu, your rooms, your catalog. It speaks your customer's language. It costs less than a day of a salary, per month.</p>
  </div>
  <div class="ai__grid">
    <div class="grind" id="grind" aria-label="Animated scene: Marvin's AI working through the night">
      <div class="grind__sky" aria-hidden="true"><span class="grind__moon"></span><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="grind__clock mono" aria-hidden="true"><span id="grindClock">03:00</span> <small>AM</small></div>
      <div class="grind__toon">${face({ id: "grind", look: "down", hoodie: "#2a2323" })}</div>
      <div class="grind__desk" aria-hidden="true">
        <div class="grind__laptop"><div class="grind__screen"><i></i><i></i><i></i><i></i></div></div>
        <div class="grind__hands"><i></i><i></i></div>
        <div class="grind__mug"><span></span><span></span><span></span></div>
      </div>
      <ul class="grind__feed mono" id="grindFeed" aria-hidden="true"></ul>
    </div>
    <div class="chat" id="chat" aria-label="Example conversation with an AI receptionist">
      <div class="chat__top"><span class="chat__dots"><i></i><i></i><i></i></span><span class="mono">AI receptionist</span><span class="chat__live mono"><i class="pulse"></i>live</span></div>
      <div class="chat__body" id="chatBody"></div>
      <div class="chat__input mono"><span id="chatTyping">Ask anything…</span><span class="caret"></span></div>
    </div>
  </div>
  <ul class="ai__list">
    ${[["HattorIA", "takes Nikkei orders straight to the kitchen's WhatsApp", "hattori"], ["Kleber", "answers Apple buyers from the live catalog", "bencar"], ["Rosar-IA", "runs the concierge desk for four hotels", "hoteles-rosario"], ["Marvin", "knows every animal at Haciendas Urucú", "haciendas-urucu"], ["Pollit-IA", "routes chicken orders to the right branch", "chickens-kingdom"]].map(([n, d, s]) => `<li><a href="/marvin/work/ai/#${s}"><b>${n}</b><span>${d}</span><i aria-hidden="true">→</i></a></li>`).join("")}
  </ul>
  <div class="ai__cta"><a class="btn btn--red btn--lg" href="/marvin/work/ai/">See the AI receptionists <span class="btn__arrow">→</span></a><button class="btn btn--line btn--lg" type="button" data-open-rx>Try mine now</button></div>
</section>

<section class="process" id="process">
  <div class="sec-head">
    <p class="kicker"><span class="dot"></span>How it works</p>
    <h2 class="h2">From first call <em>to launch day.</em></h2>
  </div>
  <div class="stack">
    ${PROCESS.map((s, i) => `<article class="step" style="--i:${i}">
      <span class="step__n">${s.n}</span>
      <div class="step__body"><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p><p class="step__you"><b>Your part:</b> ${esc(s.you)}</p></div>
      <span class="mono step__t">${esc(s.time)}</span>
    </article>`).join("\n    ")}
  </div>
  <div class="process__more"><a class="link-u mono" href="/marvin/process/">The full process, prices and guarantees →</a></div>
</section>

<section class="offer" id="offer">
  <div class="sec-head">
    <p class="kicker"><span class="dot"></span>The risk is on me</p>
    <h2 class="h2">If it doesn't work, <em>I fix it free.</em></h2>
  </div>
  <div class="offer__grid">
    ${GUARANTEES.map(([t, d], i) => `<div class="guar"><span class="guar__n mono">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("\n    ")}
  </div>
  <div class="offer__prices">
    ${PRICING.packages.map((p) => `<div class="pkg"><span class="mono">${esc(p.weeks)}</span><h3>${esc(p.name)}</h3><p class="pkg__price">${esc(p.price)}</p><p>${esc(p.for)}</p></div>`).join("\n    ")}
    <div class="pkg pkg--custom"><span class="mono">Fixed quote</span><h3>Apps, CRMs &amp; ERPs</h3><p class="pkg__price">20-min call</p><p>Scoped together. One fixed price before any work starts.</p></div>
  </div>
  <p class="offer__fine mono">${esc(PRICING.payment)} <a class="link-u" href="/marvin/process/#pricing">Full pricing →</a></p>
</section>

<section class="wall" aria-label="All projects">
  <div class="wall__title"><h2 class="h2 h2--center">Fifty projects. <em>One standard.</em></h2></div>
  <div class="wall__cols" id="wallCols"></div>
</section>

${ctaBand("Let's build something <em>that pays for itself.</em>")}
</main>
${footer()}
<script src="/marvin/vendor/gsap.min.js" defer></script>
<script src="/marvin/vendor/ScrollTrigger.min.js" defer></script>
<script src="/marvin/vendor/lenis.min.js" defer></script>
${tail(`<script src="/marvin/marvin.js?v=${V}" defer></script>`)}`;

  /* ================================================================ */
  /* CATEGORY PAGES                                                    */
  /* ================================================================ */
  const otherCats = (id) => `<nav class="pills" aria-label="Other services">${CATEGORIES.map((c) => `<a class="pill${c.id === id ? " is-on" : ""}" href="${c.path}"${c.id === id ? ' aria-current="page"' : ""}>${esc(c.tab)}</a>`).join("")}</nav>`;

  const caseBlock = (slug, cat, i) => {
    const p = PROJECTS[slug];
    const bookHref = `/marvin/book/?topic=${cat.id}&ref=${slug}`;
    return `
<article class="case reveal" id="${slug}">
  <div class="case__media">
    <a class="tilt" href="${p.url}" target="_blank" rel="noopener" aria-label="Open the live ${esc(p.name)} site">${browser(slug, p.name, "sm", i === 0)}</a>
    <div class="case__links mono"><a class="link-u" href="${p.url}" target="_blank" rel="noopener">Visit live site ↗</a>${p.caseUrl ? `<a class="link-u" href="${p.caseUrl}">Full case study →</a>` : ""}</div>
  </div>
  <div class="case__body">
    <span class="mono case__n">${String(i + 1).padStart(2, "0")} · ${esc(p.sector)}</span>
    <h2 class="case__title">${esc(p.name)}</h2>
    <ul class="tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    <div class="case__block"><h3 class="mono"><span class="dot"></span>The problem</h3><p>${esc(p.problem)}</p></div>
    <div class="case__block"><h3 class="mono"><span class="dot dot--g"></span>How I fixed it</h3><p>${esc(p.fix)}</p></div>
    <div class="case__block"><h3 class="mono"><span class="dot dot--c"></span>The steps</h3><ol class="steps">${p.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol></div>
    <p class="case__result"><span class="mono">Result</span>${esc(p.result)}</p>
    <a class="btn btn--red" href="${bookHref}">I want one like this <span class="btn__arrow">→</span></a>
  </div>
</article>`;
  };

  const catPage = (c) => head({
    title: `${c.title} by Marvin · Marvz Studio`,
    desc: `${c.outcome} ${c.pitch}`.slice(0, 300),
    url: c.path, body: ` class="sub sub--${c.id}"`,
  }) + `${nav(c.path)}
<main id="main">
<section class="phero">
  <nav class="crumbs mono" aria-label="Breadcrumb"><a href="/marvin/">Home</a><span>/</span><a href="/marvin/work/">Work</a><span>/</span><span aria-current="page">${esc(c.tab)}</span></nav>
  <h1 class="phero__title">${esc(c.title)} <em>${esc(c.em)}</em></h1>
  <p class="phero__lead">${esc(c.pitch)}</p>
  <div class="phero__ctas">
    <a class="btn btn--red btn--lg" href="/marvin/book/?topic=${c.id}">Book a free call <span class="btn__arrow">→</span></a>
    <button class="btn btn--line btn--lg" type="button" data-open-rx data-ask="How much would ${esc(lc(c.tab))} cost for my business?">Ask my AI the price</button>
  </div>
  <dl class="facts">
    <div><dt class="mono">The outcome</dt><dd>${esc(c.outcome)}</dd></div>
    <div><dt class="mono">Investment</dt><dd>${esc(c.price)}</dd></div>
    <div><dt class="mono">Timeline</dt><dd>${esc(c.time)}</dd></div>
  </dl>
</section>
${otherCats(c.id)}
<section class="gets">
  <h2 class="h3">What you get</h2>
  <ul>${c.gets.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
</section>
<section class="cases" aria-label="Projects">
  <div class="sec-head"><p class="kicker"><span class="dot"></span>${c.projects.length} live projects</p><h2 class="h2">The problem. <em>The fix.</em> The steps.</h2></div>
  ${c.projects.map((s, i) => caseBlock(s, c, i)).join("")}
</section>
<section class="mini-process">
  <div class="sec-head"><p class="kicker"><span class="dot"></span>How we'd do yours</p><h2 class="h2">Five steps. <em>No surprises.</em></h2></div>
  <ol class="mp">${PROCESS.map((s) => `<li><span class="mono">${s.n} · ${esc(s.time)}</span><b>${esc(s.t)}</b><p>${esc(s.d)}</p></li>`).join("")}</ol>
  <a class="link-u mono" href="/marvin/process/">How it works, in detail →</a>
</section>
${ctaBand(`Want ${esc(lc(c.tab))} <em>like these?</em>`)}
</main>
${footer()}${tail()}`;

  /* ================================================================ */
  /* ALL WORK                                                          */
  /* ================================================================ */
  const workPage = () => head({
    title: "Work · Websites, stores, AI, apps and systems by Marvin",
    desc: "Live projects by Marvin, sorted by what they do: websites, online stores, AI receptionists and chatbots, mobile apps, CRMs and ERPs. Each with the problem, the fix and the steps.",
    url: "/marvin/work/", body: ' class="sub"',
  }) + `${nav("/marvin/work/")}
<main id="main">
<section class="phero">
  <nav class="crumbs mono" aria-label="Breadcrumb"><a href="/marvin/">Home</a><span>/</span><span aria-current="page">Work</span></nav>
  <h1 class="phero__title">Pick your problem. <em>See how I solved it.</em></h1>
  <p class="phero__lead">Every project below is live. Open it on your phone. Then read what was broken, what I built and how, step by step.</p>
</section>
<section class="river" aria-hidden="true">
  ${[0, 1].map((r) => `<div class="river__row${r ? " river__row--rev" : ""}"><div class="river__track">${Object.keys(PROJECTS).filter((_, i) => i % 2 === r).concat(Object.keys(PROJECTS).filter((_, i) => i % 2 === r)).map((s) => `<img loading="lazy" decoding="async" src="${img(s, "xs")}" alt="" width="480" height="300">`).join("")}</div></div>`).join("")}
</section>
${CATEGORIES.map((c) => `
<section class="wsec reveal">
  <div class="wsec__head"><div><p class="kicker"><span class="dot"></span>${esc(c.outcome)}</p><h2 class="h2">${esc(c.title)} <em>${esc(c.em)}</em></h2></div><a class="btn btn--line" href="${c.path}">See all ${c.projects.length} <span class="btn__arrow">→</span></a></div>
  <div class="wgrid wgrid--3">${c.projects.slice(0, 3).map((s) => workCard(s, c)).join("")}</div>
</section>`).join("")}
${ctaBand()}
</main>
${footer()}${tail()}`;

  /* ================================================================ */
  /* PROCESS                                                           */
  /* ================================================================ */
  const processPage = () => head({
    title: "How it works, pricing & guarantees · Marvin",
    desc: "How Marvin works: a free 20-minute call, a fixed price in 48 hours, a design you can click, then build, launch and grow. Prices from US$2,900, with three guarantees.",
    url: "/marvin/process/", body: ' class="sub"',
  }) + `${nav("/marvin/process/")}
<main id="main">
<section class="phero">
  <nav class="crumbs mono" aria-label="Breadcrumb"><a href="/marvin/">Home</a><span>/</span><span aria-current="page">How it works</span></nav>
  <h1 class="phero__title">No jargon. No hourly surprises. <em>Here's exactly how it goes.</em></h1>
  <p class="phero__lead">Most agencies make the process feel complicated so the price feels justified. Mine is five steps. You'll always know what's happening, what it costs and what I need from you.</p>
</section>
<section class="timeline" aria-label="The process">
  ${PROCESS.map((s) => `<article class="tl reveal"><span class="tl__n">${s.n}</span><div><span class="mono">${esc(s.time)}</span><h2>${esc(s.t)}</h2><p>${esc(s.d)}</p><p class="tl__you"><b>Your part:</b> ${esc(s.you)}</p></div></article>`).join("\n  ")}
</section>
<section class="learn">
  <div class="sec-head"><p class="kicker"><span class="dot"></span>Before you hire anyone</p><h2 class="h2">Three things <em>nobody tells you.</em></h2></div>
  <div class="learn__grid">
    <div class="reveal"><h3>A pretty site isn't a profitable one.</h3><p>Visitors decide in about three seconds whether to stay. Speed, one clear message and one obvious next step beat any animation. I design the money path first, then make it beautiful.</p></div>
    <div class="reveal"><h3>Speed of reply is the sale.</h3><p>The business that answers first usually wins the customer. That's why every build can come with an AI receptionist: it answers in seconds and hands you the warm ones.</p></div>
    <div class="reveal"><h3>Own your customers.</h3><p>Marketplaces and delivery apps rent you customers and keep a cut of every sale. A store and a customer list you own pay you back every month, forever.</p></div>
  </div>
</section>
<section class="offer" id="pricing">
  <div class="sec-head"><p class="kicker"><span class="dot"></span>Pricing</p><h2 class="h2">One fixed price. <em>Agreed before I start.</em></h2></div>
  <div class="offer__prices offer__prices--full">
    ${PRICING.packages.map((p, i) => `<div class="pkg${i === 1 ? " pkg--hot" : ""}">${i === 1 ? '<span class="pkg__badge mono">Best value</span>' : ""}<span class="mono">${esc(p.weeks)}</span><h3>${esc(p.name)}</h3><p class="pkg__price">${esc(p.price)}</p><p class="pkg__for">${esc(p.for)}</p><ul>${p.includes.split(/, (?![^(]*\))/).map((x) => `<li>${esc(x.replace(/^Everything in/, "Everything in"))}</li>`).join("")}</ul><a class="btn ${i === 1 ? "btn--red" : "btn--line"}" href="/marvin/book/?topic=${["websites", "stores", "websites"][i]}&plan=${encodeURIComponent(p.name)}">Book a call</a></div>`).join("\n    ")}
  </div>
  <div class="addons">
    <div><h3 class="h3">Add-ons</h3><table>${PRICING.addons.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</table></div>
    <div><h3 class="h3">Care plans</h3><table>${PRICING.care.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</table><p class="addons__note">${esc(PRICING.custom)}</p><p class="addons__note">${esc(PRICING.payment)} ${esc(PRICING.note)}</p></div>
  </div>
  <div class="offer__grid">
    ${GUARANTEES.map(([t, d], i) => `<div class="guar"><span class="guar__n mono">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("\n    ")}
  </div>
</section>
<section class="faq">
  <div class="sec-head"><p class="kicker"><span class="dot"></span>Questions</p><h2 class="h2">Straight <em>answers.</em></h2></div>
  ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n  ")}
</section>
<section class="wafsec" id="quote" aria-labelledby="wafTitle">
  <div class="wafsec__intro">
    <p class="kicker"><span class="dot"></span>4 steps · about a minute</p>
    <h2 class="h2" id="wafTitle">Get your price <em>on WhatsApp.</em></h2>
    <p>Answer four quick questions. WhatsApp opens with your brief already written, so you just press send. I reply with a fixed price and a launch date.</p>
    <p class="wafsec__alt">Rather talk? <a href="/marvin/book/">Book a free 20-minute call</a>.</p>
  </div>
  <div data-wa-funnel data-source="pricing"></div>
</section>
${ctaBand()}
</main>
${footer()}${tail()}`;

  /* ================================================================ */
  /* BOOK                                                              */
  /* ================================================================ */
  const bookPage = () => head({
    title: "Book a free call with Marvin · Google Meet, Zoom or WhatsApp",
    desc: "Book a free 20-minute call with Marvin on Google Meet, Zoom or WhatsApp. Pick a time in your own time zone. You'll leave with a plan.",
    url: "/marvin/book/", body: ' class="sub sub--book"',
  }) + `${nav("/marvin/book/")}
<main id="main">
<section class="book">
  <div class="book__pitch">
    <nav class="crumbs mono" aria-label="Breadcrumb"><a href="/marvin/">Home</a><span>/</span><span aria-current="page">Book a call</span></nav>
    <h1 class="phero__title">Book a free <em>20-minute call.</em></h1>
    <p class="phero__lead">No pitch deck. No pressure. We look at your business together and you leave with:</p>
    <ol class="book__gets">
      <li><b>Where you're losing customers</b> right now, and roughly what it costs you.</li>
      <li><b>What I'd build first</b> to fix it: site, store, AI, app or system.</li>
      <li><b>A fixed price and a launch date</b>, in writing, within 48 hours.</li>
    </ol>
    <p class="book__note">Even if we never work together, you keep the plan.</p>
    <div class="book__alt"><span class="mono">Rather just text?</span><a class="btn btn--line" href="${WA_HELLO}" target="_blank" rel="noopener">WhatsApp me</a></div>
  </div>

  <div class="booker" id="booker">
    <form id="bookForm" novalidate>
      <fieldset class="bk">
        <legend class="bk__h"><span class="bk__n">1</span>How should we meet?</legend>
        <div class="bk__types">
          ${KB.MEETING_TYPES.map((t, i) => `<label class="bktype"><input type="radio" name="type" value="${t.id}"${i === 0 ? " checked" : ""}><span><b>${esc(t.label)}</b><small>${esc(t.note)}</small></span></label>`).join("")}
        </div>
      </fieldset>
      <fieldset class="bk">
        <legend class="bk__h"><span class="bk__n">2</span>Pick a day</legend>
        <div class="bk__days" id="bkDays" role="radiogroup" aria-label="Day"></div>
      </fieldset>
      <fieldset class="bk">
        <legend class="bk__h"><span class="bk__n">3</span>Pick a time <small class="mono" id="bkTz"></small></legend>
        <div class="bk__times" id="bkTimes" role="radiogroup" aria-label="Time"><p class="bk__empty">Pick a day first.</p></div>
      </fieldset>
      <fieldset class="bk">
        <legend class="bk__h"><span class="bk__n">4</span>About you</legend>
        <div class="bk__grid">
          <label class="fld"><span>Name</span><input name="name" required maxlength="80" autocomplete="name"></label>
          <label class="fld"><span>Email <small>(the invite goes here)</small></span><input name="email" type="email" required maxlength="160" autocomplete="email"></label>
          <label class="fld"><span>WhatsApp <small>(optional)</small></span><input name="whatsapp" type="tel" maxlength="40" autocomplete="tel"></label>
          <label class="fld"><span>Business or website <small>(optional)</small></span><input name="business" maxlength="200"></label>
        </div>
        <div class="bk__topics" role="group" aria-label="What you need">
          <span class="fld__lbl">What do you need?</span>
          ${CATEGORIES.map((c) => `<label class="chip"><input type="checkbox" name="topics" value="${c.id}"><span>${esc(c.tab)}</span></label>`).join("")}
          <label class="chip"><input type="checkbox" name="topics" value="unsure"><span>Not sure yet</span></label>
        </div>
        <label class="fld"><span>Anything I should know? <small>(optional)</small></span><textarea name="notes" rows="3" maxlength="1000"></textarea></label>
        <label class="hp" aria-hidden="true">Leave this empty<input name="hp" tabindex="-1" autocomplete="off"></label>
      </fieldset>
      <div class="bk__sum" id="bkSum" aria-live="polite"></div>
      <button class="btn btn--red btn--lg bk__go" id="bkGo" type="submit">Book my free call <span class="btn__arrow">→</span></button>
      <p class="bk__err" id="bkErr" role="alert"></p>
    </form>
    <div class="bkdone" id="bkDone" hidden tabindex="-1">
      <div class="bkdone__tick" aria-hidden="true">✓</div>
      <h2>You're booked.</h2>
      <p id="bkDoneWhen"></p>
      <p id="bkDoneNext"></p>
      <div class="bkdone__ctas">
        <a class="btn btn--red" id="bkGcal" target="_blank" rel="noopener">Add to Google Calendar</a>
        <a class="btn btn--line" id="bkIcs" download="call-with-marvin.ics">Download .ics</a>
        <a class="btn btn--line" id="bkWa" target="_blank" rel="noopener">Confirm on WhatsApp</a>
      </div>
    </div>
    ${CONTACT.calendarUrl ? `<p class="book__live mono">Prefer my live calendar? <a class="link-u" href="${CONTACT.calendarUrl}" target="_blank" rel="noopener">Open it ↗</a></p>` : ""}
  </div>
</section>
</main>
${footer()}${tail(`<script type="module" src="/marvin/book.js?v=${V}"></script>`)}`;

  /* ---------------- Write ---------------- */
  const out = (rel, html) => {
    const file = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
    console.log("wrote", rel);
  };
  out("marvin/index.html", home());
  out("marvin/work/index.html", workPage());
  for (const c of CATEGORIES) out(`marvin${c.path.replace("/marvin", "")}index.html`, catPage(c));
  out("marvin/process/index.html", processPage());
  out("marvin/book/index.html", bookPage());
})();
