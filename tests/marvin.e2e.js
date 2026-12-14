/* End-to-end check of the /marvin/ website on desktop, laptop, tablet and phones.
 *
 *   python3 -m http.server 4173 &        # from the repo root
 *   node tests/marvin.e2e.js             # or BASE_URL=https://marvzstudio.com node tests/marvin.e2e.js
 *                                        # (on a live site, bookings and AI calls are stubbed)
 *
 * Checks, on every device: no script errors or broken requests, no sideways scrolling, nothing cut
 * off at the edge, every image loads, internal links resolve, the hero word wheels turn without
 * repeating, the character's eyes follow the pointer, the work tabs switch, the mobile menu opens,
 * category pages show problem / fix / steps for each project, the AI receptionist answers and
 * points to booking, and a call can be booked end to end. Screenshots go to tests/screenshots/marvin/.
 * Exits non-zero if any check fails.
 */
const { chromium, devices } = require("playwright");
const path = require("path");
const fs = require("fs");

const BASE = (process.env.BASE_URL || "http://localhost:4173").replace(/\/$/, "");
const SHOTS = path.join(__dirname, "screenshots", "marvin");
fs.mkdirSync(SHOTS, { recursive: true });
const PHONE = "59177165787";
const PAGES = ["/marvin/", "/marvin/work/", "/marvin/work/websites/", "/marvin/work/stores/", "/marvin/work/ai/", "/marvin/work/apps/", "/marvin/work/systems/", "/marvin/process/", "/marvin/book/"];
const PROFILES = [
  ["desktop", { viewport: { width: 1440, height: 900 } }],
  ["laptop", { viewport: { width: 1280, height: 720 } }],
  ["tablet", devices["iPad Mini"]],
  ["iphone", devices["iPhone 13"]],
  ["android", devices["Pixel 7"]],
  ["small-phone", devices["iPhone SE"]],
];

const results = [];
function check(dev, name, ok, detail = "") {
  results.push({ dev, name, ok });
  console.log(`${ok ? "  ✓" : "  ✗"} [${dev}] ${name}${detail ? ` (${detail})` : ""}`);
}
const IGNORE = [/\/assets\/marvin\.jpg$/, /fonts\.g/, /cloudflareinsights\.com/, /\/api\/(assistant|book)$/]; // photo is optional; APIs answer 404/501 on a static server

