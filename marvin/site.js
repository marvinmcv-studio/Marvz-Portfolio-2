/* Marvin · shared behaviour for every /marvin/ page:
   mobile menu, nav on scroll, reveals, and the AI receptionist.
   The receptionist asks /api/assistant (Claude) first and answers from marvin/kb.js
   when the server isn't configured or can't be reached, so it always replies. */
import { CATEGORIES, PROJECTS, PRICING, PROCESS, CONTACT, wa } from "./kb.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Mobile menu ---------- */
const burger = $("#burger"), sheet = $("#sheet");
if (burger && sheet) {
  const set = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    sheet.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    document.documentElement.classList.toggle("menu-open", open);
  };
  burger.addEventListener("click", () => set(sheet.hidden));
  sheet.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) { set(false); burger.focus(); } });
}

/* ---------- Nav background + hide on scroll (sub pages; home uses GSAP) ---------- */
const nav = $("#nav");
if (nav && !document.body.classList.contains("home")) {
  let last = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("is-hidden", y > last && y > 500 && sheet && sheet.hidden);
    last = y;
  }, { passive: true });
}

/* ---------- Reveals ---------- */
const rev = $$(".reveal");
if (rev.length) {
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    rev.forEach((el) => io.observe(el));
  } else rev.forEach((el) => el.classList.add("is-in"));
}

