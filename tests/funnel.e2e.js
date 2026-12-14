/* End-to-end check of the lead funnel: the Revenue Leak Scan (both routing branches,
   English and Spanish, desktop and phone), a shared report link, the Services page,
   and the entry points on the home page and Pricing.
 *   python3 -m http.server 4173 &      # from the repo root
 *   node tests/funnel.e2e.js           # or BASE_URL=https://… node tests/funnel.e2e.js
 * /api/lead does not exist on a plain static server; the scan must still finish.
 */
const { chromium, devices } = require("playwright");
const fs = require("fs");

const BASE = process.env.BASE_URL || "http://localhost:4173/";
const SHOTS = __dirname + "/screenshots";
fs.mkdirSync(SHOTS, { recursive: true });
let pass = 0, fail = 0;
const check = (scope, name, ok, info = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "✓" : "✗"} [${scope}] ${name}${info ? ` (${info})` : ""}`); };

const DEVICES = [["desktop", { viewport: { width: 1440, height: 900 } }], ["phone", devices["iPhone 13"]]];

async function runScan(page, d, { lang, sector, qualified }) {
  const root = lang === "es" ? "scan/es/" : "scan/";
  await page.goto(`${BASE}${root}?from=test${qualified ? "" : "&h=2"}`, { waitUntil: "networkidle" });
  check(d, "scan page in the right language", (await page.evaluate(() => document.documentElement.lang)) === lang);
  if (!qualified) check(d, "?h=2 shows headline variant 2", /30%/.test(await page.locator("#scanH1").textContent()));
  await page.locator("#scanStart").click();
  await page.locator(`[data-pick="${sector}"]`).click();
  await page.locator("#scanNum").fill("0");
  await page.locator("#scanNext").click();
  check(d, "volume must be above zero", await page.locator("#scanErr").isVisible());
  await page.locator("#scanNum").fill("200");
  await page.locator("#scanNext").click();
  await page.locator("#scanNext").click(); // value: keep the suggested amount
  await page.locator('[data-pick="slow"]').click();
  check(d, "optional speed step for an existing site", await page.locator("#scanUrl").waitFor({ timeout: 3000 }).then(() => true, () => false));
  await page.locator("#scanNext").click(); // skip
  for (const pick of ["later", "phone", "mid", "none"]) await page.locator(`[data-pick="${pick}"]`).click();
  await page.locator(".scan__hook").waitFor();
  const hook = await page.locator(".scan__hook h2").textContent();
  check(d, "headline number shown before the gate", /\d/.test(hook), hook.trim().slice(0, 60));
  await page.locator(".scan__submit").click();
  check(d, "gate requires the fields", await page.locator("#gErr").isVisible());
  await page.fill("#g_name", "Ana");
  await page.fill("#g_business", "Café Sol");
  await page.fill("#g_email", "ana@example.com");
  await page.selectOption("#g_budget", qualified ? "fullhouse" : "under");
  await page.selectOption("#g_authority", qualified ? "me" : "research");
  await page.selectOption("#g_timeline", qualified ? "now" : "later");
  await page.locator(".scan__submit").click();
  await page.locator(".scan__delta").waitFor();
  const leaks = await page.locator(".scan__leak").count();
  check(d, "results list all 5 leaks", leaks === 5, String(leaks));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check(d, "no horizontal overflow", overflow <= 0, `${overflow}px`);
  return page;
}

(async () => {
  const browser = await chromium.launch();
  for (const [dev, opts] of DEVICES) {
    const ctx = await browser.newContext({ ...opts, locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });

    // Qualified branch, English.
    let d = `${dev} · qualified`;
    await runScan(page, d, { lang: "en", sector: "hotel", qualified: true });
    const claim = page.locator("#scanClaim");
    check(d, "priority offer with WhatsApp claim", await claim.isVisible());
    const msg = new URL(await claim.getAttribute("href")).searchParams.get("text") || "";
    check(d, "WhatsApp message carries the report", ["I ran the Leak Scan", "Café Sol", "Estimated leak", "Recommended:* Full House", "I'd like to claim a spot", "#r="].every((x) => msg.includes(x)));
    check(d, "goes to the studio's WhatsApp", (await claim.getAttribute("href")).startsWith("https://wa.me/59177165787"));
    check(d, "no free-fixes list for qualified leads", (await page.locator(".scan__fixes").count()) === 0);
    check(d, "says the report wasn't saved when /api/lead is missing", /Saved here only/.test(await page.locator(".scan__status").first().textContent()));
    await page.screenshot({ path: `${SHOTS}/funnel-${dev}-qualified.png`, fullPage: true });

    // A shared report link opens straight on the results, without contact details.
    const report = msg.match(/https?:\/\/\S+#r=[\w-]+/)[0];
    await page.goto(report.replace(/^https?:\/\/[^/]+\//, BASE), { waitUntil: "networkidle" });
    await page.locator(".scan__delta").waitFor();
    check(`${dev} · report`, "shared report opens on the results", (await page.locator(".scan__leak").count()) === 5);
    check(`${dev} · report`, "shared report has no contact details", !/Café Sol|ana@example/.test(await page.content()));

    // Unqualified branch, Spanish (researching for someone else).
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    d = `${dev} · unqualified · es`;
    await runScan(page, d, { lang: "es", sector: "food", qualified: false });
    check(d, "no priority offer", (await page.locator("#scanClaim").count()) === 0);
    check(d, "5 free fixes", (await page.locator(".scan__fixes li").count()) === 5);
    check(d, "asks to send the report to the decision maker", /quien decide/.test(await page.locator("main").textContent()));
    check(d, "soft offer with a payment plan", /Presencia cuesta US\$ 2\.900, o 2 pagos de US\$ 1\.450/.test(await page.locator("main").textContent()));
    const ask = new URL(await page.locator("#scanAsk").getAttribute("href")).searchParams.get("text") || "";
    check(d, "WhatsApp question in Spanish", ask.includes("Hice el Escaneo de Fugas") && ask.includes("Tengo una pregunta"));
    await page.screenshot({ path: `${SHOTS}/funnel-${dev}-unqualified-es.png`, fullPage: true });

    // Services page.
    d = `${dev} · services`;
    await page.evaluate(() => localStorage.setItem("lang", "en"));
    await page.goto(`${BASE}services/?market=uk`, { waitUntil: "networkidle" });
    check(d, "8 services", (await page.locator(".svc").count()) === 8);
    check(d, "every service but custom systems shows what going without it costs", (await page.locator(".svc__stats").count()) === 7);
    check(d, "prices in the visitor's market (?market=uk)", /£2,400/.test(await page.locator('[data-svc-price="website"]').textContent()), await page.locator('[data-svc-price="website"]').textContent());
    check(d, "every citation has a source", await page.evaluate(() => [...document.querySelectorAll(".fx-cite")].every((a) => document.querySelector(a.getAttribute("href")))));
    check(d, "links into the scan", (await page.locator('a[href^="/scan/"]').count()) >= 7);
    const so = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(d, "no horizontal overflow", so <= 0, `${so}px`);
    await page.screenshot({ path: `${SHOTS}/funnel-${dev}-services.png` });
    await page.evaluate(() => localStorage.removeItem("lang"));
    await page.goto(`${BASE}services/es/`, { waitUntil: "networkidle" });
    check(d, "Spanish services page", /traerte clientes/.test(await page.locator("h1").textContent()));

    // Entry points on the home page and in Pricing.
    d = `${dev} · entry points`;
    await page.evaluate(() => localStorage.setItem("lang", "en"));
    await page.goto(BASE + "projects/", { waitUntil: "networkidle" });
    check(d, "hero links to the scan", await page.locator(".hero__scan").isVisible());
    await page.locator(".hero [data-open='pricing']").click();
    await page.waitForTimeout(400);
    check(d, "pricing links to the scan", (await page.locator(".pscan a[href^='/scan/']").count()) === 1);

    check(dev, "no script errors", errors.length === 0, errors.join(" | ").slice(0, 200));
    await ctx.close();
  }
  await browser.close();
  console.log(`\n${pass}/${pass + fail} checks passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
