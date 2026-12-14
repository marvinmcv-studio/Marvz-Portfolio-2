# Master prompt: rebuild the agency website (Hormozi-style offer, case-study layout)

> **How to use this file:** hand the whole thing to your coding agent as the task. Fill in the `{{PLACEHOLDERS}}` in section 0 first (or let the agent ask). Everything else is a spec to follow exactly.

---

## Role and goal

You are building the website for **{{AGENCY_NAME}}**, a studio that designs and builds websites, online stores, AI receptionists and chatbots, mobile apps, and CRMs/ERPs for businesses.

The site has one job: **turn a visitor into a booked 20-minute call.** It is not a gallery. Every page sells an outcome, proves it with live projects, removes the risk, and ends in one obvious next step.

This spec is copied from a working reference site (the founder's personal studio site), which already converts. Reproduce its **structure, copy style, page layout and data model**. Two things change: the voice moves from "I" to **"we"**, and the brand is the agency's. The projects are the same, plus any extra ones the agency has.

---

## 0. Fill these in before you start

| Placeholder | Meaning |
|---|---|
| `{{AGENCY_NAME}}` | Agency brand name |
| `{{DOMAIN}}` | Production domain, e.g. `https://example.com` |
| `{{WHATSAPP}}` | WhatsApp number, digits only with country code |
| `{{CITY}}` | Where the team is based ("Built in {{CITY}}, for businesses everywhere") |
| `{{COUNTRY}}` | Home country, used in the FAQ ("Do you work outside {{COUNTRY}}?") |
| `{{SLOTS}}` | New projects taken per month (reference uses 4; an agency might use 6–8) |
| `{{PROJECT_COUNT}}` | Number of live projects (reference says 50) |
| `{{AI_COUNT}}` | AI assistants shipped (reference says 7) |
| `{{FOUNDER}}` | Founder name, for the "who's behind it" line |
| `{{CALENDAR_URL}}` | Optional live calendar link (Cal.com / Google appointment page), or empty |

If any are missing, ask once, then use sensible placeholders and list them at the end of your report.

---

## 1. The copy rules (non-negotiable)

Write every line with **Alex Hormozi's value equation**:

> **Value = (Dream outcome × Perceived likelihood) ÷ (Time delay × Effort & sacrifice)**

So every section does at least one of these:

1. **Dream outcome up front.** Lead with money and customers, not with design. "More enquiries from the same traffic." "Keep 100% of every sale." "Every message answered in seconds. 24/7."
2. **Raise the likelihood.** Live projects you can open on a phone, real numbers, named clients, written guarantees.
3. **Cut the time.** Always state the launch time: "Live in 2–3 weeks." "Prototype in 1–2 weeks."
4. **Cut the effort.** Done for you. "Your part: 20 minutes and your honest numbers." Copy written for them. Pay in installments, in their currency.
5. **Stack the value.** Show what it's worth bought separately (crossed out), name the free bonuses and their value.
6. **Real scarcity.** "We take {{SLOTS}} new projects a month." Only use it if it's true.

Style:

- **Direct and outcome-first.** Short sentences. Name the pain in plain words ("Twenty messages per box", "Paper tickets, a kitchen that loses orders at peak hour").
- **Who it's for, every time.** Every service and package says exactly who it's for and what they get.
- **No jargon, no filler.** Never "cutting-edge", "seamless", "leverage", "solutions", "elevate", "unlock", "in today's digital world". If a sentence would fit on any agency's site, rewrite it.
- **No em-dash chains, no exclamation marks, no emoji** in body copy.
- **Facts only.** Every project claim must come from the live project. Never invent metrics, percentages or testimonials. If a number isn't real, say the outcome in words instead.
- **No competitor or platform brand names** in the copy (say "delivery apps", "booking sites", "all-in-one platforms").
- Every page ends in one CTA: **Book a free 20-minute call**, with **WhatsApp us** as the secondary.

The core argument the whole site makes:

> "You don't need a prettier website. You need more customers. Every slow page, every unanswered message and every confusing checkout is money walking to your competitor. We find where it leaks, then build the thing that plugs it."

---

## 2. Information architecture

```
/                       Home
/work/                  All work, grouped by service
/work/websites/         Service page + case studies
/work/stores/
/work/ai/
/work/apps/
/work/systems/
/process/               How it works + pricing (#pricing) + guarantees + FAQ
/book/                  Book a free call (Google Meet, Zoom or WhatsApp)
```

**Single source of truth.** Put all content in one data file (e.g. `content/kb.(js|ts)`) with these exports: `CONTACT`, `HOURS`, `MEETING_TYPES`, `CATEGORIES`, `PROJECTS`, `PRICING`, `GUARANTEES`, `PROCESS`, `FAQ`. Every page, the AI receptionist and the booking flow read from it. Adding a project = adding one object, nothing else. Use whatever framework the agency repo already uses; if none, a static generator script that writes HTML from the data file is fine and fast.

---

## 3. Page-by-page layout

### 3.1 Global

- **Nav:** brand (left) · "Work ▾" dropdown listing each service with its one-line outcome under it · "How it works" · "Pricing" · right side: `WhatsApp` (ghost button, hidden on small screens) + `Book a call` (solid accent button) + burger for mobile.
- **Mobile sheet menu:** Home, each service, How it works, Pricing, then two big buttons: "Book a free call", "WhatsApp us".
- **CTA band** (before every footer): kicker "● {{SLOTS}} new projects a month" · big title (page-specific, e.g. "Let's build something *that pays for itself.*") · sub: "Book a free 20-minute call. You'll leave with a plan to get more customers from your website, even if we never work together." · buttons: Book a free call → / WhatsApp us · fine print: "Google Meet · Zoom · WhatsApp · English or Spanish".
- **Footer:** brand + one line ("Websites, stores, apps, systems and AI that pay for themselves. Built in {{CITY}}, for businesses everywhere.") · columns Work / Studio / Talk · giant outlined brand wordmark · © line.
- **AI receptionist widget** (bottom-right floating button on every page): "Ask our AI receptionist · Prices, projects, timelines". Opens a chat panel. See section 7.

### 3.2 Home

In this order:

1. **Hero.** Eyebrow: "● Taking {{SLOTS}} new projects this month" and "{{CITY}} → clients worldwide". Headline with two rotating words:
   `{{AGENCY_NAME}} builds [websites | online stores | AI automations | chatbots | AI receptionists | mobile apps | CRMs | ERPs | booking systems] that [sell. | convert. | think. | book. | scale. | never sleep. | get paid. | grow.]`
   (Include a screen-reader-only full sentence.)
   Lead: "Most websites cost you money. Slow pages, unanswered messages, carts nobody finishes. We build the kind that pays for itself: it answers customers in seconds, books them and takes their money, even at 3 a.m. **{{PROJECT_COUNT}} live projects.**"
   CTAs: "Book a free 20-min call →" / "See the work". Proof row: **{{PROJECT_COUNT}}** live projects · **{{AI_COUNT}}** AI assistants shipped · **2–5** weeks to launch.
   Visual: team photo or illustrated mascot, with three floating status chips ("New order · Hattori", "Booking confirmed ✓", "AI replied in 3 s").
2. **Marquee** of services (alternate plain and italic accent words).
3. **Manifesto** ("Here's the deal"): the core argument from section 1, words revealing on scroll.
4. **Stats row:** {{PROJECT_COUNT}} live websites & apps · {{AI_COUNT}} AI assistants answering right now · 20+ industries · 0% commission on your sales.
5. **Work tabs** ("Selected work · pick what you need" / **"Proof, *not promises.*"**): one tab per service with project count as superscript. Each panel: the service pitch + "Every [service] project, with the problem and the fix →" + 4 project cards (browser-frame screenshot, sector, name, one-line result). Cards link to the case study anchor on the service page.
6. **Services list** ("What we build" / **"Five ways to *make more money.*"**): numbered rows 01–05: service name · outcome · price · thumbnail that appears on hover · ↗.
7. **The AI part** ("Your best employee *never sleeps.*"): lead "It's 3 a.m. You're asleep. Your AI receptionist just answered a price question, booked a table and sent a warm lead to your WhatsApp…". Animated scripted chat demo + a list of named assistants we've shipped (HattorIA, Kleber, Rosar-IA, Pollit-IA, Rio-IA, Zapi-IA, LeonIA…) each with what it does. CTAs: "See the AI receptionists →" / "Try ours now" (opens the widget).
8. **Process** ("From first call *to launch day.*"): the five steps, each with "**Your part:** …" and a time label.
9. **Offer** ("The risk is on us" / **"If it doesn't work, *we fix it free.*"**): guarantee cards + the three package cards + "Apps, CRMs & ERPs · Fixed quote · 20-min call". Link "Full pricing →".
10. **Project wall** ("{{PROJECT_COUNT}} projects. *One standard.*"): columns of screenshots scrolling at different speeds.
11. CTA band, footer.

### 3.3 Service page (`/work/<service>/`): THE key template

This is the layout the owner wants copied exactly.

1. **Breadcrumbs:** Home / Work / [Service].
2. **Hero:** `<h1>` = title + italic accent ending (e.g. "Websites *that close.*"). Lead = the service pitch. CTAs: "Book a free call →" (links `/book/?topic=<service>`) and "Ask our AI the price" (opens the widget pre-filled with "How much would [service] cost for my business?").
3. **Facts strip** (3 columns): **The outcome** · **Investment** · **Timeline**.
4. **Service pills:** switch between the five services, current one highlighted.
5. **"Who it's for"**: one short paragraph naming the buyer (add a `for` field per category; draft it from the projects: e.g. websites → "Businesses whose site is slow, dated or a social page, and whose customers check them online before buying").
6. **"What you get"**: the 5 bullet `gets`.
7. **Case studies** (kicker "● N live projects", heading **"The problem. *The fix.* The steps."**). For **each** project, one full-width two-column block (stacked on mobile), alternating sides:
   - **Left:** screenshot in a browser frame (fake address bar showing the domain), linked to the live site. Under it: "Visit live site ↗" and, if it exists, "Full case study →".
   - **Right:**
     - `01 · Sector` (mono, small)
     - **Project name** (big)
     - Tag chips
     - **● Before: the problem** (red dot): `problem`
     - **● After: how we fixed it** (green dot): `fix`
     - **● The steps** (third accent dot): numbered `steps`
     - **Result** callout box (accent border): `result`
     - Button **"We want one like this →"** linking `/book/?topic=<service>&ref=<slug>` so the booking form arrives pre-filled.
   - If the agency has real "before" screenshots, add a **before/after slider** on the media side (drag handle, keyboard accessible, labels "Before" / "After"). Never fake a "before" image; if none exists, show only the live site.
   - Each block has `id="<slug>"` so cards elsewhere deep-link to it.
8. **Mini process** ("How we'd do yours" / "Five steps. *No surprises.*").
9. CTA band: "Want [service] *like these?*".

### 3.4 All work (`/work/`)

Hero: "Pick your problem. *See how we solved it.*" Lead: "Every project below is live. Open it on your phone. Then read what was broken, what we built and how, step by step." Then one section per service: kicker = outcome, h2 = title + accent, "See all N →", 3 cards.

### 3.5 Process + pricing (`/process/`)

1. Hero: "No jargon. No hourly surprises. *Here's exactly how it goes.*" Lead: "Most agencies make the process feel complicated so the price feels justified. Ours is five steps. You'll always know what's happening, what it costs and what we need from you."
2. Timeline of the five steps (big numbers, time, description, "Your part").
3. **"Three things *nobody tells you.*"** (Before you hire anyone):
   - *A pretty site isn't a profitable one.* Visitors decide in about three seconds whether to stay. Speed, one clear message and one obvious next step beat any animation. We design the money path first, then make it beautiful.
   - *Speed of reply is the sale.* The business that answers first usually wins the customer. That's why every build can come with an AI receptionist: it answers in seconds and hands you the warm ones.
   - *Own your customers.* Marketplaces and delivery apps rent you customers and keep a cut of every sale. A store and a customer list you own pay you back every month, forever.
4. **Pricing** (`#pricing`), "One fixed price. *Agreed before we start.*":
   - Three package cards. Middle one (Full House) highlighted with a "Most popular / Best value" badge. Each card: weeks, name, **promise line**, price, "Save X%" + crossed-out "bought separately" value, **"Best for: …"**, 5 highlights, "Free bonuses, worth $X" list with crossed-out values, guarantee line, "Or 2 payments of …", buttons "Choose [name]" and "See one we built" (links its case study).
   - Add-ons table, care plans table, custom-work note, payment note.
   - **Comparison table** "Every way to get a website that sells, *side by side*": DIY · All-in-one platform · Agency · {{AGENCY_NAME}} Full House, across Upfront / Every month / Cut of each sale / Who owns it / Live in.
   - **Middlemen calculator** "What are the middlemen *really costing you?*": sliders for monthly sales through apps/booking sites, their commission (5–35%), share moved to own site; outputs yearly loss, yearly savings after ~3% card fees, payback in months, 3-year total.
   - Guarantee cards.
5. **FAQ** ("Straight *answers.*") as `<details>` accordions.
6. CTA band.

### 3.6 Book (`/book/`)

Left: "Book a free *20-minute call.*" "No pitch deck. No pressure. We look at your business together and you leave with:" 1) **Where you're losing customers** right now, and roughly what it costs you. 2) **What we'd build first** to fix it. 3) **A fixed price and a launch date**, in writing, within 48 hours. "Even if we never work together, you keep the plan." Plus "Rather just text? WhatsApp us".