/* ================================================================== */
/* AI receptionist                                                     */
/* ================================================================== */
const rx = $("#rx");
if (rx) {
  const fab = $("#rxFab"), panel = $("#rxPanel"), log = $("#rxLog"), form = $("#rxForm"), input = $("#rxInput"), chips = $("#rxChips"), close = $("#rxClose");
  const KEY = "marvin-rx-v1";
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch (e) { history = []; }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(history.slice(-20))); } catch (e) { /* private mode */ } };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => /^\/(?!\/)/.test(u) || /^https:\/\/(wa\.me|[a-z0-9-]+\.vercel\.app|marvzstudio\.com)(\/|$)/i.test(u);
  // Minimal, safe markdown: **bold**, [label](url) for whitelisted URLs, line breaks.
  function render(text) {
    let h = esc(text);
    h = h.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
    h = h.replace(/\[([^\]]{1,80})\]\(([^)\s]{1,300})\)/g, (m, label, url) => {
      const u = url.replace(/&amp;/g, "&");
      if (!safeUrl(u)) return label;
      const ext = /^https:/.test(u);
      const btn = /^\/marvin\/book\//.test(u) || /wa\.me/.test(u);
      return `<a${btn ? ' class="msg__btn"' : ""} href="${esc(u)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`;
    });
    return h.replace(/\n/g, "<br>");
  }
  function bubble(role, text) {
    const m = document.createElement("div");
    m.className = `msg msg--${role === "user" ? "user" : "bot"}`;
    m.innerHTML = role === "user" ? esc(text) : render(text);
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }

  const GREETING = "Hi! I'm Marvin's AI receptionist. Ask me anything: what he builds, what it costs, how long it takes, or which project is closest to yours.\n\nOr skip the chat: [Book a free 20-min call](/marvin/book/)";
  const CHIPS = [
    ["What does it cost?", "How much does a website or store cost?"],
    ["AI receptionist", "What can an AI receptionist do for my business?"],
    ["Show me stores", "Show me online stores you've built"],
    ["Mobile apps", "Do you build mobile apps?"],
    ["CRM / ERP", "Can you build a CRM or ERP for my team?"],
    ["How long?", "How long does a project take?"],
    ["Book a call", "I want to book a call"],
  ];
  chips.innerHTML = CHIPS.map(([l, q]) => `<button type="button" data-q="${esc(q)}">${esc(l)}</button>`).join("");

  function paint() {
    log.innerHTML = "";
    bubble("bot", GREETING);
    history.forEach((m) => bubble(m.role, m.content));
  }
  let painted = false;
  function open(ask) {
    if (!painted) { paint(); painted = true; }
    rx.dataset.state = "open";
    panel.hidden = false;
    fab.setAttribute("aria-expanded", "true");
    if (matchMedia("(max-width: 760px)").matches) document.body.style.overflow = "hidden";
    if (ask) send(ask); else setTimeout(() => input.focus({ preventScroll: true }), 50);
  }
  function shut() {
    rx.dataset.state = "closed";
    panel.hidden = true;
    fab.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    fab.focus({ preventScroll: true });
  }
  fab.addEventListener("click", () => open());
  close.addEventListener("click", shut);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) shut(); });
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open-rx]");
    if (t) { e.preventDefault(); open(t.dataset.ask); }
  });
  chips.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) send(b.dataset.q); });
  form.addEventListener("submit", (e) => { e.preventDefault(); const q = input.value.trim(); if (q) { input.value = ""; send(q); } });

  let busy = false;
  async function send(q) {
    if (busy) return;
    busy = true;
    q = q.slice(0, 600);
    history.push({ role: "user", content: q });
    bubble("user", q);
    const t = bubble("bot", "");
    t.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    let reply = "";
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 25000);
      const res = await fetch("/api/assistant", {
        method: "POST", headers: { "content-type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({ messages: history.slice(-12), page: location.pathname }),
      });
      clearTimeout(timer);
      if (res.ok) { const j = await res.json(); reply = (j && typeof j.reply === "string") ? j.reply : ""; }
    } catch (e) { /* offline or not deployed: answer locally */ }
    if (!reply) { await new Promise((r) => setTimeout(r, reduced ? 0 : 500)); reply = localAnswer(q); }
    t.innerHTML = render(reply);
    log.scrollTop = log.scrollHeight;
    history.push({ role: "assistant", content: reply });
    save();
    busy = false;
  }

  /* ---------- Local answers from the knowledge base ---------- */
  const lc = (t) => t.replace(/^[A-Z][a-z]/, (m) => m.toLowerCase());
  const BOOK = "[Book a free 20-min call](/marvin/book/)";
  const WA = `[WhatsApp Marvin](${wa("Hi Marvin, I was chatting with your AI receptionist and I'd like to talk about a project.")})`;
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const has = (s, words) => words.some((w) => s.includes(w));
  // Whole words only, so "ai" doesn't match "email" and "hi" doesn't match "this".
  const hasW = (s, words) => words.some((w) => new RegExp(`(^|[^a-z])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`).test(s));

  function localAnswer(raw) {
    const s = norm(raw);
    const es = /[¿¡]|\b(hola|cuanto|cuesta|precio|quiero|necesito|tienes|puedes|como|tienda|pagina|reservar|llamada|cuando|gracias)\b/.test(s);
    if (es) return spanish(s);

    // A project by name
    for (const [slug, p] of Object.entries(PROJECTS)) {
      const n = norm(p.name.split(/[ ·|]/)[0]);
      if (n.length > 3 && s.includes(n)) {
        const cat = CATEGORIES.find((c) => c.projects.includes(slug));
        return `**${p.name}** (${p.sector})\n\n**Problem:** ${p.problem}\n\n**Fix:** ${p.fix}\n\n**Result:** ${p.result}\n\n[See it live](${p.url}) · [More ${lc(cat.tab)}](${cat.path}#${slug})\n\nWant one like it? ${BOOK}`;
      }
    }
    if (hasW(s, ["book", "call", "meet", "zoom", "meeting", "schedule", "appointment", "talk"])) {
      return `Easy. Pick a time that suits you on Google Meet, Zoom or WhatsApp. It's free and takes 20 minutes. You'll leave with a plan and a fixed price within 48 hours.\n\n${BOOK}\n\nRather text? ${WA}`;
    }
    if (has(s, ["whatsapp", "phone", "number", "contact", "email"])) return `Fastest way to reach Marvin: ${WA}. Or ${BOOK}`;

    const cat = CATEGORIES.find((c) => hasW(s, catWords(c)));
    const askPrice = has(s, ["price", "cost", "how much", "budget", "pricing", "quote", "cheap", "expensive", "$"]);
    if (cat && askPrice) return `**${cat.title}:** ${cat.price}. ${cat.time}.\n\n${cat.outcome} You get: ${cat.gets.slice(0, 3).join("; ")}.\n\nExact number depends on what you need, and it's fixed before any work starts. ${BOOK}`;
    if (askPrice) {
      const p = PRICING.packages.map((k) => `**${k.name}** ${k.price} (${k.weeks}): ${k.for.toLowerCase()}.`).join("\n");
      return `Straight answer:\n\n${p}\n\nAI assistant: US$1,290 + US$69/month. Apps, CRMs and ERPs: fixed quote after a 20-min call.\n\n${PRICING.payment} Every price is fixed before work starts. ${BOOK}`;
    }
    if (hasW(s, ["long", "time", "weeks", "fast", "when", "deadline", "timeline"])) {
      return `Websites go live in 2–3 weeks. Stores and booking sites in 4–5. Flagship builds 7–9. An AI receptionist on your current site: 1–2 weeks.\n\nAnd if I'm late, you get a free month of care for every week. ${BOOK}`;
    }
    if (cat) {
      const ex = cat.projects.slice(0, 3).map((sl) => `[${PROJECTS[sl].name}](${cat.path}#${sl})`).join(", ");
      return `**${cat.title}** ${cat.em}\n\n${cat.pitch}\n\nExamples: ${ex}.\n\n${cat.price} · ${cat.time}. [See all ${lc(cat.tab)}](${cat.path})\n\n${BOOK}`;
    }
    if (has(s, ["process", "how do you work", "how does it work", "steps", "work with you"])) {
      return PROCESS.map((p) => `**${p.n} ${p.t}** (${p.time}): ${p.d}`).join("\n") + `\n\n${BOOK}`;
    }
    if (has(s, ["guarantee", "refund", "risk", "what if"])) return "Three guarantees: the **Love-It** (don't love the design, I redo it free plus an upgrade), **On-Time** (a free month of care for every week late), and **you own everything**: code, domain, data. " + BOOK;
    if (has(s, ["where", "location", "country", "bolivia", "english", "spanish", "language", "abroad", "usa", "uk"])) return "Marvin works from Santa Cruz, Bolivia, with clients in the US, Canada, Mexico, the UK, Europe and Australia. Calls in English or Spanish, in your time zone. " + BOOK;
    if (hasW(s, ["hi", "hello", "hey", "good morning"])) return `Hey! What are you looking to build? A website, an online store, an AI receptionist, an app or a system for your team? Tell me about your business and I'll point you to the closest project.`;
    return `Good question, and Marvin will answer it properly on a quick call. What I can tell you now: he builds websites, online stores, AI receptionists and chatbots, mobile apps, and CRMs/ERPs, 50 of them live.\n\n${BOOK} or ${WA}`;
  }
  function catWords(c) {
    return ({
      websites: ["website", "web site", "landing", "site", "web page", "webpage"],
      stores: ["store", "shop", "ecommerce", "e-commerce", "sell online", "online store", "catalog", "products"],
      ai: ["ai", "chatbot", "chat bot", "bot", "receptionist", "assistant", "automation", "automate", "gpt", "agent"],
      apps: ["app", "mobile", "ios", "android", "iphone", "pwa"],
      systems: ["crm", "erp", "back office", "backoffice", "system", "dashboard", "pos", "inventory", "software"],
    })[c.id];
  }
  function spanish(s) {
    const BOOK_ES = "[Reserva una llamada gratis de 20 min](/marvin/book/)";
    const WA_ES = `[Escríbele a Marvin por WhatsApp](${wa("Hola Marvin, estuve hablando con tu recepcionista IA y quiero hablar de un proyecto.")})`;
    if (has(s, ["cuanto", "precio", "cuesta", "costo", "presupuesto"])) return `Respuesta directa (en US$):\n\n**Presencia** US$2,900 (2–3 semanas): sitio rápido, Google y consultas a WhatsApp.\n**Casa Llena** US$5,900 (4–5 semanas): tienda o reservas con cobro con tarjeta.\n**Insignia** US$11,900 (7–9 semanas): sitio cinematográfico, asistente con IA, marca y app.\n\nAsistente con IA: US$1,290 + US$69/mes. Apps, CRMs y ERPs: precio fijo tras una llamada de 20 min. Pagas en tu moneda y en cuotas.\n\n${BOOK_ES}`;
    if (has(s, ["llamada", "reunion", "reservar", "agendar", "zoom", "meet"])) return `Elige el horario que te quede mejor por Google Meet, Zoom o WhatsApp. Es gratis, dura 20 minutos y sales con un plan y un precio fijo en 48 horas.\n\n${BOOK_ES}\n\n¿Prefieres escribir? ${WA_ES}`;
    if (has(s, ["tiempo", "cuando", "semanas", "rapido"])) return `Un sitio web sale en 2–3 semanas, una tienda o sistema de reservas en 4–5, y un recepcionista con IA en tu web actual en 1–2 semanas. Si me atraso, te regalo un mes de soporte por cada semana. ${BOOK_ES}`;
    return `¡Hola! Marvin diseña y construye sitios web, tiendas online, recepcionistas y chatbots con IA, automatizaciones, apps móviles, CRMs y ERPs. 50 proyectos en vivo. Cuéntame de tu negocio y te muestro el más parecido, o ve directo: ${BOOK_ES} · ${WA_ES}`;
  }

  // Deep link: ?ask=… opens the receptionist with a question
  const ask = new URLSearchParams(location.search).get("ask");
  if (ask) open(ask.slice(0, 300));
}
