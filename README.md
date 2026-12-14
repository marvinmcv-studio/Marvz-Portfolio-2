# Marvz Studio · Portfolio

The home page (`/`) is an interactive landing page: a cartoon Marvin you can stretch, a physics playground of services, a motion lab and a 4-step WhatsApp quote funnel. The project canvas described below now lives at **/projects/**.

A bird's-eye, draggable canvas of every website and app I've built. Visitors can open any project in a detail drawer and click through to the live site. The layout is inspired by agency "labs" portfolios.

It's static HTML, CSS and JS with no build step, so it deploys as-is. Cloudflare Pages is the intended host (see Deploy). `vercel.json` is still in the repo for the existing Vercel project; Pages ignores it and uses `_headers` instead.

## Run locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Edit content

The easy way is the admin page at **/admin** (https://marvzstudio.com/admin/). Sign in with a GitHub token and you can:

- add, edit, reorder and remove projects, in English and Spanish;
- upload a new thumbnail (any image: it's cropped to 16:10 and saved at the three sizes below);
- change the contact details (WhatsApp, email, Instagram, LinkedIn, GitHub) and the news ticker;
- edit everything as JSON for anything the forms don't cover (like the case-study list);
- preview unpublished changes on the real site, then publish.

Publishing makes one commit to this repo (content.js, the SEO blocks in index.html and any new images), so Vercel deploys it automatically and the admin tells you when it's live. Unpublished changes are kept in that browser until you publish or discard them.

**Token:** create a fine-grained token at GitHub → Settings → Developer settings → Fine-grained tokens, with access to only this repository and **Contents: Read and write**. It stays in your browser and is only sent to GitHub. Without a valid token the admin page can't read or change anything.

By hand, the content is in `content.js` (keep it valid JSON after the `=`):

- `config`: the WhatsApp number the "Start a project" funnel sends to (currently +591 77165787), plus optional email, Instagram, LinkedIn and GitHub links.
- `projects`: one entry per project (slug, name, sector, type, url, tagline, desc, langs, tags), with the Spanish text in its `es` block. The category in the index comes from the English sector: "Education" → Education; "SaaS", "AI", "Marketplace" or "Wellness" → Apps & SaaS; "Food" or "Hospitality" → Food & Hospitality; "Personal" → Portfolios; anything else → Brands & Business. `v` is the thumbnail version (the admin changes it when you upload a new image, so browsers don't show the old cached one).
- `caseStudies`: the slugs that have a case-study page.
- `ticker`: the scrolling news line at the bottom, in English and Spanish (the project count line is added automatically).

In `app.js`: `SERVICES` and `EXTRAS` (the choices in steps 01 and 02 of the funnel) and `UI` (other interface text, including the WhatsApp message wording).

The Pricing page is built by `pricing.js` (styles in `pricing.css`). It's a sales page for any business that takes bookings, orders, enrolments or enquiries (hotels, restaurants, travel agencies, schools, shops and more), with prices for six markets: the United States, Canada, Mexico, the United Kingdom, Europe (euro) and Australia. Prices follow each market, never bolivianos: visitors from anywhere else, Bolivia included, see US$. Visitors get their market from their time zone or browser language, can switch it, and the choice is remembered. `?market=uk` (or `us`, `ca`, `mx`, `eu`, `au`) opens a market directly, which is handy for ads. The research behind the prices is in `docs/pricing-research.md`. Everything you'd edit is at the top of `pricing.js`:

- `PRICING`: the base site and hourly rate in US$, and `slots`, the number of new projects you take each month (said in the final call to action).
- `MARKETS`: each market's currency and its factor. US$ prices are multiplied by the factor and rounded to clean numbers.
- `PACKAGES`: Presence, Full House and Flagship: an explicit price for each market, delivery time, what's included, the bonuses, the highlights and which case study each one links to.
- `ADDONS`: every build-your-own add-on, priced in US$ (`monthly` for recurring fees, `qty` for ones that can be added more than once). `popular: true` puts it on the "Popular" tab.
- `CARE`: the monthly care plans. `BONUSES`: the free bonuses and what each is worth.
- `CLIENTS`: the names in the "Trusted by" strip.
- `PT`: every other line of text (headline, the problem, the calculator, guarantees, comparison, how it works, FAQ), in English and Spanish.

The "bought separately" price and the savings percentage are worked out from the add-on prices, so they stay correct when you change a price.

Screenshots are in `assets/work/`: `<slug>.webp` (1440×900, used in the drawer), plus `<slug>-sm.webp` (800×500) and `<slug>-xs.webp` (480×300) for the canvas, where phones and high-density screens pick the right size. The admin makes all three for you. To add a project by hand instead, add the three images and a `projects` entry with the same `slug` in `content.js`, then run:

```bash
node scripts/seo.js
```

This rewrites the structured data and the crawlable project list in `index.html`, and updates `sitemap.xml`.

## Features

- An infinite, wrap-around canvas you can drag, scroll or move with the arrow keys. It has inertia and a gentle idle drift.
- A project index grouped by sector. Hovering a project highlights its tile, and clicking flies the canvas to it.
- A project drawer with prev/next buttons and deep links (`/#helibol`).
- A four-step "Start a project" funnel (what you need, details, about you, send). A phone mock-up previews the WhatsApp message live, and the last step opens WhatsApp with the message ready to send. A floating WhatsApp button opens the funnel too.
- A Pricing page (also at `/#pricing`) built to sell: the problem in numbers, a calculator of what middlemen (apps, booking sites, marketplaces) cost, three packages with bonuses and savings, four guarantees, a comparison with the alternatives, how it works, build your own with monthly care plans, a live quote in the visitor's currency that goes to WhatsApp, an FAQ, and a "claim a spot" button.
- A free Revenue Leak Scan at `/scan/` and a Services page at `/services/` (see Lead funnel below).
- An About overlay, a news ticker, and a List view.
- Responsive layout. Animations are reduced when the visitor has `prefers-reduced-motion` turned on.

## Lead funnel: Revenue Leak Scan and Services

Most visitors aren't ready to message about a project. The scan gives them something useful first, then sorts the leads.

- **`/scan/` (and `/scan/es/`)**: 8 one-tap questions (sector, monthly customers, value of one, the website today, reply speed, online booking, middlemen, Google). If the visitor has a site, an optional step runs Google's real mobile speed test on it. They see their headline number for free ("your website may be costing you about X a month"). Name, email and 3 qualifying questions (budget, who decides, when) unlock the full report: now vs fixed, every leak with the service that fixes it, and the method with sources.
  - **Qualified** (budget at least Presence, decides or shares the decision, wants it within 3 months): the recommended package (capped at their budget), the payback time and a "Claim my spot on WhatsApp" button with the whole report in the message.
  - **Everyone else**: 5 free fixes for this week, chosen from their biggest leaks, a report link to send to whoever decides, and Presence with its payment plan.
  - A report link (`/scan/#r=…`) carries only the answers, never contact details, so it's safe to forward.
- **`/services/` (and `/services/es/`)**: the 8 services, each with the outcome, who it's for, what's included, the "from" price in the visitor's currency, how long it takes, a case study, and **what going without it costs**, with numbered sources. Then a "cost of doing nothing" table, the guarantees and a call to action that points to the scan.
- **Entry points**: a Services link in the header, a line under the hero, a "Free leak scan" button in the List view and About, a box under "The problem" in Pricing, and a one-time "before you go" card on the home page (desktop: pointer leaves the window; phones: after 50 seconds; then not again for 14 days). Every "Start a project" button is unchanged.

**Edit it** in `funnel/config.js`: the 5 headlines (`HEADLINES.winner` is shown; `?h=1` to `?h=5` forces one for split tests, and the lead records which one was shown), the sectors, how much each answer leaks (`LEAKS`, conservative on purpose), the qualification rules, every line of text in both languages, and the services. Prices aren't set there: they come from `pricing.js`. After editing either file, or the WhatsApp number, run:

```bash
node scripts/funnel.js
node scripts/seo.js
```

The first writes `funnel/prices.js` and the four pages in `services/` and `scan/`; the second keeps them in `sitemap.xml`. Other files: `funnel/scan.js` (the scan), `funnel/core.js` (currency, language, WhatsApp), `funnel/services.js`, `funnel/trigger.js` (the "before you go" card), `funnel/funnel.css`.

### Saving leads (Cloudflare, one-time setup)

Two Pages Functions in `functions/api/` run on Cloudflare Pages (not on the old Vercel project, where the scan still works but leads only go to WhatsApp):

- `POST /api/lead` saves each lead in a D1 database and, if email is set up, notifies you ("🔥 Qualified lead" in the subject when it is). A copy to the visitor is sent only after Cloudflare Turnstile passes, the lead is stored, and that address is still under its daily cap. The function rejects bad or oversized input, ignores bots that fill a hidden field, allows 6 leads an hour per connection, and stops accepting leads once the daily cap is reached (100 a day unless you change it).
- `GET /api/lead` returns the public Turnstile site key and nothing else. The scan uses it to draw the widget.
- `GET /api/speed?url=…` runs Google PageSpeed (mobile) and caches each result for 6 hours, but only for an allowlisted hostname (this site, plus any you add) or a request that sends `SPEED_TOKEN`. One connection can call it 12 times an hour. The scan still tests a visitor's own site: when this function refuses the address, the page calls Google straight from the browser, which does not use your API key.

To turn it on, in the Cloudflare dashboard:

1. **Storage & Databases → D1 → Create** a database (for example `marvz-leads`). Open its **Console**, paste the contents of `migrations/0001_leads.sql` and run it. Then paste `migrations/0002_rate_limits.sql` and run that too. The second file only adds an index and a counter table. It does not change or delete existing leads, and it is safe to run again.
2. **Workers & Pages → this project → Settings → Bindings → Add → D1 database**: variable name `DB`, the database you just made.
3. **Turnstile** (required before a lead is saved or any email is sent). See the steps below. Set `TURNSTILE_SITE_KEY` as a variable and `TURNSTILE_SECRET_KEY` as a secret. Until the secret is set, `POST /api/lead` answers `503` with `turnstile_unconfigured`, stores nothing and sends nothing. The scan still shows the report and tells the visitor to keep the link.
4. Optional, for emails, under **Settings → Variables and Secrets**: `RESEND_API_KEY` (secret, from resend.com), `LEAD_FROM` (for example `Marvz Studio <scan@marvzstudio.com>`, a domain verified in Resend) and `LEAD_NOTIFY` (your email, the only address that is notified for every accepted lead).
5. Optional: `PSI_API_KEY`, a free Google Cloud API key with the PageSpeed Insights API turned on. It is sent only for allowlisted speed checks.
6. Redeploy (Deployments → the latest → Retry deployment) so the bindings and variables apply.

**Environment variables and secrets** (names only; set the values in the dashboard, never in the repo):

| Name | Kind | What it does |
| --- | --- | --- |
| `DB` | D1 binding | Stores leads and the speed-check counter |
| `TURNSTILE_SITE_KEY` | Variable (public) | Site key the widget asks for |
| `TURNSTILE_SECRET_KEY` | Secret | Server-side siteverify. Required for saving a lead |
| `TURNSTILE_HOSTNAMES` | Variable | Extra hostnames, comma-separated. `localhost` and `127.0.0.1` are ignored |
| `RESEND_API_KEY` | Secret | Sends mail when set, together with `LEAD_FROM` |
| `LEAD_FROM` | Variable | From address, on a domain verified in Resend |
| `LEAD_NOTIFY` | Variable | Your address. Visitors cannot change it |
| `LEAD_DAILY_CAP` | Variable | Accepted leads per 24 hours. Default 100, maximum 1000 |
| `LEAD_VISITOR_EMAIL_PER_DAY` | Variable | Confirmations to one address per 24 hours. Default 1, maximum 3. `0` sends none |
| `LEAD_SALT` | Secret | Optional extra mixed into the IP hash |
| `SPEED_ALLOW_HOSTS` | Variable | Extra hostnames `/api/speed` may analyse |
| `SPEED_TOKEN` | Secret | Bearer token that may analyse a hostname outside the list |
| `SPEED_PER_HOUR` | Variable | Calls per IP per hour. Default 12, maximum 120 |
| `PSI_API_KEY` | Secret | Optional Google PageSpeed key |

### Turnstile widget

The widget is drawn on the scan's contact step. The browser never calls siteverify. `POST /api/lead` does, and it requires `success`, the action `lead`, and a hostname of `marvzstudio.com`, `www.marvzstudio.com`, `marvzstudio.co.uk` or `www.marvzstudio.co.uk` (plus any real hostname in `TURNSTILE_HOSTNAMES`).

1. In the Cloudflare dashboard open **Turnstile → Add widget**.
2. Name it (for example `Marvz lead form`). Choose **Managed**.
3. Add the hostnames the form is actually served from: `marvzstudio.com`, `www.marvzstudio.com`, `marvzstudio.co.uk`, `www.marvzstudio.co.uk`. Add a `pages.dev` preview hostname too if you test the form there, and put that same hostname in `TURNSTILE_HOSTNAMES`. Do not rely on `localhost` for production: the function ignores it.
4. Create the widget. Copy the **site key** into the Pages project as the variable `TURNSTILE_SITE_KEY`. Copy the **secret key** in as the secret `TURNSTILE_SECRET_KEY`. Do not commit either value, and do not put the secret in the site key variable (that one is public: `GET /api/lead` repeats it to the browser).
5. Redeploy so the function can see them.
6. Open `/scan/`, finish the questions and confirm the Turnstile checkbox appears above the button. Submit once. A second submit of the same page needs a fresh check: tokens are single-use, and the page resets the widget when the save is refused.

If you later add a Content-Security-Policy, allow `https://challenges.cloudflare.com` in `script-src` and `frame-src`. This site does not send a CSP today.

Until both keys are in place the form fails safe: nothing is written to D1 and Resend is not called, even if `RESEND_API_KEY` is set. There is no switch to turn that off.

Without the database the scan still works; the visitor is told to keep their report link, and no email is sent, because the daily caps live in D1. **See your leads** in the D1 Console:

```sql
SELECT created_at, qualified, name, business, email, whatsapp, leak, currency, recommended, budget, timeline FROM leads ORDER BY id DESC LIMIT 50;
```

The `status` column is there for you to track follow-up (`UPDATE leads SET status = 'contacted' WHERE id = 12;`).

## Marvin website (/marvin/)

A full website that presents Marvin and sells the work. It links from the main header ("Marvin").

| Page | What it is |
|---|---|
| `/marvin/` | Home: hero with two word wheels ("builds *[websites / online stores / AI receptionists / chatbots / mobile apps / CRMs / ERPs…]* that *[sell / convert / book…]*"), an animated character whose eyes follow the pointer, work tabs by service, services, the night-shift AI scene, stacking process cards, guarantees and prices, and a call to action |
| `/marvin/work/` | Every service with its best projects |
| `/marvin/work/websites/`, `stores/`, `ai/`, `apps/`, `systems/` | One page per service. Each project shows the problem, how it was fixed, the steps and the result, with a link to the live site and an "I want one like this" button |
| `/marvin/process/` | How it works, what the client does at each step, pricing, add-ons, care plans, guarantees and FAQ |
| `/marvin/book/` | Book a free 20-minute call on Google Meet, Zoom or WhatsApp, at a time shown in the visitor's own time zone |

Every page has the **AI receptionist** (bottom right). It answers questions about projects, prices, timelines and the process, and always points to booking a call or WhatsApp.

### Editing

- **All the content is in `marvin/kb.js`**: services, the projects on each service page (with problem, fix, steps and result), prices, process, guarantees, FAQ, booking hours and the WhatsApp number. The pages, the receptionist and the booking page all read from it. After editing, run:

  ```bash
  node scripts/marvin-site.js   # rebuilds every page in marvin/
  node scripts/seo.js           # refreshes sitemap.xml
  ```

- Prices in `kb.js` mirror `pricing.js`. If you change one, change the other.
- **Your photo:** save a portrait (4:5, about 800×1000) as `assets/marvin.jpg` and it replaces the illustrated character in the hero. Until then, the character shows.
- Files: `marvin/marvin.css` (all pages), `marvin/site.js` (menu, reveals, receptionist), `marvin/marvin.js` (home motion), `marvin/book.js` (booking). GSAP, ScrollTrigger and Lenis are in `marvin/vendor/`. Fonts: Bricolage Grotesque, Fraunces, Geist and Geist Mono from Google Fonts.

### Turning on the live AI receptionist and bookings (Cloudflare)

Both work without any setup: the receptionist answers from `kb.js` in the browser, and a booking ends with a pre-written WhatsApp message. To switch on the full versions:

1. **AI receptionist (Claude):** add the secret `ANTHROPIC_API_KEY` under Settings → Variables. `functions/api/assistant.js` then answers with Claude (`claude-opus-5-5`), using only the facts in `kb.js`. With the `DB` binding, each visitor is limited to 30 questions an hour. Add `ASSISTANT_HOSTS` if you test on a preview domain.
2. **Bookings:** run `migrations/0003_bookings.sql` on the D1 database (it also needs `0002_rate_limits.sql`). `functions/api/book.js` then saves each booking, blocks double-booking of a time, and, with `RESEND_API_KEY`, `LEAD_FROM` and `LEAD_NOTIFY` set, emails you the details so you can send the Meet or Zoom invite. Bookings are in the `bookings` table; set `status` to `cancelled` to free a time.
3. **Optional live calendar:** put a Google Calendar appointment schedule or Cal.com link in `CONTACT.calendarUrl` in `kb.js` and the booking page offers it too. That route creates Meet or Zoom links automatically.

Hours are Monday to Friday, 9:00–18:00 Bolivia time, in 30-minute starts (`HOURS` in `kb.js`).

### Tests

```bash
python3 -m http.server 4173 &
node tests/marvin.e2e.js              # 6 devices, every page: layout, images, links, tabs, word wheels, receptionist, booking
node tests/marvin.functions.test.mjs  # /api/book and /api/assistant
```

## Case studies

Three projects have a full case study page: Haras La Alhambra, Fogo de Chão Ventura Sur and RestoBar OS. Each page is at `/work/<slug>/`, with a Spanish version at `/work/<slug>/es/`.

- The text for both languages is in the `CASES` list at the top of `scripts/case-studies.js`. Edit it there, then run:

  ```bash
  node scripts/case-studies.js
  node scripts/seo.js
  ```

  The first command rewrites the pages in `work/`, and the second adds them to `sitemap.xml`.
- Extra screenshots are in `assets/case/`, and the share images are `assets/case/<slug>-og.jpg`.
- On the main site, the case studies appear at the top of the List view, and as a "Read the case study" button in the project drawer. That button shows for the projects listed in `CASE_STUDIES` at the top of `app.js`.
- To add a case study, add an entry to `CASES` and its slug to `CASE_STUDIES`, then run both commands.

## Analytics

The Vercel Web Analytics loader (`/_vercel/insights/script.js`) is not included. Nothing is sent from the page. Page views can be turned on with no code: Cloudflare dashboard → **Workers & Pages** → this project → **Metrics** → **Enable** under Web Analytics. Cloudflare injects the beacon on the next deployment.

`window.va` is still defined as an in-memory queue so existing `va()` calls (and `tests/e2e.js`) do not throw. Those names are not delivered anywhere, including to Cloudflare Web Analytics:

| Event | When | Extra data |
| --- | --- | --- |
| Project Open | A project drawer opens | project |
| Live Site Click / Case Study Click | A link to the live site or a case study is clicked | project |
| Pricing Open | The Pricing overlay opens | from (header, hero, list, link, case-study) |
| Package Chosen / Add-on Added | A package or add-on is picked | package, market, from / addon |
| Calculator Used | The commission calculator is moved for the first time | — |
| Market Switch | The visitor changes the pricing market | to |
| Quote WhatsApp / Quote Copied | The pricing quote is sent or copied | package, total |
| Funnel Open | "Start a project" opens | from |
| Funnel Step | The visitor reaches step 2, 3 or 4 | step |
| Funnel WhatsApp | The funnel's "Send on WhatsApp" is clicked | service, budget |
| Language Switch | EN/ES is switched | to |
| Case Live Site / Case Pricing / Case Start Project | Buttons on a case study page | project |
| Scan Start / Scan Step / Scan Hook | The Leak Scan starts, each question, the headline number is shown | from, h / step / leak |
| Scan Lead / Scan WhatsApp / Scan Share | The form is sent, a WhatsApp button or the report link is used | qualified, rec, saved / kind |
| Scan Nudge / Services Scan / Services WhatsApp | The "before you go" card shows, Services page buttons | trigger / service |

Those names used to be Vercel custom events. They are only queued in the browser now, so a funnel comparison needs a separate analytics tool if you want it again.

## English and Spanish

The whole site, including the WhatsApp message, is in English and Spanish. Visitors whose browser is set to Spanish get Spanish automatically. Anyone can switch with the EN/ES button in the header, and the site remembers their choice.

- Share `https://marvzstudio.com/?lang=es` to open the Spanish version directly.
- Static page text is English in `index.html`. Elements opt in with `data-i18n="key"` (or `data-i18n-attr` for labels and placeholders), and the Spanish text for each key is in `i18n.js`.
- Project text and other script-written text are in `app.js`, as described above.
- If you change some English text in `index.html`, update the matching key in `i18n.js` too.

## SEO and sharing

- `assets/og.jpg` is the 1200×630 preview image shown when the link is shared on WhatsApp, iMessage, LinkedIn or X.
- `index.html` has a canonical URL, Open Graph and Twitter tags, and JSON-LD (the studio plus every project). It also has a `<noscript>` list of all projects, which search engines and visitors without JavaScript see.
- `robots.txt`, `sitemap.xml` and `site.webmanifest` (home-screen icons) are in the root.
- `_headers` (Cloudflare Pages) caches `/assets` for a week and adds the same security headers as `vercel.json`. Pages does not read `vercel.json`; that file stays so the current Vercel project is unchanged.
- The public origin is `https://marvzstudio.com`, set in `index.html`, the case study pages under `work/`, `robots.txt`, `sitemap.xml`, `scripts/seo.js`, `scripts/case-studies.js` and `admin/seo-core.js`. After editing those generators, run `node scripts/seo.js` and `node scripts/case-studies.js`.

## Test

An end-to-end Playwright check runs the canvas, drawer, index, list view, About, Pricing, the case studies, the analytics events and the whole WhatsApp funnel on desktop, laptop, tablet and three phones. It then repeats the key flows in Spanish and switches between the two languages:

```bash
python3 -m http.server 4173 &
node tests/e2e.js            # MOTION=1 to run with animations on
```

Screenshots are saved to `tests/screenshots/`.

The lead funnel has its own checks: the scan's qualified and unqualified paths in English and Spanish on desktop and a phone, a shared report link, the Services page and the new entry points (`node tests/funnel.e2e.js`, same local server). The Pages Functions are tested without Cloudflare, against Node's built-in SQLite:

```bash
node tests/functions.test.mjs
```

## Deploy

Cloudflare Pages, free plan, connected to this GitHub repo. No build step. The Pages Functions in `functions/` (lead capture and the speed test) are deployed automatically; see Lead funnel for their one-time setup.

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | empty |
| Build output directory | `/` (repository root) |
| Production branch | `claude/gallant-ramanujan-83g9dq` |

Custom domains, both added on the Pages project (Cloudflare issues the certificates): `marvzstudio.com` as the primary hostname, and `marvzstudio.co.uk`. Both serve this same static site. Point DNS using the records Pages shows after each domain is added. There is no redirect between the two domains in the repo.

`vercel.json` is unchanged and unused by Pages. Publishing from `/admin` still commits to GitHub; Pages rebuilds that commit. The admin screen's wording still mentions Vercel.