Right, a 4-step form: 1) Meeting type (Google Meet / Zoom / WhatsApp call) 2) Day picker 3) Time slots shown in the **visitor's time zone** 4) Name, email, WhatsApp (optional), business/website (optional), "What do you need?" chips (each service + "Not sure yet", pre-ticked from `?topic=`), notes, honeypot field. Summary line, submit "Book my free call →". Success state: "You're booked." + Add to Google Calendar / Download .ics / Confirm on WhatsApp. Store the booking server-side, block double-booking of a slot, rate-limit, and notify the team.

Hours: Mon–Fri 9:00–18:00 team time, 30-min slots, 21 days ahead, 12 h minimum notice.

---

## 4. Content: services (`CATEGORIES`)

```js
export const CATEGORIES = [
  {
    id: "websites", path: "/work/websites/", tab: "Websites",
    title: "Websites", em: "that close.",
    pitch: "Your website is your best salesperson or your worst. Most are the worst: slow, vague, and they leave the customer to figure it out. We build the other kind. Fast, clear, and every page ends in one obvious next step.",
    for: "Businesses whose customers check them online before buying, and whose site is slow, dated, a PDF or just a social page.",
    outcome: "More enquiries from the same traffic.",
    gets: ["A site that loads fast and looks premium on every phone", "Copy written to sell, not to fill space", "Show up on Google Search and Google Maps", "Every enquiry lands on your WhatsApp, already written out", "Prices, menus and photos you change yourself"],
    price: "From US$2,900", time: "Live in 2–3 weeks",
    projects: ["haras-la-alhambra", "fogo-de-chao", "helibol", "macororo", "rosario-travel", "isotek"],
  },
  {
    id: "stores", path: "/work/stores/", tab: "Online stores",
    title: "Online stores", em: "that sell while you sleep.",
    pitch: "Marketplaces and delivery apps take up to 30% of every sale and own your customer. Your own store keeps 100% of the money and every customer's number. We build stores people actually finish buying from.",
    for: "Shops, brands and distributors selling through marketplaces, delivery apps or WhatsApp chats who want to own the sale and the customer.",
    outcome: "Keep 100% of every sale.",
    gets: ["Catalog, cart and checkout built for thumbs", "Card payments or orders straight to WhatsApp", "Search that finds the product from a plain description", "Bundles, promos and countdowns for campaigns", "No commission on your sales. Ever."],
    price: "From US$3,800", time: "Live in 4–5 weeks",
    projects: ["sarumadi", "cosmet", "iri-cookies", "extracto-importado", "bencar", "sccs-store", "bolivia-fitness", "don-corte-fino"],
  },
  {
    id: "ai", path: "/work/ai/", tab: "AI & chatbots",
    title: "AI receptionists, chatbots & automations", em: "that never sleep.",
    pitch: "Every unanswered message is a customer who bought from someone else. An AI receptionist answers in seconds, in any language, at 3 a.m. It knows your prices, your stock and your hours, takes the order or the booking, and hands the warm ones to you.",
    for: "Restaurants, hotels, shops and sales teams drowning in the same questions on WhatsApp and losing orders when nobody answers fast.",
    outcome: "Every message answered in seconds. 24/7.",
    gets: ["An assistant trained on your business: menu, rooms, catalog, herd", "Answers in the customer's language", "Takes orders and bookings and sends them to WhatsApp", "Hands over to a human the moment it should", "Automations that move data between your tools while you sleep"],
    price: "From US$1,290 + US$69/month", time: "Live in 1–2 weeks",
    projects: ["hattori", "haciendas-urucu", "hoteles-rosario", "chickens-kingdom", "bencar", "spc"],
  },
  {
    id: "apps", path: "/work/apps/", tab: "Mobile apps",
    title: "Mobile apps", em: "people keep.",
    pitch: "An app is only worth it if people open it twice. We design apps around one habit, the thing your customer already wants to do, and make it take three taps instead of ten. They install from the browser or the stores and work offline.",
    for: "Founders and businesses with a daily customer habit to own: training, bookings, walks, learning, loyalty.",
    outcome: "An app on your customer's home screen.",
    gets: ["iPhone and Android from one build", "Installs straight from your website, no store wait", "Works offline and sends updates", "Clickable prototype before a line of code", "Built to be used daily, not downloaded and forgotten"],
    price: "Fixed quote after a 20-min call", time: "Prototype in 1–2 weeks",
    projects: ["fuerzaflow", "firuwalk", "bloom", "sccs-sis", "volt-lab"],
  },
  {
    id: "systems", path: "/work/systems/", tab: "CRMs & ERPs",
    title: "CRMs, ERPs & back offices", em: "built around your team.",
    pitch: "Off-the-shelf software makes your team work its way. Then you pay per seat, forever, for features nobody uses. We build the system your business actually runs on: orders, customers, stock, staff and reports, on the phones your team already has.",
    for: "Owners running the business on paper, spreadsheets and five apps, who find out how the day went the next morning.",
    outcome: "One place to run the business. From your phone.",
    gets: ["Orders, customers, stock and staff in one place", "Roles and permissions for every person", "The day's numbers sent to your WhatsApp", "Works on the phones your team already owns", "You own it. No per-seat fees."],
    price: "Fixed quote after a 20-min call", time: "First module in 3–5 weeks",
    projects: ["restobar-os", "zapi-piza", "sccs-student-os", "sccs-sis", "founders-ai", "pizza-rio"],
  },
];
```

