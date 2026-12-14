/* Marvin · knowledge base
   One source of truth for the /marvin/ site: services, projects (with the problem, the fix and the
   steps), pricing, process, guarantees and booking hours.
   Read by: the category pages (scripts/marvin-site.js), the home page, the booking page, the
   on-page AI receptionist, and the server assistant (functions/api/assistant.js).
   Prices mirror pricing.js (US$). If you change a price there, change it here too. */

export const CONTACT = {
  whatsapp: "59177165787",
  timezone: "America/La_Paz", // UTC−4 all year, no daylight saving
  utcOffset: -4,
  // Optional: a live calendar link (Google Calendar appointment schedule or Cal.com).
  // When set, the booking page offers it next to the built-in picker. Leave "" to hide.
  calendarUrl: "",
};

export const HOURS = { days: [1, 2, 3, 4, 5], start: 9, end: 18, slotMinutes: 30, daysAhead: 21, minNoticeHours: 12 };

export const MEETING_TYPES = [
  { id: "meet", label: "Google Meet", note: "Video call in your browser" },
  { id: "zoom", label: "Zoom", note: "Video call on Zoom" },
  { id: "whatsapp", label: "WhatsApp call", note: "Voice or video on WhatsApp" },
];

export const wa = (text) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

/* ------------------------------------------------------------------ */
/* Services. `word` feeds the hero rotator. `projects` is the order    */
/* the category page and the home tabs show them in.                   */
/* ------------------------------------------------------------------ */
export const CATEGORIES = [
  {
    id: "websites", path: "/marvin/work/websites/", word: "websites", tab: "Websites",
    title: "Websites", em: "that close.",
    pitch: "Your website is your best salesperson or your worst. Most are the worst: slow, vague, and they leave the customer to figure it out. I build the other kind. Fast, clear, and every page ends in one obvious next step.",
    outcome: "More enquiries from the same traffic.",
    gets: ["A site that loads fast and looks premium on every phone", "Copy written to sell, not to fill space", "Show up on Google Search and Google Maps", "Every enquiry lands on your WhatsApp, already written out", "Prices, menus and photos you change yourself"],
    price: "From US$2,900", time: "Live in 2–3 weeks",
    projects: ["haras-la-alhambra", "fogo-de-chao", "helibol", "macororo", "rosario-travel", "isotek"],
  },
  {
    id: "stores", path: "/marvin/work/stores/", word: "online stores", tab: "Online stores",
    title: "Online stores", em: "that sell while you sleep.",
    pitch: "Marketplaces and delivery apps take up to 30% of every sale and own your customer. Your own store keeps 100% of the money and every customer's number. I build stores people actually finish buying from.",
    outcome: "Keep 100% of every sale.",
    gets: ["Catalog, cart and checkout built for thumbs", "Card payments or orders straight to WhatsApp", "Search that finds the product from a plain description", "Bundles, promos and countdowns for campaigns", "No commission on your sales. Ever."],
    price: "From US$3,800", time: "Live in 4–5 weeks",
    projects: ["sarumadi", "cosmet", "iri-cookies", "extracto-importado", "bencar", "sccs-store", "bolivia-fitness", "don-corte-fino"],
  },
  {
    id: "ai", path: "/marvin/work/ai/", word: "AI receptionists", words: ["AI receptionists", "chatbots", "AI automations"], tab: "AI & chatbots",
    title: "AI receptionists, chatbots & automations", em: "that never sleep.",
    pitch: "Every unanswered message is a customer who bought from someone else. An AI receptionist answers in seconds, in any language, at 3 a.m. It knows your prices, your stock and your hours, takes the order or the booking, and hands the warm ones to you.",
    outcome: "Every message answered in seconds. 24/7.",
    gets: ["An assistant trained on your business: menu, rooms, catalog, herd", "Answers in the customer's language", "Takes orders and bookings and sends them to WhatsApp", "Hands over to a human the moment it should", "Automations that move data between your tools while you sleep"],
    price: "From US$1,290 + US$69/month", time: "Live in 1–2 weeks",
    projects: ["hattori", "haciendas-urucu", "hoteles-rosario", "chickens-kingdom", "bencar", "spc"],
  },
  {
    id: "apps", path: "/marvin/work/apps/", word: "mobile apps", tab: "Mobile apps",
    title: "Mobile apps", em: "people keep.",
    pitch: "An app is only worth it if people open it twice. I design apps around one habit, the thing your customer already wants to do, and make it take three taps instead of ten. They install from the browser or the stores and work offline.",
    outcome: "An app on your customer's home screen.",
    gets: ["iPhone and Android from one build", "Installs straight from your website, no store wait", "Works offline and sends updates", "Clickable prototype before a line of code", "Built to be used daily, not downloaded and forgotten"],
    price: "Fixed quote after a 20-min call", time: "Prototype in 1–2 weeks",
    projects: ["fuerzaflow", "firuwalk", "bloom", "sccs-sis", "volt-lab"],
  },
  {
    id: "systems", path: "/marvin/work/systems/", word: "CRMs & ERPs", words: ["CRMs", "ERPs", "back offices"], tab: "CRMs & ERPs",
    title: "CRMs, ERPs & back offices", em: "built around your team.",
    pitch: "Off-the-shelf software makes your team work its way. Then you pay per seat, forever, for features nobody uses. I build the system your business actually runs on: orders, customers, stock, staff and reports, on the phones your team already has.",
    outcome: "One place to run the business. From your phone.",
    gets: ["Orders, customers, stock and staff in one place", "Roles and permissions for every person", "The day's numbers sent to your WhatsApp", "Works on the phones your team already owns", "You own it. No per-seat fees."],
    price: "Fixed quote after a 20-min call", time: "First module in 3–5 weeks",
    projects: ["restobar-os", "zapi-piza", "sccs-student-os", "sccs-sis", "founders-ai", "pizza-rio"],
  },
];

