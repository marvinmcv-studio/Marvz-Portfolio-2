/* End-to-end check of the new home page, the Terms page and the moved project canvas.
 *
 *   python3 -m http.server 4173 &        # from the repo root
 *   node tests/home.e2e.js               # or BASE_URL=https://marvzstudio.com node tests/home.e2e.js
 *
 * On every device: no script errors, no sideways scrolling, the squishy Marvin can be pulled
 * (the pull counter goes up and he says something), the services playground drops blocks and
 * tapping one shows its price, titles split into jumping letters, the 4-step WhatsApp funnel
 * ends in a wa.me link with the whole brief, and the header's Projects tab opens the canvas.
 * Screenshots go to tests/screenshots/home/. Exits non-zero if any check fails.
 */
const { chromium, devices } = require("playwright");
const path = require("path");
const fs = require("fs");

const BASE = (process.env.BASE_URL || "http://localhost:4173").replace(/\/$/, "");
const SHOTS = path.join(__dirname, "screenshots", "home");
fs.mkdirSync(SHOTS, { recursive: true });
const PROFILES = [
  ["desktop", { viewport: { width: 1440, height: 900 } }],
  ["laptop", { viewport: { width: 1280, height: 720 } }],
  ["tablet", devices["iPad Mini"]],
  ["iphone", devices["iPhone 13"]],
  ["small-phone", devices["iPhone SE"]],
];
const IGNORE = [/fonts\.g/, /cloudflareinsights\.com/];

let pass = 0, fail = 0;
function check(dev, name, ok, detail = "") {
  ok ? pass++ : fail++;
  console.log(`${ok ? "  ✓" : "  ✗"} [${dev}] ${name}${detail ? ` (${detail})` : ""}`);
}

const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