---

## 5. Content: projects (`PROJECTS`)

Every fact below comes from the live project. Keep the wording. `problem` renders as **Before**, `fix` as **After / how we fixed it**, `result` as the **Result** callout. Screenshots: capture each live URL at 1440×900 (desktop) and save as `/assets/work/<slug>-sm.webp` (~1200 px wide) and `-xs.webp` (~480 px). A project can sit in two services (e.g. Bencar, SCCS SIS); keep one object and list the slug in both.

```js
export const PROJECTS = {
  "haras-la-alhambra": {
    name: "Haras La Alhambra", sector: "Equestrian · Santa Cruz", url: "https://haras-la-alhambra.vercel.app/",
    tags: ["Art direction", "Scroll film", "AI assistant", "Bilingual"],
    problem: "Thirty years of champion Arabian and Spanish horses, and nothing online that looked as good as the animals. Buyers, riders and parents all wanted different things and had no clear path to any of them.",
    fix: "A cinematic, bilingual site that plays a film through the letters of ALHAMBRA, gives every visitor their own path (bloodlines, riding school, events) and ends each one in a booked visit. “Spirit”, an AI assistant, answers questions at any hour.",
    steps: ["Mapped the four kinds of visitor and what each one needs to see to book a visit", "Art-directed the film and the type so the site feels as premium as the horses", "Wrote the copy in Spanish and English, chapter by chapter", "Trained Spirit on the bloodlines, lessons and services, then launched"],
    result: "One site that sells horses, lessons and events, with an assistant that never misses a question.",
  },
  "fogo-de-chao": {
    name: "Fogo de Chão Ventura Sur", sector: "Restaurant · Santa Cruz", url: "https://fogo-de-chao-ventura-sur.vercel.app/es",
    tags: ["Restaurant", "Reservations", "6 languages", "CMS"],
    problem: "A churrascaria in a mall full of tourists, with a menu that only made sense if a waiter explained it. Reservations came by phone, in one language.",
    fix: "A warm, editorial site that explains the ritual before guests arrive: the cuts, the Market Table, the weekly specials. Reservations go straight to WhatsApp, in six languages.",
    steps: ["Photographed the experience as a story, from fire to table", "Wrote the menu so a first-timer understands it in one scroll", "Built WhatsApp reservations and a panel to update specials", "Translated into six languages for the tourist traffic"],
    result: "Tourists book before they arrive and already know what to order.",
  },
  helibol: {
    name: "Helibol", sector: "Aviation · Bolivia", url: "https://helibol.vercel.app/es",
    tags: ["Corporate", "Fleet", "Bilingual", "Lead generation"],
    problem: "A helicopter operator flying since 1988, selling to mining companies, rescue teams and VIPs, with a site that didn't say any of that clearly.",
    fix: "A bold site organised by mission (energy and mining, MEDEVAC, firefighting, cargo, VIP) with the fleet, the safety record and a 24/7 emergency line one tap away.",
    steps: ["Split the offer by who's buying and why", "Put safety and 38 years of experience above the fold", "Built a fleet showcase and enquiry paths per mission", "Added a 24/7 emergency line on every page"],
    result: "Every type of buyer finds their mission and the right contact in seconds.",
  },
  macororo: {
    name: "Macororó 16 | 17", sector: "Real estate · Santa Cruz", url: "https://macororo-16-17.vercel.app/",
    tags: ["Real estate", "3D scroll", "Unit explorer"],
    problem: "Two 37-floor towers to sell off-plan. Buyers can't walk through a building that isn't finished.",
    fix: "A launch site with a 3D scroll sequence and a live explorer of floors, availability, interiors and views, all on real photography.",
    steps: ["Turned the renders into a 3D scroll sequence", "Built a floor-by-floor explorer with live availability", "Added views and interiors for every level", "Every unit ends in a visit request"],
    result: "Buyers tour the building from their phone and arrive knowing which unit they want.",
  },
  "rosario-travel": {
    name: "Rosario Travel", sector: "Travel · Andes", url: "https://rosario-travel.vercel.app/",
    tags: ["Booking engine", "AI concierge", "6 languages", "Team portal"],
    problem: "Private journeys across the Andes sold over long email threads. Every quote took days, and travellers drifted off to agencies that answered faster.",
    fix: "A scroll-driven film follows the route, journeys book with live departures, and Rosario AI plans trips in six languages. The team runs bookings, stays and leads from its own portal.",
    steps: ["Turned each journey into a bookable product with live departures", "Built a scroll film that sells the route", "Trained Rosario AI to plan trips in six languages", "Gave the team a portal for bookings, hotels and leads"],
    result: "Travellers plan and book in one visit, in their own language.",
  },
  isotek: {
    name: "ISOTEK LATAM", sector: "Industrial engineering · LATAM", url: "https://isotek-amber.vercel.app/es",
    tags: ["B2B", "Portfolio", "CMS", "Bilingual"],
    problem: "An EPC company doing serious industrial work across Latin America, presented like a brochure from 2010.",
    fix: "A bilingual site drawn like a single-line electrical diagram, with the project portfolio up front and a content studio the team updates themselves.",
    steps: ["Built the visual language from their own engineering drawings", "Organised services by what the client needs built", "Put finished projects front and center", "Handed over a studio to publish projects and news"],
    result: "Engineers and procurement teams see proof first, then ask for a quote.",
  },
  sarumadi: {
    name: "Sarumadi", sector: "Hardware store · Santa Cruz", url: "https://sarumadi-srl.vercel.app/",
    tags: ["E-commerce", "500 products", "AI shopping assistant", "WhatsApp orders"],
    problem: "500 tools from a dozen brands, and customers who know the job, not the part number. They called, waited, and often gave up.",
    fix: "An online store where shoppers search by department and brand, or just describe the job to an AI assistant that finds the right product. The cart goes to WhatsApp as a ready order.",
    steps: ["Structured 500 products by department and brand", "Trained an assistant to match a plain description to the right tool", "Turned the cart into a WhatsApp order with totals", "Added showroom visit booking for big purchases"],
    result: "Customers find the right tool without calling, and orders arrive already written out.",
  },
  cosmet: {
    name: "Cosmet", sector: "Luxury beauty · Bolivia", url: "https://cosmet-sable.vercel.app/",
    tags: ["E-commerce", "Luxury", "Catalog", "Appointments"],
    problem: "Selling Chanel, Dior and Guerlain since 1975, but the website felt nothing like the stores.",
    fix: "A luxury store with 60+ houses, new arrivals, gift sets and in-store appointments across three cities, designed to feel like walking into the boutique.",
    steps: ["Designed an editorial look that matches the brands it sells", "Built the catalog by house, category and gift set", "Added in-store appointment booking in three cities", "Made new arrivals easy for the team to publish"],
    result: "The online store feels as premium as the counter, and it books appointments.",
  },
  "iri-cookies": {
    name: "IriCookies", sector: "Bakery · Santa Cruz", url: "https://iri-cookies.vercel.app/",
    tags: ["E-commerce", "Build-a-box", "Scheduling", "WhatsApp"],
    problem: "Every order was a WhatsApp back-and-forth: which flavours, how many, what day, what time. Twenty messages per box.",
    fix: "A shop where customers build a box of 6 or 12, pick the day and time, and send one confirmed order to WhatsApp.",
    steps: ["Turned the flavour list into a build-a-box picker", "Added day and time slots for pickup or delivery", "Sent the finished box to WhatsApp as one message", "Kept the brand loud: pink, black and fun"],
    result: "One message per order instead of twenty.",
  },
  "extracto-importado": {
    name: "Extracto Importado", sector: "Fragrance · Bolivia", url: "https://extracto-importado-beryl.vercel.app/",
    tags: ["E-commerce", "Black Friday", "Bundles", "AI assistant"],
    problem: "156 fragrances and one big selling window: Black Friday. Customers couldn't smell them online and didn't know which to pick.",
    fix: "A store built for the campaign: clear pricing, bundles of two and four, free shipping to all nine departments, and an assistant that picks the right scent from what you like.",
    steps: ["Built the catalog around one clear price", "Created bundles that raise the order value", "Added a scent-finder assistant", "Launched with free nationwide shipping for the campaign"],
    result: "A store ready for its biggest week of the year, with an assistant doing the nose's job.",
  },
  bencar: {
    name: "Bencar", sector: "Apple reseller · Bolivia", url: "https://bencar-store.vercel.app/",
    tags: ["E-commerce", "3D motion", "AI receptionist", "WhatsApp checkout"],
    problem: "Selling Apple products next to the official store means looking just as premium, and answering every “is it original?” and “do you have it in blue?” instantly.",
    fix: "A 3D logo opens the site, the iPhone plays as you scroll, product pages turn through every angle and colour, and Kleber, an AI receptionist, answers from the live catalog. The bag goes to WhatsApp with totals in dollars and bolivianos.",
    steps: ["Built a 3D and scroll experience that matches Apple's standard", "Showed every angle and colour on product pages", "Trained Kleber on the full catalog and policies", "Sent the bag to WhatsApp with both currencies"],
    result: "A store that looks the part and answers every question before the customer asks twice.",
  },
  "sccs-store": {
    name: "SCCS Store", sector: "School store · Santa Cruz", url: "https://sccs-store-app.vercel.app/",
    tags: ["E-commerce", "Kits", "Pickup"],
    problem: "Back-to-school week meant lines, wrong sizes and parents guessing what their kid needed.",
    fix: "The official school store: families shop by grade, buy discounted kits and pick up at school.",
    steps: ["Organised the catalog by grade level", "Bundled uniforms into discounted kits", "Set up pickup at school instead of shipping", "Designed it in the school's colours"],
    result: "Parents order the right kit in minutes and skip the line.",
  },
  "bolivia-fitness": {
    name: "Bolivia Fitness", sector: "Supplements · 7 cities", url: "https://bolivia-fitness.vercel.app/",
    tags: ["E-commerce", "AI coach", "Campaigns", "CRM"],
    problem: "An official distributor in seven cities, competing with fakes and with sellers on social media.",
    fix: "A full store with a Black Friday campaign and countdown, a branch finder, nationwide shipping, and LeonIA, a free AI coach that builds a training plan and recommends supplements.",
    steps: ["Built the catalog by category and goal", "Added a campaign page with a live countdown", "Trained LeonIA to build plans and recommend products", "Connected branches and shipping in seven cities"],
    result: "The AI coach gives value first, then recommends what to buy.",
  },
  "don-corte-fino": {
    name: "Don Corte Fino", sector: "Premium beef · Santa Cruz", url: "https://new-don-corte-fino.vercel.app/en",
    tags: ["E-commerce", "Brand story", "Cut guide", "WhatsApp ordering"],
    problem: "A new breed (Wagyu × Angus) that nobody had heard of, at a premium price.",
    fix: "A brand site and shop that explains Wangus, guides you through every cut, sells signature boxes and takes orders on WhatsApp with delivery across the city.",
    steps: ["Told the breed's story so the price makes sense", "Built an interactive cut guide", "Created signature boxes as easy first orders", "Set up WhatsApp ordering with city delivery"],
    result: "Customers understand why it costs more, and order anyway.",
  },
  hattori: {
    name: "Hattori", sector: "Nikkei restaurant · Santa Cruz", url: "https://hattori-rose.vercel.app/",
    tags: ["AI ordering", "WhatsApp", "Menu", "Art direction"],
    problem: "Orders came in by WhatsApp at the busiest hour, when nobody had time to answer. Slow replies meant lost orders.",
    fix: "HattorIA, an ordering assistant, takes the full order on the website, suggests combos for the group size and sends it straight to the kitchen's WhatsApp. The menu is laid out like a card deck with real photos and prices.",
    steps: ["Photographed and priced the full menu", "Designed the menu as a card deck you swipe through", "Trained HattorIA on the menu, combos and delivery zones", "Connected finished orders to the kitchen's WhatsApp"],
    result: "Orders get taken at peak hour without a person typing a word.",
  },
  "haciendas-urucu": {
    name: "Haciendas Urucú", sector: "Cattle genetics · Bolivia", url: "https://haciendas-urucu.vercel.app/es/",
    tags: ["AI assistant", "Herd catalog", "3 languages", "WhatsApp"],
    problem: "Buyers from Brazil, Paraguay and Bolivia asked the same questions about every animal, in three languages, at all hours.",
    fix: "A site that shows the herd, award-winning genetics and upcoming auctions, with an AI assistant that knows every animal on the site and connects buyers to sales on WhatsApp.",
    steps: ["Built a herd catalog with genetics and results", "Listed auctions and shows with dates", "Trained the assistant on every animal, in three languages", "Handed qualified buyers to sales on WhatsApp"],
    result: "Every buyer question answered instantly. The sales team only talks to serious buyers.",
  },
  "hoteles-rosario": {
    name: "Hoteles Rosario", sector: "Hotels · Andes", url: "https://rosario-hotels.vercel.app/",
    tags: ["AI concierge", "Hotel booking", "Admin panel"],
    problem: "Four hotels, three cities, and guests asking about rooms, prices and transfers around the clock.",
    fix: "Guests check live availability and book online or on WhatsApp. Rosar-IA answers as a 24/7 concierge, and staff run bookings, arrivals and occupancy from an admin panel.",
    steps: ["Built live availability and pricing for four hotels", "Trained Rosar-IA on rooms, policies and the area", "Added WhatsApp booking for guests who prefer to chat", "Gave staff an admin panel with an occupancy calendar"],
    result: "A concierge that never sleeps and a front desk that sees every booking in one place.",
  },
  "chickens-kingdom": {
    name: "Chicken's Kingdom", sector: "Fast-food chain · 14 branches", url: "https://chickens-kingdom.vercel.app/",
    tags: ["Online ordering", "AI assistant", "Promotions", "WhatsApp"],
    problem: "14 branches and one phone line. Customers didn't know which branch was open or which promo was on.",
    fix: "Combos and weekly promos up front, a live “open now” count, a branch picker for delivery or pickup, and Pollit-IA, an assistant that builds the order and sends it to the right branch's WhatsApp.",
    steps: ["Put the week's promos where the eye lands first", "Built a branch picker with live opening status", "Trained Pollit-IA to build orders from a chat", "Routed each order to the right branch"],
    result: "The right order reaches the right branch, without anyone answering the phone.",
  },
  spc: {
    name: "SPC Impresores", sector: "Printing · Bolivia", url: "https://spc-3-0.vercel.app/",
    tags: ["B2B", "Quoting flow", "AI assistant"],
    problem: "Every print job is custom, so every enquiry started with ten questions before a quote was possible.",
    fix: "A services catalog, a step-by-step process and an on-site assistant that gathers the job details and sends a ready-to-quote request to WhatsApp.",
    steps: ["Organised services by industry: food, pharma, books", "Explained the process step by step", "Trained the assistant to collect quote details", "Sent complete requests to the sales team"],
    result: "Quotes start with all the details, not ten questions.",
  },
  "pizza-rio": {
    name: "Pizza Río", sector: "Pizza chain · 21 branches", url: "https://pizza-rio-orpin.vercel.app/",
    tags: ["Online ordering", "AI assistant", "Admin & reports"],
    problem: "21 branches, daily promos, and no single view of what was selling where.",
    fix: "An ordering site with daily promos, a branch picker and Rio-IA for ordering, plus a private admin with reports.",
    steps: ["Built a promo carousel the team updates daily", "Added a branch picker for delivery or pickup", "Trained Rio-IA to take orders", "Built an admin with sales reports"],
    result: "Customers order in a chat, and the owners see the numbers in one place.",
  },
  fuerzaflow: {
    name: "FuerzaFlow", sector: "Fitness app · 6 languages", url: "https://fuerzaflow.vercel.app/",
    tags: ["App", "AI coach", "Offline", "6 languages"],
    problem: "Strength programs are written for perfect weeks. Real weeks have bad sleep, missed days and a hotel gym.",
    fix: "An AI strength coach that builds the program around your days and equipment, adjusts every workout to how you feel, and tracks macros from a photo. It installs from the browser and works offline.",
    steps: ["Designed the app around one daily habit: today's workout", "Built the AI that adapts sessions to how you feel", "Added macro tracking from a food photo", "Shipped it installable, offline, in six languages"],
    result: "A coach in your pocket that changes the plan when life does.",
  },
  firuwalk: {
    name: "FiruWalk", sector: "Pet marketplace · Santa Cruz", url: "https://firu-walk.vercel.app/",
    tags: ["App", "Marketplace", "Live GPS", "QR payments"],
    problem: "Owners didn't trust strangers with their dog. Walkers had no way to prove they'd done the walk.",
    fix: "Owners book recurring walks with verified walkers, follow each walk on live GPS, get a photo report at the end and pay by QR. Walkers get their own sign-up and dashboard.",
    steps: ["Designed trust first: verified walkers and live GPS", "Built recurring booking for owners", "Added photo reports and QR payment", "Gave walkers their own app and dashboard"],
    result: "Owners watch the walk live. Trust is built into the product.",
  },
  bloom: {
    name: "Bloom", sector: "Habit app", url: "https://bloom-habits-two.vercel.app/",
    tags: ["App", "React Native", "Gamification", "Character design"],
    problem: "Habit apps get deleted in a week because they feel like homework.",
    fix: "A friendly habit tracker where a little companion grows every time you show up. Cross-platform with Expo and React Native.",
    steps: ["Designed a companion character people care about", "Kept each routine to a few minutes a day", "Built it once for iPhone, Android and web", "Made progress visible every single day"],
    result: "People come back for the character, and the habit sticks.",
  },
  "sccs-sis": {
    name: "SCCS SIS", sector: "School system · Santa Cruz", url: "https://sccs-sis.vercel.app/?source=pwa",
    tags: ["Student system", "Gradebook", "Google Classroom", "Installable app"],
    problem: "Records, grades and family messages lived in five tools for two diplomas, the U.S. one and the Bolivian one.",
    fix: "One student information system for records, grades, Google Classroom and family communication, in English and Spanish, installable on any phone, with search in under 72 ms.",
    steps: ["Mapped how both diplomas track students", "Connected Google Classroom grades", "Built bilingual family communication", "Made it installable and fast on any phone"],
    result: "Every student in one place, for teachers and families.",
  },
  "volt-lab": {
    name: "Volt Lab", sector: "EdTech game", url: "https://volt-lab-five.vercel.app/",
    tags: ["Game", "3D", "Classrooms"],
    problem: "Kids want to build gadgets, but a real Arduino kit is expensive, fiddly and easy to break.",
    fix: "A game where kids snap code blocks together and wire LEDs, buttons and motors on a 3D breadboard through 18 missions. Teachers create classes and track progress.",
    steps: ["Designed 18 missions across 6 worlds", "Built a 3D breadboard that behaves like the real one", "Added stars, XP and robot parts as rewards", "Gave teachers classes, homework and progress"],
    result: "Kids learn real electronics without a single broken part.",
  },
  "restobar-os": {
    name: "RestoBar OS", sector: "Restaurant ERP · Bolivia", url: "https://restobar-os.vercel.app/",
    tags: ["ERP", "POS", "Kitchen display", "Roles"],
    problem: "Paper tickets, a kitchen that loses orders at peak hour, and an owner who finds out how the day went the next morning.",
    fix: "A restaurant operating system: waiters take orders on their own phones, each ticket goes to its kitchen station with a timer, invoicing is built in, and the day's close goes to the owner on WhatsApp.",
    steps: ["Watched a real service to find where orders get lost", "Built ordering on the waiters' own phones", "Routed tickets to each station with timers", "Sent the day's close to the owner's WhatsApp"],
    result: "The owner runs the restaurant from their phone, even when they're not there.",
  },
  "zapi-piza": {
    name: "Zapi Piza", sector: "Pizza chain · 9 branches", url: "https://zapi-piza.vercel.app/",
    tags: ["Back office", "CRM", "Live orders", "AI assistant"],
    problem: "Orders from the website, WhatsApp and the phone, tracked in three places, and no record of who the customers were.",
    fix: "A site and back office: customers order through Zapi-IA, staff get a live orders board, manual orders, a customer CRM and an 86 list for sold-out items.",
    steps: ["Put every order channel on one live board", "Built a CRM that remembers every customer", "Added an 86 list so sold-out items disappear", "Trained Zapi-IA to take orders"],
    result: "One board for every order, and a customer list the business owns.",
  },
  "sccs-student-os": {
    name: "SCCS Student OS", sector: "School staff system", url: "https://sccs-student-os.vercel.app/welcome",
    tags: ["Dashboard", "Learning support", "Bilingual"],
    problem: "Discipline, learning support and behavior tracked in spreadsheets, and accommodations lost between teachers.",
    fix: "One calm, bilingual workspace where accommodations travel with the student and a referral goes from the morning dashboard to a compliant record in under a minute.",
    steps: ["Mapped every referral and support process", "Built a morning dashboard for staff", "Made accommodations follow each student", "Kept every record compliant by default"],
    result: "A referral takes under a minute, and nothing gets lost.",
  },
  "founders-ai": {
    name: "Founders AI", sector: "Data platform · LATAM", url: "https://founders-ai-bice.vercel.app/",
    tags: ["SaaS", "Data", "Search", "API"],
    problem: "Investors in Latin America had no single place to see which startups and founders were moving.",
    fix: "An intelligence platform with live data on companies, founders, investors and deals, with search, signals and an API, plus the marketing site, docs and status page.",
    steps: ["Designed the data model for companies, people and deals", "Built search and signals", "Opened an API for partners", "Launched the site, docs and status page"],
    result: "One place to spot the next founders before anyone else.",
  },
};
```