/* ------------------------------------------------------------------ */
/* Projects. Every fact here comes from the live project.              */
/* ------------------------------------------------------------------ */
export const PROJECTS = {
  "haras-la-alhambra": {
    name: "Haras La Alhambra", sector: "Equestrian · Santa Cruz", url: "https://haras-la-alhambra.marvinmcv.workers.dev/", caseUrl: "/work/haras-la-alhambra/",
    tags: ["Art direction", "Scroll film", "AI assistant", "Bilingual"],
    problem: "Thirty years of champion Arabian and Spanish horses, and nothing online that looked as good as the animals. Buyers, riders and parents all wanted different things and had no clear path to any of them.",
    fix: "A cinematic, bilingual site that plays a film through the letters of ALHAMBRA, gives every visitor their own path (bloodlines, riding school, events) and ends each one in a booked visit. “Spirit”, an AI assistant, answers questions at any hour.",
    steps: ["Mapped the four kinds of visitor and what each one needs to see to book a visit", "Art-directed the film and the type so the site feels as premium as the horses", "Wrote the copy in Spanish and English, chapter by chapter", "Trained Spirit on the bloodlines, lessons and services, then launched"],
    result: "One site that sells horses, lessons and events, with an assistant that never misses a question.",
  },
  "fogo-de-chao": {
    name: "Fogo de Chão Ventura Sur", sector: "Restaurant · Santa Cruz", url: "https://fogo-de-chao-ventura-sur.marvinmcv.workers.dev/es", caseUrl: "/work/fogo-de-chao/",
    tags: ["Restaurant", "Reservations", "6 languages", "CMS"],
    problem: "A churrascaria in a mall full of tourists, with a menu that only made sense if a waiter explained it. Reservations came by phone, in one language.",
    fix: "A warm, editorial site that explains the ritual before guests arrive: the cuts, the Market Table, the weekly specials. Reservations go straight to WhatsApp, in six languages.",
    steps: ["Photographed the experience as a story, from fire to table", "Wrote the menu so a first-timer understands it in one scroll", "Built WhatsApp reservations and a panel to update specials", "Translated into six languages for the tourist traffic"],
    result: "Tourists book before they arrive and already know what to order.",
  },
  helibol: {
    name: "Helibol", sector: "Aviation · Bolivia", url: "https://helibol.marvinmcv.workers.dev/es",
    tags: ["Corporate", "Fleet", "Bilingual", "Lead generation"],
    problem: "A helicopter operator flying since 1988, selling to mining companies, rescue teams and VIPs, with a site that didn't say any of that clearly.",
    fix: "A bold site organised by mission (energy and mining, MEDEVAC, firefighting, cargo, VIP) with the fleet, the safety record and a 24/7 emergency line one tap away.",
    steps: ["Split the offer by who's buying and why", "Put safety and 38 years of experience above the fold", "Built a fleet showcase and enquiry paths per mission", "Added a 24/7 emergency line on every page"],
    result: "Every type of buyer finds their mission and the right contact in seconds.",
  },
  macororo: {
    name: "Macororó 16 | 17", sector: "Real estate · Santa Cruz", url: "https://macororo-16-17.marvinmcv.workers.dev/",
    tags: ["Real estate", "3D scroll", "Unit explorer"],
    problem: "Two 37-floor towers to sell off-plan. Buyers can't walk through a building that isn't finished.",
    fix: "A launch site with a 3D scroll sequence and a live explorer of floors, availability, interiors and views, all on real photography.",
    steps: ["Turned the renders into a 3D scroll sequence", "Built a floor-by-floor explorer with live availability", "Added views and interiors for every level", "Every unit ends in a visit request"],
    result: "Buyers tour the building from their phone and arrive knowing which unit they want.",
  },
  "rosario-travel": {
    name: "Rosario Travel", sector: "Travel · Andes", url: "https://rosario-travel.marvinmcv.workers.dev/",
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
    name: "Sarumadi", sector: "Hardware store · Santa Cruz", url: "https://sarumadi-srl.marvinmcv.workers.dev/",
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
    name: "IriCookies", sector: "Bakery · Santa Cruz", url: "https://iri-cookies.marvinmcv.workers.dev/",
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
    name: "Bencar", sector: "Apple reseller · Bolivia", url: "https://bencar-store.marvinmcv.workers.dev/",
    tags: ["E-commerce", "3D motion", "AI receptionist", "WhatsApp checkout"],
    problem: "Selling Apple products next to the official store means looking just as premium, and answering every “is it original?” and “do you have it in blue?” instantly.",
    fix: "A 3D logo opens the site, the iPhone plays as you scroll, product pages turn through every angle and colour, and Kleber, an AI receptionist, answers from the live catalog. The bag goes to WhatsApp with totals in dollars and bolivianos.",
    steps: ["Built a 3D and scroll experience that matches Apple's standard", "Showed every angle and colour on product pages", "Trained Kleber on the full catalog and policies", "Sent the bag to WhatsApp with both currencies"],
    result: "A store that looks the part and answers every question before the customer asks twice.",
  },
  "sccs-store": {
    name: "SCCS Store", sector: "School store · Santa Cruz", url: "https://sccs-store-app.marvinmcv.workers.dev/",
    tags: ["E-commerce", "Kits", "Pickup"],
    problem: "Back-to-school week meant lines, wrong sizes and parents guessing what their kid needed.",
    fix: "The official school store: families shop by grade, buy discounted kits and pick up at school.",
    steps: ["Organised the catalog by grade level", "Bundled uniforms into discounted kits", "Set up pickup at school instead of shipping", "Designed it in the school's colours"],
    result: "Parents order the right kit in minutes and skip the line.",
  },
  "bolivia-fitness": {
    name: "Bolivia Fitness", sector: "Supplements · 7 cities", url: "https://bolivia-fitness.marvinmcv.workers.dev/",
    tags: ["E-commerce", "AI coach", "Campaigns", "CRM"],
    problem: "An official distributor in seven cities, competing with fakes and with sellers on social media.",
    fix: "A full store with a Black Friday campaign and countdown, a branch finder, nationwide shipping, and LeonIA, a free AI coach that builds a training plan and recommends supplements.",
    steps: ["Built the catalog by category and goal", "Added a campaign page with a live countdown", "Trained LeonIA to build plans and recommend products", "Connected branches and shipping in seven cities"],
    result: "The AI coach gives value first, then recommends what to buy.",
  },
  "don-corte-fino": {
    name: "Don Corte Fino", sector: "Premium beef · Santa Cruz", url: "https://new-don-corte-fino.marvinmcv.workers.dev/en",
    tags: ["E-commerce", "Brand story", "Cut guide", "WhatsApp ordering"],
    problem: "A new breed (Wagyu × Angus) that nobody had heard of, at a premium price.",
    fix: "A brand site and shop that explains Wangus, guides you through every cut, sells signature boxes and takes orders on WhatsApp with delivery across the city.",
    steps: ["Told the breed's story so the price makes sense", "Built an interactive cut guide", "Created signature boxes as easy first orders", "Set up WhatsApp ordering with city delivery"],
    result: "Customers understand why it costs more, and order anyway.",
  },
  hattori: {
    name: "Hattori", sector: "Nikkei restaurant · Santa Cruz", url: "https://hatori-eu7.pages.dev/",
    tags: ["AI ordering", "WhatsApp", "Menu", "Art direction"],
    problem: "Orders came in by WhatsApp at the busiest hour, when nobody had time to answer. Slow replies meant lost orders.",
    fix: "HattorIA, an ordering assistant, takes the full order on the website, suggests combos for the group size and sends it straight to the kitchen's WhatsApp. The menu is laid out like a card deck with real photos and prices.",
    steps: ["Photographed and priced the full menu", "Designed the menu as a card deck you swipe through", "Trained HattorIA on the menu, combos and delivery zones", "Connected finished orders to the kitchen's WhatsApp"],
    result: "Orders get taken at peak hour without a person typing a word.",
  },
  "haciendas-urucu": {
    name: "Haciendas Urucú", sector: "Cattle genetics · Bolivia", url: "https://haciendas-urucu.marvinmcv.workers.dev/es/",
    tags: ["AI assistant", "Herd catalog", "3 languages", "WhatsApp"],
    problem: "Buyers from Brazil, Paraguay and Bolivia asked the same questions about every animal, in three languages, at all hours.",
    fix: "A site that shows the herd, award-winning genetics and upcoming auctions, with “Marvin”, an AI assistant that knows every animal on the site and connects buyers to sales on WhatsApp.",
    steps: ["Built a herd catalog with genetics and results", "Listed auctions and shows with dates", "Trained the assistant on every animal, in three languages", "Handed qualified buyers to sales on WhatsApp"],
    result: "Every buyer question answered instantly. The sales team only talks to serious buyers.",
  },
  "hoteles-rosario": {
    name: "Hoteles Rosario", sector: "Hotels · Andes", url: "https://rosario-hotels.marvinmcv.workers.dev/",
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
    name: "SPC Impresores", sector: "Printing · Bolivia", url: "https://spc-3-0.marvinmcv.workers.dev/",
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
    name: "FuerzaFlow", sector: "Fitness app · 6 languages", url: "https://fuerzaflow.marvinmcv.workers.dev/",
    tags: ["App", "AI coach", "Offline", "6 languages"],
    problem: "Strength programs are written for perfect weeks. Real weeks have bad sleep, missed days and a hotel gym.",
    fix: "An AI strength coach that builds the program around your days and equipment, adjusts every workout to how you feel, and tracks macros from a photo. It installs from the browser and works offline.",
    steps: ["Designed the app around one daily habit: today's workout", "Built the AI that adapts sessions to how you feel", "Added macro tracking from a food photo", "Shipped it installable, offline, in six languages"],
    result: "A coach in your pocket that changes the plan when life does.",
  },
  firuwalk: {
    name: "FiruWalk", sector: "Pet marketplace · Santa Cruz", url: "https://firu-walk.marvinmcv.workers.dev/",
    tags: ["App", "Marketplace", "Live GPS", "QR payments"],
    problem: "Owners didn't trust strangers with their dog. Walkers had no way to prove they'd done the walk.",
    fix: "Owners book recurring walks with verified walkers, follow each walk on live GPS, get a photo report at the end and pay by QR. Walkers get their own sign-up and dashboard.",
    steps: ["Designed trust first: verified walkers and live GPS", "Built recurring booking for owners", "Added photo reports and QR payment", "Gave walkers their own app and dashboard"],
    result: "Owners watch the walk live. Trust is built into the product.",
  },
  bloom: {
    name: "Bloom", sector: "Habit app", url: "https://bloom-habits-two.marvinmcv.workers.dev/",
    tags: ["App", "React Native", "Gamification", "Character design"],
    problem: "Habit apps get deleted in a week because they feel like homework.",
    fix: "A friendly habit tracker where a little companion grows every time you show up. Cross-platform with Expo and React Native.",
    steps: ["Designed a companion character people care about", "Kept each routine to a few minutes a day", "Built it once for iPhone, Android and web", "Made progress visible every single day"],
    result: "People come back for the character, and the habit sticks.",
  },
  "sccs-sis": {
    name: "SCCS SIS", sector: "School system · Santa Cruz", url: "https://sccs-sis.marvinmcv.workers.dev/?source=pwa",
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
    name: "RestoBar OS", sector: "Restaurant ERP · Bolivia", url: "https://restobar-os.marvinmcv.workers.dev/", caseUrl: "/work/restobar-os/",
    tags: ["ERP", "POS", "Kitchen display", "Roles"],
    problem: "Paper tickets, a kitchen that loses orders at peak hour, and an owner who finds out how the day went the next morning.",
    fix: "A restaurant operating system: waiters take orders on their own phones, each ticket goes to its kitchen station with a timer, invoicing is built in, and the day's close goes to the owner on WhatsApp.",
    steps: ["Watched a real service to find where orders get lost", "Built ordering on the waiters' own phones", "Routed tickets to each station with timers", "Sent the day's close to the owner's WhatsApp"],
    result: "The owner runs the restaurant from their phone, even when they're not there.",
  },
  "zapi-piza": {
    name: "Zapi Piza", sector: "Pizza chain · 9 branches", url: "https://zapi-piza.marvinmcv.workers.dev/",
    tags: ["Back office", "CRM", "Live orders", "AI assistant"],
    problem: "Orders from the website, WhatsApp and the phone, tracked in three places, and no record of who the customers were.",
    fix: "A site and back office: customers order through Zapi-IA, staff get a live orders board, manual orders, a customer CRM and an 86 list for sold-out items.",
    steps: ["Put every order channel on one live board", "Built a CRM that remembers every customer", "Added an 86 list so sold-out items disappear", "Trained Zapi-IA to take orders"],
    result: "One board for every order, and a customer list the business owns.",
  },
  "sccs-student-os": {
    name: "SCCS Student OS", sector: "School staff system", url: "https://sccs-student-os.marvinmcv.workers.dev/welcome",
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

/* ------------------------------------------------------------------ */
export const PRICING = {
  note: "Prices are in US$. Other markets (Canada, Mexico, UK, Europe, Australia) are priced in their own currency on the pricing page.",
  packages: [
    { name: "Presence", price: "US$2,900", weeks: "2–3 weeks", for: "New businesses and anyone with an outdated site", includes: "Fast site for phones, prices you edit yourself, Google Search & Maps, enquiries to WhatsApp, Google review QR codes, 1 month of care" },
    { name: "Full House", price: "US$5,900", weeks: "4–5 weeks", for: "Businesses that take bookings, orders or enrolments", includes: "Everything in Presence + online store or bookings with card payments, deposits that stop no-shows, copy written for you, a second language, 3 extra pages, 3 months of Pro care" },
    { name: "Flagship", price: "US$11,900", weeks: "7–9 weeks", for: "Brands that want to lead their category", includes: "Everything in Full House + cinematic storytelling site, AI assistant, brand identity, 3 languages, installable app, gift cards and events, 6 months of Pro care" },
  ],
  addons: [
    ["Online store & ordering", "US$1,900"], ["Online booking + deposits", "US$1,200"], ["AI assistant (website)", "US$1,290 + US$69/month"],
    ["AI WhatsApp bot", "US$1,900 + US$149/month"], ["Installable app", "US$690"], ["Edit-it-yourself panel", "US$790"],
    ["Local SEO + Google profile", "US$690"], ["Extra language", "US$390"], ["Brand identity", "US$1,900"],
  ],
  care: [["Basic Care", "US$129/month"], ["Pro Care", "US$249/month"], ["Changes without a plan", "US$95/hour"]],
  custom: "Custom mobile apps, CRMs, ERPs and automations get a fixed quote after a 20-minute call. Fixed price, agreed before any work starts.",
  payment: "Pay in your own currency by card or bank transfer, in installments.",
  slots: 4,
};

export const GUARANTEES = [
  ["Love-It Guarantee", "Don't love the design? I redesign it from scratch, free, and add an upgrade on top."],
  ["On-Time Guarantee", "Late launch? You get a free month of care for every week I'm late."],
  ["You own everything", "Code, domain, content and data are yours. No lock-in, no hostage fees."],
];

export const PROCESS = [
  { n: "01", t: "Free 20-minute call", time: "Day 1", d: "We talk about your business, your customers and where you're losing money today. You leave with a plan, even if we never work together.", you: "20 minutes and your honest numbers." },
  { n: "02", t: "Plan & fixed price", time: "Within 48 h", d: "You get a written plan: what we build, what it costs, when it launches. One fixed price. No hourly surprises.", you: "A yes, or questions." },
  { n: "03", t: "Design you can click", time: "Week 1–2", d: "A clickable design on your phone before any code. We change it until it feels obvious to your customers.", you: "Feedback. Two rounds is usually enough." },
  { n: "04", t: "Build & train the AI", time: "Week 2–5", d: "Fast code, real content, payments, WhatsApp, and an AI assistant trained on your business. Tested on real phones, in every language.", you: "Photos, prices and logins. I chase the rest." },
  { n: "05", t: "Launch & grow", time: "Launch day →", d: "Go live, connect Google, watch what visitors actually do, and keep fixing what makes you money.", you: "Nothing. Answer the new customers." },
];

export const FAQ = [
  ["How much does a website cost?", "Presence starts at US$2,900, Full House (store or bookings with payments) is US$5,900, Flagship is US$11,900. Apps, CRMs and ERPs get a fixed quote after a 20-minute call."],
  ["How long does it take?", "A website is live in 2–3 weeks. A store or booking site in 4–5. A flagship in 7–9. An AI receptionist on an existing site in 1–2 weeks."],
  ["Do you work outside Bolivia?", "Yes. Clients in the US, Canada, Mexico, the UK, Europe and Australia. Calls on Google Meet, Zoom or WhatsApp, in English or Spanish, in your time zone."],
  ["What does the AI receptionist actually do?", "It answers your customers on your website or WhatsApp in seconds, in their language, using your real prices, stock and hours. It takes orders and bookings and hands the conversation to you when it should."],
  ["Who owns the site?", "You do. Code, domain, content and customer data."],
  ["Can I pay in installments?", "Yes. In your own currency, by card or bank transfer."],
];

/* Helpers ----------------------------------------------------------- */
export const catById = (id) => CATEGORIES.find((c) => c.id === id);
export const projectsFor = (id) => catById(id).projects.map((slug) => ({ slug, ...PROJECTS[slug] }));
export const img = (slug, size = "sm") => `/assets/work/${slug}${size ? "-" + size : ""}.webp`;

/* Plain-text brief for the AI receptionist (server and offline). */
export function briefText() {
  const lines = [];
  lines.push("SERVICES:");
  for (const c of CATEGORIES) {
    lines.push(`- ${c.title} (${c.path}): ${c.outcome} ${c.price}. ${c.time}. Includes: ${c.gets.join("; ")}.`);
    lines.push(`  Examples: ${c.projects.map((s) => PROJECTS[s].name).join(", ")}.`);
  }
  lines.push("", "PROJECTS:");
  for (const [slug, p] of Object.entries(PROJECTS)) {
    lines.push(`- ${p.name} (${p.sector}) ${p.url}${p.caseUrl ? " case study " + p.caseUrl : ""}. Problem: ${p.problem} Fix: ${p.fix} Result: ${p.result}`);
  }
  lines.push("", "PRICING (US$):");
  for (const k of PRICING.packages) lines.push(`- ${k.name}: ${k.price}, ${k.weeks}. For: ${k.for}. Includes: ${k.includes}.`);
  lines.push("Add-ons: " + PRICING.addons.map(([a, b]) => `${a} ${b}`).join("; ") + ".");
  lines.push("Care plans: " + PRICING.care.map(([a, b]) => `${a} ${b}`).join("; ") + ".");
  lines.push(PRICING.custom, PRICING.payment, PRICING.note, `Only ${PRICING.slots} new projects a month.`);
  lines.push("", "GUARANTEES: " + GUARANTEES.map(([a, b]) => `${a}: ${b}`).join(" "));
  lines.push("", "PROCESS: " + PROCESS.map((s) => `${s.n} ${s.t} (${s.time}): ${s.d}`).join(" "));
  lines.push("", "FAQ: " + FAQ.map(([q, a]) => `Q: ${q} A: ${a}`).join(" "));
  lines.push("", `BOOKING: free 20-minute call on Google Meet, Zoom or WhatsApp at /marvin/book/. Hours Mon–Fri 9:00–18:00 Bolivia time (UTC−4). WhatsApp: +${CONTACT.whatsapp}.`);
  return lines.join("\n");
}