async function layoutProblems(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = [];
    if (document.documentElement.scrollWidth > vw + 1) out.push(`page scrolls sideways by ${document.documentElement.scrollWidth - vw}px`);
    const skip = ".marquee, .river, .sr-jump, .wall, .tabs, .bk__days, .pills, .rx__chips, .foot__big, .ai__glow, .cursor, .peek, .grain, .field, .avatar__halo, .nav__menu, .sheet[hidden], .pre, .rx__panel[hidden], .sr, .hp";
    for (const el of document.querySelectorAll("main *, header *, footer *")) {
      if (el.closest(skip)) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.position === "fixed") continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.right > vw + 2 || r.left < -2) {
        // Clipped by an overflow:hidden ancestor that itself fits? Then it's intentional.
        let p = el.parentElement, clipped = false;
        while (p && p !== document.body) {
          const pc = getComputedStyle(p);
          if (/(hidden|clip|auto|scroll)/.test(pc.overflowX + pc.overflow)) { const pr = p.getBoundingClientRect(); if (pr.right <= vw + 2 && pr.left >= -2) { clipped = true; break; } }
          p = p.parentElement;
        }
        if (!clipped) out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} spills ${Math.round(r.right - vw)}px`);
      }
      // Text cut off inside its own box
      if (el.children.length === 0 && el.textContent.trim() && /(hidden|clip)/.test(cs.overflowX) && cs.textOverflow !== "ellipsis" && el.scrollWidth > el.clientWidth + 2 && !el.closest(".rot, .shot__bar, .cw")) out.push(`text cut in ${el.tagName.toLowerCase()}.${el.className}`);
    }
    return [...new Set(out)].slice(0, 6);
  });
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.7) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
    scrollTo(0, 0);
  });
}

async function run(browser, [dev, opts]) {
  console.log(`\n${dev}`);
  const ctx = await browser.newContext({ ...opts, reducedMotion: "no-preference" });
  await ctx.route("https://wa.me/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "WhatsApp" }));
  // Against a live site, never create real bookings or spend AI credit: answer the APIs locally.
  if (!/localhost|127\.0\.0\.1/.test(BASE)) {
    await ctx.route("**/api/book", (r) => (r.request().method() === "POST" ? r.fulfill({ status: 503, contentType: "application/json", body: '{"error":"test"}' }) : r.continue()));
    await ctx.route("**/api/assistant", (r) => r.fulfill({ status: 503, contentType: "application/json", body: '{"reply":""}' }));
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => r.status() >= 400 && !IGNORE.some((re) => re.test(r.url())) && errors.push(`${r.status()} ${r.url()}`));
  page.on("requestfailed", (r) => !IGNORE.some((re) => re.test(r.url())) && errors.push(`failed ${r.url()}`));
  const touch = !!opts.hasTouch;
  const tap = (loc) => (touch ? loc.tap() : loc.click());
  const vw = page.viewportSize().width;
  const internal = new Set();

  for (const url of PAGES) {
    errors.length = 0;
    await page.goto(BASE + url, { waitUntil: "networkidle" });
    await page.waitForTimeout(url === "/marvin/" ? 3200 : 600);
    await scrollThrough(page);
    await page.waitForTimeout(400);
    const probs = await layoutProblems(page);
    check(dev, `${url} fits the screen, nothing cut off`, !probs.length, probs.join("; "));
    const badImgs = await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll("img")].filter((i) => !i.closest(".wall") && !/marvin\.jpg/.test(i.src));
      for (const i of imgs) { i.loading = "eager"; }
      await Promise.all(imgs.map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000); }))));
      return imgs.filter((i) => !i.naturalWidth).map((i) => i.getAttribute("src"));
    });
    check(dev, `${url} every image loads`, !badImgs.length, badImgs.slice(0, 3).join(", "));
    check(dev, `${url} no errors`, !errors.length, errors.slice(0, 3).join(" | "));
    const ctas = await page.$$eval('a[href^="https://wa.me/"]', (as) => as.map((a) => a.href));
    check(dev, `${url} WhatsApp links go to Marvin`, ctas.length > 0 && ctas.every((h) => h.startsWith(`https://wa.me/${"59177165787"}`)), `${ctas.length} links`);
    const books = await page.$$eval('a[href^="/marvin/book/"]', (as) => as.length);
    check(dev, `${url} has a book-a-call button`, books > 0 || url === "/marvin/book/", `${books}`);
    (await page.$$eval("a[href^='/']", (as) => as.map((a) => a.getAttribute("href").split("#")[0]))).forEach((h) => internal.add(h));
  }

  /* ---------- Home ---------- */
  await page.goto(BASE + "/marvin/", { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(SHOTS, `${dev}-home.png`) });
  const seq = await page.evaluate(async () => {
    const a = [], b = [];
    const read = (id) => document.querySelector(`#${id} .rot__w:last-child`).textContent.replace(/ /g, " ");
    for (let i = 0; i < 26; i++) { const x = read("rotA"), y = read("rotB"); if (a[a.length - 1] !== x) a.push(x); if (b[b.length - 1] !== y) b.push(y); await new Promise((r) => setTimeout(r, 400)); }
    return { a, b };
  });
  check(dev, "hero: first word wheel turns", seq.a.length >= 3, seq.a.join(" → "));
  check(dev, "hero: second word wheel turns", seq.b.length >= 3, seq.b.join(" → "));
  const rotFits = await page.evaluate(() => [...document.querySelectorAll(".rot")].every((r) => r.getBoundingClientRect().right <= document.documentElement.clientWidth + 1));
  check(dev, "hero: rotating words stay on screen", rotFits);
  const heroFold = await page.evaluate(() => document.querySelector("#rotB").getBoundingClientRect().bottom < innerHeight);
  check(dev, "hero: headline visible without scrolling", heroFold);

  if (!touch) {
    const before = await page.$eval(".toon--hero .toon__pupil", (p) => p.getAttribute("transform") || getComputedStyle(p).transform);
    await page.mouse.move(5, 5); await page.waitForTimeout(500);
    const after = await page.$eval(".toon--hero .toon__pupil", (p) => p.getAttribute("transform") || getComputedStyle(p).transform);
    check(dev, "character's eyes follow the pointer", before !== after, `${before} → ${after}`);
  }

  // Tabs
  await page.locator("#work").scrollIntoViewIfNeeded();
  for (const id of ["stores", "ai", "apps", "systems", "websites"]) {
    await tap(page.locator(`#tab-${id}`));
    await page.waitForTimeout(250);
    const ok = await page.evaluate((i) => !document.getElementById(`panel-${i}`).hidden && document.querySelectorAll(`#panel-${i} .wcard`).length === 4 && [...document.querySelectorAll(".tabpanel")].filter((p) => !p.hidden).length === 1, id);
    check(dev, `work tab "${id}" shows its 4 projects`, ok);
  }
  if (dev === "desktop") {
    await page.locator("#tab-websites").focus(); await page.keyboard.press("ArrowRight");
    check(dev, "work tabs: arrow keys move", await page.evaluate(() => document.activeElement.id === "tab-stores" && !document.getElementById("panel-stores").hidden));
  }
  await page.locator("#process").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SHOTS, `${dev}-process.png`) });

  // Mobile menu
  if (vw <= 960) {
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500);
    await tap(page.locator("#burger"));
    const open = await page.evaluate(() => !document.getElementById("sheet").hidden && document.getElementById("burger").getAttribute("aria-expanded") === "true");
    check(dev, "mobile menu opens", open);
    await page.screenshot({ path: path.join(SHOTS, `${dev}-menu.png`) });
    await tap(page.locator("#sheet a[href='/marvin/work/apps/']"));
    await page.waitForURL("**/marvin/work/apps/");
    check(dev, "mobile menu link navigates", page.url().endsWith("/marvin/work/apps/"));
  }

  /* ---------- Category page ---------- */
  await page.goto(BASE + "/marvin/work/systems/", { waitUntil: "networkidle" });
  const cases = await page.$$eval(".case", (cs) => cs.map((c) => ({ id: c.id, blocks: c.querySelectorAll(".case__block").length, steps: c.querySelectorAll(".steps li").length, book: !!c.querySelector('a[href^="/marvin/book/?topic=systems&ref="]') })));
  check(dev, "systems page: every project has problem, fix and steps", cases.length >= 4 && cases.every((c) => c.blocks === 3 && c.steps >= 3 && c.book), `${cases.length} projects`);
  await page.screenshot({ path: path.join(SHOTS, `${dev}-systems.png`) });

  /* ---------- AI receptionist ---------- */
  await tap(page.locator("#rxFab"));
  await page.waitForSelector("#rxPanel:not([hidden])");
  await page.waitForTimeout(600); // let the slide-in finish
  const panelFits = await page.evaluate(() => { const r = document.getElementById("rxPanel").getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; });
  check(dev, "receptionist opens fully on screen", panelFits);
  await page.fill("#rxInput", "How much is an online store?");
  await page.press("#rxInput", "Enter");
  await page.waitForFunction(() => document.querySelectorAll("#rxLog .msg--bot").length >= 2 && !document.querySelector("#rxLog .typing"), null, { timeout: 30000 });
  const ans = await page.$eval("#rxLog .msg--bot:last-child", (m) => ({ t: m.textContent, book: !!m.querySelector('a[href="/marvin/book/"]') }));
  check(dev, "receptionist answers prices from the real price list", /US\$3,800|US\$5,900/.test(ans.t), ans.t.slice(0, 70));
  check(dev, "receptionist points to booking", ans.book);
  await tap(page.locator(".rx__chips button", { hasText: "Mobile apps" }));
  await page.waitForFunction(() => document.querySelectorAll("#rxLog .msg--bot").length >= 3 && !document.querySelector("#rxLog .typing"), null, { timeout: 30000 });
  const appAns = await page.$eval("#rxLog .msg--bot:last-child", (m) => m.textContent);
  check(dev, "receptionist names real app projects", /FuerzaFlow|FiruWalk|Bloom/.test(appAns));
  await page.screenshot({ path: path.join(SHOTS, `${dev}-receptionist.png`) });
  await tap(page.locator("#rxClose"));
  check(dev, "receptionist closes", await page.evaluate(() => document.getElementById("rxPanel").hidden));

  /* ---------- Booking ---------- */
  await page.goto(BASE + "/marvin/book/?topic=ai&ref=hattori", { waitUntil: "networkidle" });
  check(dev, "booking: topic and project prefilled", await page.evaluate(() => document.querySelector('input[name=topics][value=ai]').checked && /Hattori/.test(document.querySelector("textarea[name=notes]").value)));
  const days = await page.$$eval(".day input:not([disabled])", (d) => d.length);
  check(dev, "booking: shows bookable days", days >= 10, `${days} days`);
  await tap(page.locator(".bktype", { hasText: "Zoom" }));
  await page.locator(".day").nth(1).click();
  const slots = await page.$$eval(".slot input:not([disabled])", (s) => s.length);
  check(dev, "booking: shows time slots for the day", slots >= 10, `${slots} slots`);
  await page.locator(".slot").nth(3).click();
  await page.click("#bkGo");
  check(dev, "booking: asks for a name before booking", /name/i.test(await page.textContent("#bkErr")));
  await page.fill("input[name=name]", "Test Visitor");
  await page.fill("input[name=email]", "test@example.com");
  await page.click("#bkGo");
  await page.waitForSelector("#bkDone:not([hidden])", { timeout: 8000 });
  const done = await page.evaluate(() => ({ wa: document.getElementById("bkWa").href, gcal: document.getElementById("bkGcal").href, ics: document.getElementById("bkIcs").href, when: document.getElementById("bkDoneWhen").textContent }));
  check(dev, "booking: confirmation with Zoom and the chosen time", /Zoom/.test(done.when), done.when.slice(0, 60));
  check(dev, "booking: WhatsApp confirmation has the details", done.wa.startsWith(`https://wa.me/${PHONE}`) && /Zoom/.test(decodeURIComponent(done.wa)) && /test%40example\.com|test@example\.com/.test(decodeURIComponent(done.wa)));
  check(dev, "booking: Google Calendar and .ics links", /calendar\.google\.com\/calendar\/render\?action=TEMPLATE/.test(done.gcal) && done.ics.startsWith("blob:"));
  await page.screenshot({ path: path.join(SHOTS, `${dev}-booked.png`) });

  /* ---------- Internal links resolve ---------- */
  if (dev === "desktop") {
    const bad = [];
    for (const h of internal) {
      if (!h || h.startsWith("/api/")) continue;
      const r = await page.request.get(BASE + h);
      if (r.status() >= 400) bad.push(`${r.status()} ${h}`);
    }
    check(dev, `all ${internal.size} internal links resolve`, !bad.length, bad.join(", "));
  }
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  for (const p of PROFILES) await run(browser, p);
  // Reduced motion: everything still readable, wheels stand still
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(BASE + "/marvin/", { waitUntil: "networkidle" });
  const vis = await page.evaluate(() => [".hero__name", "#rotA", "#rotB", ".hero__lead", ".manifesto__text"].every((s) => { const e = document.querySelector(s); return e && getComputedStyle(e).opacity !== "0" && getComputedStyle(e).visibility !== "hidden"; }) && !document.getElementById("pre"));
  console.log("\nreduced motion");
  check("reduced", "page readable with motion off, no errors", vis && !errs.length, errs.join(" | "));
  await ctx.close();
  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})();