### 5.1 Adding the agency's extra projects

For every project not listed above, open the live site, then write one object with the same shape. Template and rules:

```js
"<slug>": {
  name: "", sector: "<Industry> · <City or reach>", url: "https://…",
  tags: ["3–4 short capability tags"],
  problem: "1–2 sentences. The business's real pain in the customer's words: what was slow, lost, confusing or costing money. Concrete nouns and numbers from the live site.",
  fix: "1–2 sentences. What we built, described by what the customer can now do, not by technology.",
  steps: ["4 steps, each starting with a past-tense verb: Mapped / Built / Trained / Added / Sent / Designed"],
  result: "One sentence. The after-state as an outcome the owner feels.",
},
```

- If you can't verify a fact on the live site, leave it out and flag it in your report. Never invent numbers.
- Place each new project in the right service's `projects` array (most convincing first). Update `{{PROJECT_COUNT}}` everywhere it appears.

---

## 6. Content: pricing, guarantees, process, FAQ

```js
export const PRICING = {
  note: "Prices are in US$. Other markets (Canada, Mexico, UK, Europe, Australia) are priced in their own currency.",
  packages: [
    { name: "Presence", promise: "Get found. Get chosen.", price: "US$2,900", weeks: "2–3 weeks",
      for: "New businesses, and anyone whose website is out of date, a PDF or a social media page.",
      highlights: ["A fast site that looks great on every phone", "Prices, menus or listings you update yourself", "Show up on Google Search and Google Maps", "Enquiries and bookings straight to your phone", "QR codes that turn happy customers into Google reviews"],
      bonuses: ["qrkit"], care: "1 month of care" },
    { name: "Full House", promise: "Fully booked. Keep 100% of every sale.", price: "US$5,900", weeks: "4–5 weeks", featured: true,
      for: "Hotels, restaurants, travel agencies, schools and clinics that take bookings, orders or enrolments.",
      highlights: ["Everything in Presence", "Online bookings, orders or enrolments with card payments", "Deposits and reminders that stop no-shows", "Copy written for you, ready for Google", "A second language and 3 extra pages"],
      bonuses: ["qrkit", "launch", "switch"], care: "3 months of Pro care" },
    { name: "Flagship", promise: "Become the name everyone talks about.", price: "US$11,900", weeks: "7–9 weeks",
      for: "Hotels, destination venues, schools, groups and brands that want to lead their category.",
      highlights: ["Everything in Full House", "A cinematic site that tells your story", "An AI assistant that answers customers 24/7", "Gift cards, events and group enquiries", "A full brand identity, 3 languages and an installable app"],
      bonuses: ["qrkit", "launch", "switch", "calls"], care: "6 months of Pro care + 3 months of AI usage" },
  ],
  // Free with packages, never sold separately. Show the value crossed out.
  bonuses: {
    qrkit:  ["QR kit", 250, "Print-ready cards and stickers for counters, rooms, tables or reception that open your site, booking and reviews."],
    launch: ["Launch promo pack", 450, "10 ready-to-post graphics and captions that announce your new site, ordering and booking."],
    switch: ["Go-direct kit", 350, "Inserts, emails and a short script that move repeat customers from apps and booking sites to buying from you direct."],
    calls:  ["Growth calls", 600, "Three one-hour strategy calls in your first six months, to turn the numbers into more customers."],
  },
  addons: [
    ["Online store & ordering", "US$1,900"], ["Online booking + deposits", "US$1,200"], ["AI assistant (website)", "US$1,290 + US$69/month"],
    ["AI WhatsApp bot", "US$1,900 + US$149/month"], ["Installable app", "US$690"], ["Edit-it-yourself panel", "US$790"],
    ["Local SEO + Google profile", "US$690"], ["Extra language", "US$390"], ["Brand identity", "US$1,900"],
  ],
  care: [["Basic Care", "US$129/month"], ["Pro Care", "US$249/month · 3 h of changes, monthly report, priority WhatsApp"], ["Growth Partner", "US$449/month · 6 h a month, ongoing improvements, a new promo page monthly"], ["Changes without a plan", "US$95/hour"]],
  custom: "Custom mobile apps, CRMs, ERPs and automations get a fixed quote after a 20-minute call. Fixed price, agreed before any work starts.",
  payment: "Pay in your own currency by card or bank transfer, in installments.",
  slots: {{SLOTS}},
};
// Local prices per market (packages): Presence CA$3,900 · MX$24,900 · £2,400 · €2,700 · A$4,400
// Full House CA$7,900 · MX$49,900 · £4,900 · €5,400 · A$8,900 · Flagship CA$15,900 · MX$99,900 · £9,900 · €10,900 · A$17,900
// Add-ons/care/bonuses: US$ × factor (CA 1.35, MX 8.3, UK 0.82, EU 0.92, AU 1.5), rounded to clean numbers.
// "Bought separately" value = sum of included add-ons + care months + bonuses. Target savings: Presence ~36–42%, Full House ~45–47% (best deal, on purpose), Flagship ~39–41%.

export const GUARANTEES = [
  ["The Love-It Guarantee", "You see and approve your homepage design before we build the rest. If you don't love it after two rounds of changes, we start a fresh design from scratch at no cost, and add a free upgrade on top: an extra page or a month of care, your pick."],
  ["The On-Time Guarantee", "We agree on a launch date before we start. If we miss it for reasons on our side, you get a month of care free for every week we're late."],
  ["The Full-House Promise", "On Full House and Flagship: if, 90 days after launch, the site isn't bringing you more direct bookings, orders or enquiries than before, we keep working on it for free, for up to 90 more days, until it is. Your part: link the site from your Google profile and social media, and put the QR kit where customers see it."],
  ["Yours, forever", "No lock-in and no cut of your sales. The site, the domain, the code and your customer list belong to you, even if we stop working together."],
];
// No refunds. The guarantees are the risk reversal.

export const PROCESS = [
  { n: "01", t: "Free 20-minute call", time: "Day 1", d: "We talk about your business, your customers and where you're losing money today. You leave with a plan, even if we never work together.", you: "20 minutes and your honest numbers." },
  { n: "02", t: "Plan & fixed price", time: "Within 48 h", d: "You get a written plan: what we build, what it costs, when it launches. One fixed price. No hourly surprises.", you: "A yes, or questions." },
  { n: "03", t: "Design you can click", time: "Week 1–2", d: "A clickable design on your phone before any code. We change it until it feels obvious to your customers.", you: "Feedback. Two rounds is usually enough." },
  { n: "04", t: "Build & train the AI", time: "Week 2–5", d: "Fast code, real content, payments, WhatsApp, and an AI assistant trained on your business. Tested on real phones, in every language.", you: "Photos, prices and logins. We chase the rest." },
  { n: "05", t: "Launch & grow", time: "Launch day →", d: "Go live, connect Google, watch what visitors actually do, and keep fixing what makes you money.", you: "Nothing. Answer the new customers." },
];

export const FAQ = [
  ["How much does a website cost?", "Presence starts at US$2,900, Full House (store or bookings with payments) is US$5,900, Flagship is US$11,900. Apps, CRMs and ERPs get a fixed quote after a 20-minute call."],
  ["How long does it take?", "A website is live in 2–3 weeks. A store or booking site in 4–5. A flagship in 7–9. An AI receptionist on an existing site in 1–2 weeks."],
  ["Do you work outside {{COUNTRY}}?", "Yes. Clients in the US, Canada, Mexico, the UK, Europe and Australia. Calls on Google Meet, Zoom or WhatsApp, in English or Spanish, in your time zone."],
  ["What does the AI receptionist actually do?", "It answers your customers on your website or WhatsApp in seconds, in their language, using your real prices, stock and hours. It takes orders and bookings and hands the conversation to you when it should."],
  ["Who owns the site?", "You do. Code, domain, content and customer data."],
  ["Can I pay in installments?", "Yes. In your own currency, by card or bank transfer."],
];
```

