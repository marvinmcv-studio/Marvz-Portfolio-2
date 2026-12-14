/* Marvin · home page motion. Vanilla JS + GSAP/ScrollTrigger + Lenis (self-hosted in /marvin/vendor).
   Everything that matters (tabs, rotators, character) also works without GSAP. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const gsap = window.gsap;
  const visible = () => !document.hidden;

  const SLUGS = ["rosario-travel","hoteles-rosario","ame-coffee","coded","haciendas-urucu","ventura-mall","sarumadi","bencar","isotek","haras-la-alhambra","fuerzaflow","restobar-os","fogo-de-chao","don-corte-fino","helibol","spc","firuwalk","bloom","sccs-website","sccs-sis","sccs-student-os","sccs-store","acs-calvert","fabrizio-saunero","fabrizios","iker-torrico","robin-thicke","farruko","jerry-rivera","angello-miami","cosmet","extracto-importado","prompt-atlas","product-suite","hattori","chickens-kingdom","pollos-campeon","ugos-pizza","pizza-rio","zapi-piza","wistupiku","iri-cookies","patio-design","bolivia-fitness","macororo","founders-ai","volt-lab","ai-creators-guild","ap-precalc","apush"];

  /* ================================================================ */
  /* Work tabs (no GSAP needed)                                        */
  /* ================================================================ */
  const tabs = $$(".tab");
  const ink = $(".tabs__ink");
  function placeInk(t) {
    if (!ink || !t) return;
    ink.style.width = t.offsetWidth + "px";
    ink.style.transform = `translateX(${t.offsetLeft}px)`;
  }
  function select(t, focus) {
    tabs.forEach((b) => {
      const on = b === t;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      const p = document.getElementById(b.getAttribute("aria-controls"));
      if (p) { p.hidden = !on; p.classList.toggle("is-in", on); }
    });
    placeInk(t);
    if (focus) t.focus();
    t.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "auto" : "smooth" });
    if (hasGSAP) window.ScrollTrigger.refresh();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      if (e.key === "Home") { e.preventDefault(); select(tabs[0], true); }
      if (e.key === "End") { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
  if (tabs.length) {
    placeInk(tabs[0]);
    addEventListener("resize", () => placeInk($(".tab[aria-selected='true']")));
    document.fonts && document.fonts.ready.then(() => placeInk($(".tab[aria-selected='true']")));
  }

  /* ================================================================ */
  /* Wall of projects                                                  */
  /* ================================================================ */
  const wall = $("#wallCols");
  if (wall) {
    const shuffled = SLUGS.slice().sort(() => Math.random() - 0.5);
    for (let c = 0; c < 5; c++) {
      const col = document.createElement("div");
      col.className = "wall__col";
      for (let i = 0; i < 8; i++) {
        const im = document.createElement("img");
        im.loading = "lazy"; im.decoding = "async"; im.alt = ""; im.width = 480; im.height = 300;
        im.src = `/assets/work/${shuffled[(c * 8 + i) % shuffled.length]}-xs.webp`;
        col.appendChild(im);
      }
      wall.appendChild(col);
    }
  }

  /* ================================================================ */
  /* Hero rotators                                                     */
  /* Two independent word wheels. Each draws from a shuffled bag so    */
  /* the same word never shows twice in a row, and the wheels are      */
  /* offset so they never flip at the same moment.                     */
  /* ================================================================ */
  function Rotator(el, { hold = 2.6, inline = false } = {}) {
    const words = JSON.parse(el.dataset.rot);
    let current = words[0], bag = [];
    const draw = () => {
      if (!bag.length) bag = words.filter((w) => w !== current).sort(() => Math.random() - 0.5);
      const w = bag.shift();
      return w === current ? draw() : w;
    };
    const charsOf = (span, text) => {
      span.textContent = "";
      return [...text].map((ch) => {
        const c = document.createElement("span");
        c.className = "ch";
        c.textContent = ch === " " ? " " : ch;
        span.appendChild(c);
        return c;
      });
    };
    let cur = el.querySelector(".rot__w");
    let curChars = charsOf(cur, current);
    if (inline) el.style.width = cur.offsetWidth + "px";

    function swap() {
      const next = draw();
      const nw = document.createElement("span");
      nw.className = "rot__w";
      nw.style.position = "absolute"; nw.style.left = "0"; nw.style.top = "0";
      el.appendChild(nw);
      const nChars = charsOf(nw, next);
      const old = cur, oChars = curChars;
      cur = nw; curChars = nChars; current = next;
      if (!gsap || reduced) {
        old.remove(); nw.style.position = "";
        if (inline) el.style.width = nw.offsetWidth + "px";
        return;
      }
      const tl = gsap.timeline({ onComplete: () => { old.remove(); nw.style.position = ""; } });
      tl.to(oChars, { yPercent: -110, opacity: 0, duration: 0.5, ease: "power3.in", stagger: 0.018 })
        .fromTo(nChars, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.022 }, 0.28);
      if (inline) tl.to(el, { width: nw.offsetWidth, duration: 0.8, ease: "expo.inOut" }, 0.1);
      if (el.classList.contains("rot--a")) tl.fromTo(el, { "--bar": 0 }, { "--bar": 1, duration: hold + 0.6, ease: "none" }, 0.4);
    }
    return { swap, hold, refit: () => { if (inline) el.style.width = cur.offsetWidth + "px"; } };
  }
  function startRotators() {
    const a = $("#rotA"), b = $("#rotB");
    if (!a || !b || reduced) return;
    const ra = Rotator(a, { hold: 2.6 });
    const rb = Rotator(b, { hold: 2.6, inline: true });
    const period = 3.2;
    if (gsap) {
      // gsap.delayedCall runs on the ticker, which pauses with the tab, so swaps never pile up.
      const loop = (r) => { r.swap(); gsap.delayedCall(period, () => loop(r)); };
      gsap.delayedCall(0.6, () => loop(ra));
      gsap.delayedCall(0.6 + period / 2, () => loop(rb));
    } else {
      let t = 0;
      setInterval(() => { if (!visible()) return; (t++ % 2 ? rb : ra).swap(); }, (period / 2) * 1000);
    }
    addEventListener("resize", () => rb.refit());
    document.fonts && document.fonts.ready.then(() => rb.refit());
  }

  /* ================================================================ */
  /* The character: eyes follow you, blinks, raises brows at buttons  */
  /* ================================================================ */
  function toon(svg, { track = true } = {}) {
    if (!svg || !gsap) return;
    const pupils = $$(".toon__pupil", svg), lids = $$(".toon__lid", svg), brows = $$(".toon__brow", svg), head = $(".toon__head", svg), mouth = $(".toon__mouth", svg);
    gsap.set(lids, { scaleY: 0, transformOrigin: "50% 0%" });
    gsap.set(mouth, { transformOrigin: "50% 0%" });
    const blink = () => {
      if (visible()) {
        const tl = gsap.timeline();
        tl.to(lids, { scaleY: 1, duration: 0.07, ease: "power2.in" }).to(lids, { scaleY: 0, duration: 0.12, ease: "power2.out" });
        if (Math.random() < 0.25) tl.to(lids, { scaleY: 1, duration: 0.07 }).to(lids, { scaleY: 0, duration: 0.12 });
      }
      gsap.delayedCall(2 + Math.random() * 3.5, blink);
    };
    gsap.delayedCall(1.2, blink);
    if (!track) { gsap.to(head, { y: 4, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 }); return; }

    const px = pupils.map((p) => gsap.quickTo(p, "x", { duration: 0.35, ease: "power3" }));
    const py = pupils.map((p) => gsap.quickTo(p, "y", { duration: 0.35, ease: "power3" }));
    const hr = gsap.quickTo(head, "rotation", { duration: 0.9, ease: "power3" });
    const hx = gsap.quickTo(head, "x", { duration: 0.9, ease: "power3" });
    gsap.set(head, { svgOrigin: "200 340" });
    const look = (cx, cy) => {
      const r = svg.getBoundingClientRect();
      const ex = r.left + r.width / 2, ey = r.top + r.height * 0.48;
      const dx = cx - ex, dy = cy - ey, d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      px.forEach((f) => f((dx / d) * 9 * k));
      py.forEach((f) => f((dy / d) * 8 * k));
      hr(gsap.utils.clamp(-6, 6, dx / 70));
      hx(gsap.utils.clamp(-8, 8, dx / 60));
    };
    if (finePointer) {
      addEventListener("pointermove", (e) => look(e.clientX, e.clientY), { passive: true });
    } else {
      // Phones: glance around on its own and follow taps.
      const wander = () => {
        if (visible()) {
          const r = svg.getBoundingClientRect();
          look(r.left + r.width * (0.5 + (Math.random() - 0.5) * 3), r.top + r.height * (0.45 + (Math.random() - 0.5) * 2));
        }
        gsap.delayedCall(1.4 + Math.random() * 2, wander);
      };
      wander();
      addEventListener("pointerdown", (e) => look(e.clientX, e.clientY), { passive: true });
    }
    // Excited about buttons: brows up, bigger smile
    document.addEventListener("pointerover", (e) => {
      const on = !!e.target.closest(".btn, .wcard, .tab, .svc__link, .avatar");
      gsap.to(brows, { y: on ? -7 : 0, duration: 0.35, ease: "back.out(3)" });
      gsap.to(mouth, { scaleY: on ? 1.25 : 1, duration: 0.35, ease: "back.out(3)" });
    });
  }

  /* ================================================================ */
  /* Night shift: the clock runs and the work keeps coming in          */
  /* ================================================================ */
  function grind() {
    const clock = $("#grindClock"), feed = $("#grindFeed");
    if (!clock || !feed) return;
    const EVENTS = [["New order", "Hattori · Combo Nikkei"], ["Booking", "Lake View Suite · Fri"], ["Lead", "Ganadero · Lote 14"], ["Question answered", "in 3 s, in Portuguese"], ["Order", "Pizza Río · 2 familiares"], ["Booking", "Riding lesson · Sat 10:00"], ["Cart sent", "Bencar · iPhone 16"], ["Quote request", "SPC · 5,000 boxes"]];
    let m = 23 * 60 + 2, i = 0, started = false;
    const fmt = () => { const h = Math.floor(m / 60) % 24, mm = m % 60; const h12 = h % 12 || 12; clock.textContent = `${String(h12).padStart(2, "0")}:${String(mm).padStart(2, "0")}`; clock.nextElementSibling.textContent = h < 12 ? "AM" : "PM"; };
    fmt();
    const step = () => {
      if (visible()) {
        m = (m + 7) % (24 * 60);
        if (m > 6 * 60 + 30 && m < 23 * 60) m = 23 * 60; // the night never ends
        fmt();
      }
    };
    const push = () => {
      if (!visible()) return;
      const [a, b] = EVENTS[i++ % EVENTS.length];
      const li = document.createElement("li");
      li.innerHTML = `<b>✓</b> ${a} · ${b}`;
      feed.prepend(li);
      const items = feed.children;
      if (items.length > 3) { const last = items[items.length - 1]; last.classList.add("out"); setTimeout(() => last.remove(), 450); }
    };
    const startIt = () => { if (started) return; started = true; setInterval(step, 260); push(); setInterval(push, reduced ? 4000 : 1900); };
    if ("IntersectionObserver" in window) new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { startIt(); o.disconnect(); } }, { threshold: 0.2 }).observe($("#grind"));
    else startIt();
  }

  /* ================================================================ */
  /* AI chat demo                                                      */
  /* ================================================================ */
  const CONVOS = [
    [["user", "Do you have a room for 2 this Friday near the lake?"], ["bot", "Yes! The <b>Lake View Suite</b> is free Friday and Saturday: $148/night with breakfast. Want me to hold it?"], ["user", "Yes please. Can I pay a deposit?"], ["bot", "Done ✓ Here's your secure link for the <b>20% deposit</b>. The front desk has your booking on WhatsApp."]],
    [["user", "¿Qué me recomiendas para 4 personas?"], ["bot", "Para 4 va perfecto el <b>Combo Nikkei</b>: 40 piezas, 2 ceviches y bebidas. ¿Delivery o para recoger?"], ["user", "Delivery a Equipetrol 🙌"], ["bot", "Listo ✓ Pedido enviado a cocina por <b>WhatsApp</b>. Llega en ~35 min 🍣"]],
    [["user", "Is the iPhone 16 Pro original? Do you have it in titanium?"], ["bot", "100% original with warranty ✓ <b>Natural Titanium, 256 GB</b> is in stock: $1,249 or Bs 8,690. Add it to your bag?"], ["user", "Yes, send it to WhatsApp"], ["bot", "Bag sent ✓ A seller has your order on <b>WhatsApp</b> with both totals."]],
  ];
  function runChat() {
    const body = $("#chatBody"), typing = $("#chatTyping");
    if (!body) return;
    let convo = 0;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const whileHidden = async () => { while (!visible()) await wait(500); };
    const add = (who, html) => {
      const m = document.createElement("div");
      m.className = `msg msg--${who}`;
      m.innerHTML = html;
      body.appendChild(m);
      requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add("in")));
      while (body.children.length > 5) body.firstElementChild.remove();
      return m;
    };
    const typeInto = async (text) => {
      typing.textContent = "";
      for (const ch of text) { typing.textContent += ch; await wait(reduced ? 0 : 20 + Math.random() * 28); }
      await wait(220);
      typing.textContent = "Ask anything…";
    };
    (async function loop() {
      for (;;) {
        for (const [who, html] of CONVOS[convo]) {
          await whileHidden();
          if (who === "user") { await typeInto(html); add("user", html); await wait(450); }
          else { const t = add("bot", '<span class="typing"><i></i><i></i><i></i></span>'); await wait(1000 + Math.random() * 500); t.innerHTML = html; await wait(1900); }
        }
        await wait(2400);
        $$(".msg", body).forEach((m) => m.classList.remove("in"));
        await wait(550);
        body.innerHTML = "";
        convo = (convo + 1) % CONVOS.length;
      }
    })();
  }
  const chatEl = $("#chat");
  if (chatEl && "IntersectionObserver" in window) {
    new IntersectionObserver((ents, obs) => { if (ents.some((e) => e.isIntersecting)) { runChat(); obs.disconnect(); } }, { threshold: 0.25 }).observe(chatEl);
  } else if (chatEl) runChat();

  /* ================================================================ */
  /* Ambient particle field                                            */
  /* ================================================================ */
  function field() {
    const cv = $("#field");
    if (!cv || reduced) return;
    const ctx = cv.getContext("2d");
    let w, h, dpr, pts = [];
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr;
      const n = Math.round(Math.min(70, (innerWidth * innerHeight) / 20000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.22 * dpr, vy: (Math.random() - 0.5) * 0.22 * dpr, r: (Math.random() * 1.3 + 0.4) * dpr }));
    };
    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", (e) => { mouse.tx = e.clientX * dpr; mouse.ty = e.clientY * dpr; }, { passive: true });
    const link = 120;
    const draw = () => {
      requestAnimationFrame(draw);
      if (!visible() || scrollY > innerHeight * 3) { ctx.clearRect(0, 0, w, h); return; }
      mouse.x += (mouse.tx - mouse.x) * 0.08; mouse.y += (mouse.ty - mouse.y) * 0.08;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 150 * dpr && d > 0) { p.x += (dx / d) * dpr; p.y += (dy / d) * dpr; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0; if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
      }
      ctx.lineWidth = 0.6 * dpr;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < link * dpr) { ctx.strokeStyle = `rgba(255,253,219,${(1 - d / (link * dpr)) * 0.1})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const near = Math.hypot(a.x - mouse.x, a.y - mouse.y) < 180 * dpr;
        ctx.fillStyle = near ? "rgba(255,56,49,0.9)" : "rgba(255,253,219,0.3)";
        ctx.beginPath(); ctx.arc(a.x, a.y, near ? a.r * 1.8 : a.r, 0, Math.PI * 2); ctx.fill();
      }
    };
    draw();
  }

  grind();

  /* ---------- No GSAP or reduced motion: everything visible, stop ---------- */
  if (!hasGSAP || reduced) {
    root.classList.add("reduced");
    const pre = $("#pre"); if (pre) pre.remove();
    field();
    return;
  }

  /* ================================================================ */
  /* Motion                                                            */
  /* ================================================================ */
  const { ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "expo.out" });

  // Split the name into letters
  const nameEl = $("[data-split]");
  const nameText = nameEl.textContent;
  nameEl.textContent = "";
  const nameChars = [...nameText].map((ch) => {
    const w = document.createElement("span"); w.className = "cw"; w.setAttribute("aria-hidden", "true");
    const c = document.createElement("span"); c.className = "char"; c.textContent = ch;
    w.appendChild(c); nameEl.appendChild(w); return c;
  });
  // Manifesto words
  const manifesto = $("[data-words]");
  const mWords = manifesto.textContent.trim().split(/\s+/).map((t) => {
    const s = document.createElement("span"); s.className = "word"; s.textContent = t; return s;
  });
  manifesto.textContent = "";
  mWords.forEach((s) => { manifesto.appendChild(s); manifesto.appendChild(document.createTextNode(" ")); });
  const EM = ["customers.", "money", "plugs", "free."];
  mWords.forEach((w) => { if (EM.includes(w.textContent)) w.classList.add("is-em"); });

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (typeof window.Lenis !== "undefined") {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id.length > 1 ? $(id) : null;
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -70, duration: 1.4 });
    }));
    // Pause smooth scroll while a full-screen layer (menu, chat on phones) is open
    new MutationObserver(() => { document.body.style.overflow === "hidden" ? lenis.stop() : lenis.start(); }).observe(document.body, { attributes: true, attributeFilter: ["style"] });
  }

  /* ---------- Nav + progress ---------- */
  const nav = $("#nav"), prog = $("#progress");
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: (self) => {
      const y = self.scroll();
      gsap.set(prog, { scaleX: self.progress });
      nav.classList.toggle("is-scrolled", y > 40);
      nav.classList.toggle("is-hidden", y > lastY && y > 500 && !root.classList.contains("menu-open"));
      lastY = y;
    },
  });

  /* ---------- Cursor + magnetic ---------- */
  if (finePointer) {
    root.classList.add("has-cursor");
    const cur = $("#cursor"), label = $("#cursorLabel");
    const cx = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3" });
    const cy = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3" });
    addEventListener("pointermove", (e) => { root.classList.add("cursor-on"); cx(e.clientX); cy(e.clientY); }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor]");
      const h = e.target.closest("a, button");
      cur.classList.toggle("is-label", !!t);
      cur.classList.toggle("is-hover", !t && !!h);
      label.textContent = t ? t.dataset.cursor : "";
    });
    document.documentElement.addEventListener("pointerleave", () => root.classList.remove("cursor-on"));
    $$(".magnetic").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
      el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); xTo((e.clientX - (r.left + r.width / 2)) * 0.25); yTo((e.clientY - (r.top + r.height / 2)) * 0.25); });
      el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- Preloader → hero ---------- */
  const heroBits = ".hero__eyebrow, .hero__line, .hero__lead, .hero__ctas, .hero__proof, .avatar__chip";
  gsap.set(heroBits, { autoAlpha: 0, y: 30 });
  gsap.set(nameChars, { yPercent: 115, rotate: 6 });
  gsap.set(".avatar__frame", { clipPath: "inset(100% 0% 0% 0% round 40px)" });
  gsap.set(".toon--hero", { yPercent: 30 });
  gsap.set(".nav", { autoAlpha: 0 });

  const intro = gsap.timeline({ paused: true });
  intro
    .to(nameChars, { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.045 })
    .to(".hero__line", { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.25)
    .to(".avatar__frame", { clipPath: "inset(0% 0% 0% 0% round 40px)", duration: 1.3, ease: "expo.inOut" }, 0.05)
    .to(".toon--hero", { yPercent: 0, duration: 1.4, ease: "back.out(1.4)" }, 0.5)
    .to(".nav", { autoAlpha: 1, duration: 0.8 }, 0.4)
    .to(".hero__eyebrow, .hero__lead, .hero__ctas, .hero__proof", { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.55)
    .to(".avatar__chip", { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.15, ease: "back.out(2)" }, 1.1)
    .add(() => startRotators(), 0.8);

  const pre = $("#pre");
  const seen = (() => { try { return sessionStorage.getItem("marvin-pre") === "1"; } catch (e) { return false; } })();
  if (seen || !pre) {
    if (pre) pre.remove();
    intro.play();
  } else {
    try { sessionStorage.setItem("marvin-pre", "1"); } catch (e) { /* ignore */ }
    gsap.timeline({ onComplete: () => pre.remove() })
      .from(".pre__name span", { yPercent: 110, duration: 0.8 })
      .to("#preBar", { scaleX: 1, duration: 0.9, ease: "power2.inOut" }, 0)
      .to(".pre__name span", { yPercent: -110, duration: 0.55, ease: "expo.in" }, 0.95)
      .to(pre, { yPercent: -100, duration: 0.75, ease: "expo.inOut" }, 1.25)
      .add(() => intro.play(), 1.4);
  }

  toon($(".toon--hero"));
  toon($(".toon--grind"), { track: false });

  /* ---------- Hero parallax ---------- */
  gsap.to(".hero__name", { yPercent: -16, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".avatar", { y: -50, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  if (finePointer) {
    const frame = $(".avatar__frame");
    const rx = gsap.quickTo(frame, "rotationX", { duration: 0.9, ease: "power3" });
    const ry = gsap.quickTo(frame, "rotationY", { duration: 0.9, ease: "power3" });
    $(".hero").addEventListener("pointermove", (e) => { ry((e.clientX / innerWidth - 0.5) * 10); rx(-(e.clientY / innerHeight - 0.5) * 8); });
    $(".hero").addEventListener("pointerleave", () => { rx(0); ry(0); });
    nameChars.forEach((c) => c.parentElement.addEventListener("pointerenter", () => {
      gsap.fromTo(c, { yPercent: 0 }, { yPercent: -12, color: "#ff3831", duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1, onComplete: () => gsap.set(c, { clearProps: "color" }) });
    }));
  }

  /* ---------- Marquee driven by scroll velocity ---------- */
  $$(".marquee").forEach((m) => {
    const track = $(".marquee__track", m);
    track.innerHTML += track.innerHTML;
    let x = 0, vel = 0;
    gsap.ticker.add((t, dt) => {
      const v = lenis ? lenis.velocity : 0;
      vel += (v * 0.15 - vel) * 0.1;
      x -= (1 + Math.abs(vel)) * (vel < -0.05 ? -1 : 1) * (dt / 16.67);
      const W = track.scrollWidth / 2;
      if (x <= -W) x += W; if (x > 0) x -= W;
      track.style.transform = `translate3d(${x}px,0,0) skewX(${gsap.utils.clamp(-10, 10, -vel * 1.2)}deg)`;
    });
  });

  /* ---------- Section reveals ---------- */
  const up = (sel, trig, extra = {}) => $$(sel).forEach((el) => gsap.fromTo(el, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1.2, ...extra, scrollTrigger: { trigger: trig ? $(trig) : el, start: "top 88%" } }));
  up(".sec-head .h2"); up(".sec-head .kicker"); up(".sec-lead"); up(".tabs"); up(".tabpanel__intro");
  gsap.to(mWords, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: manifesto, start: "top 80%", end: "bottom 50%", scrub: 0.6 } });
  $$("[data-count]").forEach((el) => {
    const o = { v: 0 };
    gsap.fromTo(o, { v: 0 }, { v: Number(el.dataset.count), duration: 2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" }, onUpdate: () => { el.textContent = Math.round(o.v); } });
  });
  gsap.fromTo(".stat", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08, scrollTrigger: { trigger: ".stats", start: "top 88%" } });
  gsap.fromTo(".svc__row", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08, scrollTrigger: { trigger: "#svc", start: "top 85%" } });
  gsap.fromTo(".grind, .chat", { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 1.3, stagger: 0.12, scrollTrigger: { trigger: ".ai__grid", start: "top 85%" } });
  gsap.fromTo(".ai__list li", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06, scrollTrigger: { trigger: ".ai__list", start: "top 92%" } });
  gsap.fromTo(".guar, .pkg", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.06, scrollTrigger: { trigger: ".offer__grid", start: "top 88%" } });
  gsap.to(".ai__glow", { yPercent: 40, ease: "none", scrollTrigger: { trigger: ".ai", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.fromTo(".band", { scale: 0.92, autoAlpha: 0.4 }, { scale: 1, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: ".band", start: "top bottom", end: "top 55%", scrub: true } });

  /* ---------- Services: floating preview ---------- */
  if (finePointer) {
    const peek = $("#peek"), inner = $("#peekInner"), svc = $("#svc");
    const px = gsap.quickTo(peek, "x", { duration: 0.6, ease: "power3" });
    const py = gsap.quickTo(peek, "y", { duration: 0.6, ease: "power3" });
    let lastX = 0;
    svc.addEventListener("pointermove", (e) => {
      px(e.clientX + 28); py(e.clientY - 100);
      gsap.to(peek, { rotate: gsap.utils.clamp(-10, 10, (e.clientX - lastX) * 0.5), duration: 0.6 });
      lastX = e.clientX;
    });
    $$(".svc__row").forEach((row) => row.addEventListener("pointerenter", () => {
      const im = new Image(); im.src = row.dataset.img; im.alt = "";
      inner.appendChild(im);
      gsap.fromTo(im, { clipPath: "inset(100% 0 0 0)", scale: 1.25 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: 0.7 });
      while (inner.children.length > 3) inner.firstElementChild.remove();
    }));
    svc.addEventListener("pointerenter", () => gsap.to(peek, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)" }));
    svc.addEventListener("pointerleave", () => gsap.to(peek, { autoAlpha: 0, scale: 0.6, duration: 0.35, ease: "power3.in" }));
  }

  /* ---------- Process: each card shrinks back as the next one lands on top ---------- */
  const steps = $$(".step");
  steps.forEach((step, i) => {
    if (i === steps.length - 1) return;
    gsap.to(step, { scale: 0.9 + i * 0.02, filter: "brightness(.6)", ease: "none", scrollTrigger: { trigger: steps[i + 1], start: "top 90%", end: "top 30%", scrub: true } });
  });

  /* ---------- Wall ---------- */
  $$(".wall__col").forEach((col, i) => {
    gsap.fromTo(col, { yPercent: i % 2 ? -18 : 4 }, { yPercent: i % 2 ? 4 : -18, ease: "none", scrollTrigger: { trigger: ".wall", start: "top bottom", end: "bottom top", scrub: true } });
  });

  field();
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