(async () => {
  const browser = await chromium.launch();
  for (const [dev, opts] of PROFILES) {
    console.log(`\n${dev}`);
    const ctx = await browser.newContext({ ...opts });
    // Skip the one-time intro so the run is quick and stable.
    await ctx.addInitScript(() => { try { sessionStorage.setItem("marvz-intro", "1"); } catch (e) {} });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !IGNORE.some((r) => r.test(m.text()))) errors.push(m.text()); });
    page.on("requestfailed", (r) => { if (!IGNORE.some((x) => x.test(r.url()))) errors.push(`failed ${r.url()}`); });
    page.on("response", (r) => { if (r.status() >= 400 && !IGNORE.some((x) => x.test(r.url()))) errors.push(`${r.status()} ${r.url()}`); });
    const touch = !!opts.hasTouch;

    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    check(dev, "home: one h1", (await page.locator("h1").count()) === 1);
    check(dev, "home: no sideways scroll", (await overflow(page)) <= 1, `${await overflow(page)}px`);
    check(dev, "home: headline split into jumping letters", (await page.locator("h1 .jl").count()) > 20);
    check(dev, "home: Projects tab points at the canvas", (await page.locator('a[href="/projects/"]').count()) >= 2);
    await page.screenshot({ path: path.join(SHOTS, `${dev}-hero.png`) });

    // Squishy Marvin: pull a cheek.
    const toon = page.locator("#toon");
    await toon.scrollIntoViewIfNeeded();
    const box = await toon.boundingBox();
    const cx = box.x + box.width * ((145 + 56) / 512), cy = box.y + box.height * ((286 + 56) / 612);
    if (touch) {
      // Drive the pointer events directly: Playwright's touchscreen only taps.
      await page.evaluate(([x, y]) => {
        const c = document.querySelector("#toon");
        const ev = (type, px, py) => c.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: "touch", isPrimary: true, clientX: px, clientY: py }));
        ev("pointerdown", x, y); ev("pointermove", x - 60, y + 20); ev("pointermove", x - 90, y + 30);
      }, [cx, cy]);
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(SHOTS, `${dev}-pull.png`) });
      await page.evaluate(([x, y]) => document.querySelector("#toon").dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7, pointerType: "touch", clientX: x - 90, clientY: y + 30 })), [cx, cy]);
    } else {
      await page.mouse.move(cx, cy); await page.mouse.down();
      await page.mouse.move(cx - 90, cy + 30, { steps: 10 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(SHOTS, `${dev}-pull.png`) });
      await page.mouse.up();
    }
    await page.waitForTimeout(200);
    check(dev, "Marvin: pulling his cheek counts", (await page.locator("#toonCount").textContent()) === "1");
    check(dev, "Marvin: he says something", ((await page.locator("#toonSay").textContent()) || "").length > 4);
    check(dev, "Marvin: drawn with WebGL", await page.evaluate(() => !!(window.__squish && window.__squish.webgl)));

    // Services playground
    await page.locator("#play").scrollIntoViewIfNeeded();
    await page.waitForTimeout(2200);
    const blocks = await page.locator(".pb").count();
    check(dev, "playground: blocks dropped in", blocks >= 6, `${blocks}`);
    await page.locator('.play__btn[data-drop="ai"]').click();
    await page.waitForTimeout(900);
    check(dev, "playground: a group adds its blocks", (await page.locator(".pb--ai").count()) >= 4);
    check(dev, "playground: the group's price shows", /US\$1,290/.test(await page.locator(".play__info").textContent()));
    await page.locator('.play__btn[data-act="zerog"]').click();
    check(dev, "playground: zero gravity toggles", (await page.locator(".play.is-zerog").count()) === 1);
    await page.locator('.play__btn[data-act="shake"]').click();
    await page.screenshot({ path: path.join(SHOTS, `${dev}-play.png`) });

    // Jumping letters react to hover
    if (!touch) {
      const l = page.locator("#playTitle .jl").first();
      await l.hover();
      check(dev, "titles: a letter hops on hover", (await page.locator("#playTitle .jl.is-hop").count()) >= 1);
    }

    // Work rail
    check(dev, "work rail: 9 projects", (await page.locator(".rail .card").count()) === 9);

    // The 4-step WhatsApp funnel
    await page.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; });
    const f = page.locator("#quote [data-wa-funnel]");
    await f.scrollIntoViewIfNeeded();
    await f.locator(".waf__next").click();
    check(dev, "funnel: asks before moving on", ((await f.locator(".waf__err").textContent()) || "").length > 0);
    await f.locator(".waf__opt", { hasText: "Get a quote" }).click();
    await page.waitForTimeout(500);
    check(dev, "funnel: step 2 after picking a goal", /Step 2 of 4/.test(await f.locator(".waf__count").textContent()));
    await f.locator(".waf__opt", { hasText: "Online store" }).click();
    await f.locator(".waf__opt", { hasText: "AI receptionist" }).click();
    await f.locator(".waf__next").click();
    await f.locator(".waf__opt", { hasText: "This month" }).click();
    await f.locator(".waf__opt", { hasText: "3,000–6,000" }).click();
    await f.locator(".waf__next").click();
    await f.locator('input[name="name"]').fill("Ana Test");
    await f.locator('input[name="biz"]').fill("Café Luna");
    check(dev, "funnel: live message preview", /Ana Test from Café Luna/.test(await f.locator(".waf__preview pre").textContent()));
    await f.locator(".waf__next").click();
    const opened = await page.evaluate(() => window.__opened);
    const msg = opened[0] ? decodeURIComponent(opened[0].split("text=")[1] || "") : "";
    check(dev, "funnel: opens WhatsApp to Marvin", /^https:\/\/wa\.me\/59177165787\?text=/.test(opened[0] || ""));
    check(dev, "funnel: message has the whole brief", /price for my project/.test(msg) && /Online store, AI receptionist/.test(msg) && /This month/.test(msg) && /US\$3,000–6,000/.test(msg), msg.replace(/\n/g, " / "));
    check(dev, "home: no sideways scroll after playing", (await overflow(page)) <= 1);
    if (dev === "desktop") await page.screenshot({ path: path.join(SHOTS, `${dev}-full.png`), fullPage: true });

    // Mobile menu
    if ((opts.viewport && opts.viewport.width < 1080) || (opts.screen && opts.screen.width < 1080) || touch) {
      await page.evaluate(() => scrollTo(0, 0));
      await page.locator("#burger").click();
      check(dev, "mobile menu: opens with Projects", await page.locator('#sheet a[href="/projects/"]').isVisible());
      await page.keyboard.press("Escape");
    }

    // Terms page
    await page.goto(BASE + "/terms/", { waitUntil: "networkidle" });
    check(dev, "terms: concept-work disclaimer", /Not every one is a live client project/.test(await page.locator("main").textContent()));
    check(dev, "terms: no sideways scroll", (await overflow(page)) <= 1);

    // Projects canvas moved
    await page.goto(BASE + "/projects/", { waitUntil: "networkidle" });
    check(dev, "projects: canvas loads", (await page.locator("#world .tile, #world [data-slug], #world a, #world div").count()) > 10);
    check(dev, "projects: disclaimer shown", (await page.locator(".disclaimer").count()) === 1);

    check(dev, "no script errors or broken requests", errors.length === 0, errors.slice(0, 4).join(" | "));
    await ctx.close();
  }
  await browser.close();
  console.log(`\n${pass}/${pass + fail} checks passed`);
  process.exit(fail ? 1 : 0);
})();