**Pain stats** for the pricing page "The problem" section ("Every day, your website *wins customers or loses them.*"):
- **75%** judge you by your website. Three in four people judge a business's credibility by its website. A dated one quietly sends them to a competitor.
- **53%** leave a slow site. More than half of mobile visitors leave a page that takes over three seconds to load.
- **15–30%** to the middlemen. Delivery apps, booking sites and marketplaces keep 15–30% of every order or booking.
- Footer line: "None of this needs a bigger team. It needs a website built to sell."

**Comparison table rows** (US$): Upfront: DIY "Your nights and weekends" · Platform "$0–$1,000 setup" · Agency "$8,000–$25,000" · Us "US$5,900". Every month: $16–$60 · $159–$499 · $100–$500 · "3 months included, then from $249". Cut of each sale: "Card fees" · "Per-sale fees + card fees" · "None" · "None. Just card fees." Who owns it: "The site builder" · "The platform" · "You" · "You, 100%". Live in: "Whenever you finish" · "1–2 weeks" · "2–4 months" · "4–5 weeks". Note: "Typical published 2026 prices, converted to your currency and rounded."

If the agency's prices differ, keep the structure and the savings logic and swap the numbers. Prices must be identical everywhere they appear (pages, FAQ, AI brief).

---

## 7. AI receptionist

- Floating button on every page → chat panel ("Online · replies in seconds"), suggestion chips ("How much is a website?", "Show me restaurant work", "How long does it take?", "Book a call").
- A server endpoint (e.g. `POST /api/assistant`) calls an LLM with a **system brief generated from the data file**: services, every project (problem / fix / result / URL), pricing, add-ons, care, guarantees, process, FAQ, booking hours. Never hand-write the brief; generate it so it never drifts from the site.
- Rules in the system prompt: answer in the visitor's language; only state prices and facts from the brief; link the matching case study; keep replies under ~80 words; after 2–3 messages, offer the call (`/book/?topic=…`) or WhatsApp; never promise discounts or invent features.
- Offline fallback: if the API fails, answer from a small keyword matcher over the same data and show the WhatsApp link.
- Rate-limit per IP, cap input length, keep the API key server-side only.

---

## 8. Visual design

Match the reference's feel: dark, premium, editorial, with one hot accent.

- **Colours:** ink `#0e0d0d` background, cream `#fffddb` text, accent red `#ff3831`, orange `#ff8a3d`, green `#3ddc84` (used for the "After" dot and live indicators). Swap red for the agency's brand accent if it has one; keep the dark/cream contrast.
- **Type:** display *Bricolage Grotesque* (big, tight headlines), italic accent *Fraunces* for the `<em>` ending of every heading ("Proof, *not promises.*"), body *Geist*, labels and kickers *Geist Mono* uppercase small.
- **Headline pattern:** plain statement + italic serif accent clause in the accent colour. Use it on every h1/h2.
- **Kickers:** small mono label with a pulsing dot above each section heading.
- **Layout:** max width 1320px, side padding `clamp(16px, 4vw, 56px)`, radius 18px, generous vertical rhythm.
- **Screenshots** always in a browser frame (three dots + domain in the bar).
- **Motion** (GSAP + ScrollTrigger + Lenis, or CSS only): word-by-word reveal on the manifesto, rotating hero words, count-up stats, sticky stacking process cards, marquee, hover image preview on the services list, magnetic primary buttons. Everything respects `prefers-reduced-motion` and the page is fully usable with JS off.
- **Mobile first:** test at 360, 390, 768, 1024, 1440. No horizontal scroll. Tap targets ≥ 44px. Sticky "Book a call" button on mobile.

---

## 9. Technical requirements

- Lighthouse mobile ≥ 90 for performance, accessibility, best practices, SEO. LCP < 2.5 s. Screenshots as WebP with width/height set, lazy-loaded below the fold.
- One `<h1>` per page, semantic landmarks, skip link, visible focus, keyboard-operable tabs (arrow keys) and accordions, alt text on every project image (`"<Name> website"`).
- Per-page `<title>`, meta description, canonical, Open Graph and Twitter tags. `sitemap.xml`, `robots.txt`. JSON-LD: `Organization`/`ProfessionalService` on home, `Service` + `Offer` on service pages, `FAQPage` on process.
- Analytics events: `hero-book`, `nav-book`, `case-book` (with slug), `rx-open`, `rx-message`, `book-submit`, `calculator-used`, `whatsapp-click`.
- Booking and assistant endpoints: validate input, honeypot, rate limit, no secrets in the client.
- Bilingual-ready: keep all strings in the data file so a Spanish version (`/es/`) can be added by translating the data, not the templates.

---

## 10. Definition of done

1. All pages in section 2 exist and match the layouts in section 3.
2. Every project from section 5 (and every extra agency project) has a screenshot, appears on its service page with **Before / After / Steps / Result** and an "I want one like this" button that pre-fills the booking form.
3. Every service page says **who it's for**, **what you get**, the **outcome**, the **price** and the **timeline**.
4. Prices, project counts and slot numbers are identical across all pages, the FAQ and the AI brief.
5. Copy passes the section 1 rules: no banned words, no invented numbers, outcome-first, "we" voice.
6. Booking works end-to-end (stored, no double-booking, team notified, calendar links).
7. The AI receptionist answers price and project questions correctly from the data and hands off to booking.
8. An automated e2e test (Playwright) loads every page on 3–6 device sizes, checks no console errors and no horizontal overflow, opens a tab, opens the widget, and submits a stubbed booking.
9. Report back: what you built, the placeholders still unfilled, any project facts you couldn't verify, and the Lighthouse scores.
