/* Marvin · UX Web Designer & AI Specialist
   Vanilla JS + GSAP/ScrollTrigger + Lenis (self-hosted in /marvin/vendor). */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  const SLUGS = ["rosario-travel","hoteles-rosario","ame-coffee","coded","haciendas-urucu","ventura-mall","sarumadi","bencar","isotek","haras-la-alhambra","fuerzaflow","restobar-os","fogo-de-chao","don-corte-fino","helibol","spc","firuwalk","bloom","sccs-website","sccs-sis","sccs-student-os","sccs-store","acs-calvert","fabrizio-saunero","fabrizios","iker-torrico","robin-thicke","farruko","jerry-rivera","angello-miami","cosmet","extracto-importado","prompt-atlas","product-suite","hattori","chickens-kingdom","pollos-campeon","ugos-pizza","pizza-rio","zapi-piza","wistupiku","iri-cookies","patio-design","bolivia-fitness","macororo","founders-ai","volt-lab","ai-creators-guild","ap-precalc","apush"];

  /* ---------- Text splitting ---------- */
  function splitChars(el) {
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    const chars = [];
    for (const ch of text) {
      const wrap = document.createElement("span");
      wrap.className = "char-wrap";
      wrap.setAttribute("aria-hidden", "true");
      const c = document.createElement("span");
      c.className = "char";
      c.textContent = ch === " " ? " " : ch;
      wrap.appendChild(c);
      el.appendChild(wrap);
      chars.push(c);
    }
    return chars;
  }
  function splitWords(el, wrapEach = true) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    return words.map((w) => {
      const word = document.createElement("span");
      word.className = "word";
      word.textContent = w;
      if (wrapEach) {
        const wrap = document.createElement("span");
        wrap.className = "word-wrap";
        wrap.appendChild(word);
        el.appendChild(wrap);
      } else {
        el.appendChild(word);
        el.appendChild(document.createTextNode(" "));
      }
      return word;
    });
  }
  function splitLines() {
    $$(".split-line").forEach((line) => {
      if (line.querySelector(".sl-in")) return;
      const inner = document.createElement("span");
      inner.className = "sl-in";
      while (line.firstChild) inner.appendChild(line.firstChild);
      line.appendChild(inner);
    });
  }

  /* ---------- Rolling button labels ---------- */
  $$("[data-roll]").forEach((el) => {
    const t = el.dataset.roll;
    el.innerHTML = `<span>${t}</span><span aria-hidden="true">${t}</span>`;
  });

  /* ---------- Clock (Santa Cruz, Bolivia) ---------- */
  const clock = $("#clock");
  const tick = () => {
    try {
      clock.textContent = "SCZ " + new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "America/La_Paz" }).format(new Date());
    } catch (e) { /* ignore */ }
  };
  if (clock) { tick(); setInterval(tick, 1000); }
  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Scramble nav links ---------- */
  const GLYPHS = "!<>-_\\/[]{}—=+*^?#ABCDEFX01";
  $$("[data-scramble]").forEach((a) => {
    const orig = a.textContent;
    let raf;
    a.addEventListener("mouseenter", () => {
      let f = 0;
      cancelAnimationFrame(raf);
      const run = () => {
        a.textContent = orig.split("").map((ch, i) => (i < f / 2 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
        f++;
        if (f / 2 <= orig.length) raf = requestAnimationFrame(run); else a.textContent = orig;
      };
      run();
    });
  });

  /* ---------- Wall of projects ---------- */
  const wall = $("#wallCols");
  if (wall) {
    const cols = 5;
    const shuffled = SLUGS.slice().sort(() => Math.random() - 0.5);
    for (let c = 0; c < cols; c++) {
      const col = document.createElement("div");
      col.className = "wall__col";
      for (let i = 0; i < 10; i++) {
        const slug = shuffled[(c * 10 + i) % shuffled.length];
        const img = document.createElement("img");
        img.loading = "lazy";
        img.decoding = "async";
        img.alt = "";
        img.src = `/assets/work/${slug}-xs.webp`;
        col.appendChild(img);
      }
      wall.appendChild(col);
    }
  }

  /* ---------- AI chat demo ---------- */
  const CONVOS = [
    [["user", "Do you have rooms for 2 this Friday near the lake?"], ["bot", "Yes! The <b>Lake View Suite</b> is free Friday and Saturday: $148/night with breakfast. Want me to hold it while you decide?"], ["user", "Yes please, and can I pay a deposit?"], ["bot", "Done. Here's your secure link for the <b>20% deposit</b>. I've also sent the details to the front desk on WhatsApp ✓"]],
    [["user", "¿Qué me recomiendas para 4 personas?"], ["bot", "Para 4 va perfecto el <b>Combo Nikkei</b>: 40 piezas, 2 ceviches y bebidas. Bs 389. ¿Lo pido para delivery o para recoger?"], ["user", "Delivery a Equipetrol 🙌"], ["bot", "Listo. Pedido enviado a cocina por <b>WhatsApp</b>, llega en ~35 min 🍣"]],
    [["user", "Which bull has the best weight gain this season?"], ["bot", "<b>Lote 14 · Urucú Imperador</b> leads with 1.24 kg/day. He's in the June auction. Want his full genetics sheet?"], ["user", "Send it, and connect me with sales."], ["bot", "Sheet sent ✓ I've opened a chat with the sales team on <b>WhatsApp</b> with your question attached."]]
  ];
  function runChat() {
    const body = $("#chatBody"), typing = $("#chatTyping");
    if (!body) return;
    let convo = 0, alive = true;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const add = (who, html) => {
      const m = document.createElement("div");
      m.className = `msg msg--${who}`;
      m.innerHTML = html;
      body.appendChild(m);
      requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add("in")));
      while (body.children.length > 6) body.firstElementChild.remove();
      return m;
    };
    const typeInto = async (text) => {
      typing.textContent = "";
      for (const ch of text) { typing.textContent += ch; await wait(reduced ? 0 : 22 + Math.random() * 30); }
      await wait(250);
      typing.textContent = "Ask anything…";
    };
    (async function loop() {
      while (alive) {
        for (const [who, html] of CONVOS[convo]) {
          if (who === "user") { await typeInto(html); add("user", html); await wait(500); }
          else {
            const t = add("bot", '<span class="typing"><i></i><i></i><i></i></span>');
            await wait(1100 + Math.random() * 500);
            t.innerHTML = html;
            await wait(1800);
          }
        }
        await wait(2600);
        $$(".msg", body).forEach((m) => m.classList.remove("in"));
        await wait(600);
        body.innerHTML = "";
        convo = (convo + 1) % CONVOS.length;
      }
    })();
  }
  let chatStarted = false;
  const chatEl = $("#chat");
  if (chatEl && "IntersectionObserver" in window) {
    new IntersectionObserver((ents, obs) => {
      if (ents.some((e) => e.isIntersecting) && !chatStarted) { chatStarted = true; runChat(); obs.disconnect(); }
    }, { threshold: 0.3 }).observe(chatEl);
  } else if (chatEl) runChat();

  /* ---------- Ambient particle field ---------- */
  function field() {
    const cv = $("#field");
    if (!cv || reduced) return;
    const ctx = cv.getContext("2d");
    let w, h, dpr, pts = [];
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr;
      const n = Math.round(Math.min(90, (innerWidth * innerHeight) / 16000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25 * dpr, vy: (Math.random() - 0.5) * 0.25 * dpr, r: (Math.random() * 1.4 + 0.4) * dpr }));
    };
    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", (e) => { mouse.tx = e.clientX * dpr; mouse.ty = e.clientY * dpr; });
    let visible = true;
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; });
    const link = 130;
    const draw = () => {
      requestAnimationFrame(draw);
      if (!visible) return;
      mouse.x += (mouse.tx - mouse.x) * 0.08; mouse.y += (mouse.ty - mouse.y) * 0.08;
      ctx.clearRect(0, 0, w, h);
      // cursor glow
      if (mouse.x > 0) {
        const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 360 * dpr);
        g.addColorStop(0, "rgba(255,56,49,0.10)"); g.addColorStop(1, "rgba(255,56,49,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      }
      for (const p of pts) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 160 * dpr) { p.x += (dx / d) * 1.2 * dpr; p.y += (dy / d) * 1.2 * dpr; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0; if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
      }
      ctx.lineWidth = 0.6 * dpr;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < link * dpr) { ctx.strokeStyle = `rgba(255,253,219,${(1 - d / (link * dpr)) * 0.12})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const near = Math.hypot(a.x - mouse.x, a.y - mouse.y) < 200 * dpr;
        ctx.fillStyle = near ? "rgba(255,56,49,0.9)" : "rgba(255,253,219,0.35)";
        ctx.beginPath(); ctx.arc(a.x, a.y, near ? a.r * 1.8 : a.r, 0, Math.PI * 2); ctx.fill();
      }
    };
    draw();
  }

  /* ---------- No GSAP or reduced motion: show everything and stop ---------- */
  function staticMode() {
    root.classList.add("reduced");
    const pre = $("#pre"); if (pre) pre.remove();
    $$("[data-count]").forEach((el) => { el.textContent = el.dataset.count; });
    $$(".manifesto__text").forEach((el) => { el.querySelectorAll(".word").forEach((w) => (w.style.opacity = 1)); });
  }
  if (!hasGSAP || reduced) {
    staticMode();
    field();
    return;
  }

  /* =================================================================
     Motion
     ================================================================= */
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "expo.out" });

  // Splits
  const heroChars = splitChars($("[data-split]"));
  const heroWords = splitWords($("[data-split-words]"));
  const manifesto = $("[data-words]");
  const mWords = splitWords(manifesto, false);
  const EM = ["other", "kind:", "trust", "AI", "sleep."];
  mWords.forEach((w) => { if (EM.includes(w.textContent)) w.classList.add("is-em"); });
  splitLines();

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (typeof window.Lenis !== "undefined") {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id.length > 1 ? $(id) : null;
      if (!target && id !== "#top") return;
      e.preventDefault();
      lenis.scrollTo(id === "#top" ? 0 : target, { offset: -40, duration: 1.6 });
    }));
  }

  /* ---------- Nav: progress, hide on scroll down ---------- */
  const nav = $("#nav");
  const prog = $("#progress");
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: (self) => {
      const y = self.scroll();
      gsap.set(prog, { scaleX: self.progress });
      nav.classList.toggle("is-scrolled", y > 40);
      nav.classList.toggle("is-hidden", y > lastY && y > 400);
      lastY = y;
    }
  });

  /* ---------- Cursor + magnetic ---------- */
  if (finePointer) {
    root.classList.add("has-cursor");
    const cur = $("#cursor"), dot = $("#cursorDot"), label = $("#cursorLabel");
    const cx = gsap.quickTo(cur, "x", { duration: 0.5, ease: "power3" });
    const cy = gsap.quickTo(cur, "y", { duration: 0.5, ease: "power3" });
    const dx = gsap.quickTo(dot, "x", { duration: 0.08, ease: "none" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.08, ease: "none" });
    addEventListener("pointermove", (e) => { root.classList.add("cursor-on"); cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY); });
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor]");
      const h = e.target.closest("a, button, .svc__row");
      cur.classList.toggle("is-label", !!t);
      cur.classList.toggle("is-hover", !t && !!h);
      label.textContent = t ? t.dataset.cursor : "";
    });
    document.documentElement.addEventListener("pointerleave", () => root.classList.remove("cursor-on"));

    $$(".magnetic").forEach((el) => {
      const strength = el.classList.contains("cta__btn") ? 0.45 : 0.3;
      const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, 0.4)" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      });
      el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- Preloader → hero intro ---------- */
  const pre = $("#pre");
  const num = $("#preNum");
  const counter = { v: 0 };
  gsap.set(".hero__eyebrow, .hero__foot .reveal-up, .portrait__cap, .portrait__chip, .badge, .nav", { autoAlpha: 0 });
  gsap.set(heroChars, { yPercent: 115, rotate: 8 });
  gsap.set(heroWords, { yPercent: 110 });
  gsap.set(".row--3 .hero__serif", { autoAlpha: 0, y: 40, filter: "blur(12px)" });
  gsap.set(".portrait__frame", { clipPath: "inset(100% 0% 0% 0% round 22px)" });
  gsap.set(".portrait__img, .portrait__fallback", { scale: 1.4 });

  const intro = gsap.timeline({ paused: true });
  intro
    .to(heroChars, { yPercent: 0, rotate: 0, duration: 1.4, stagger: 0.05 })
    .to(heroWords, { yPercent: 0, duration: 1.2, stagger: 0.08 }, 0.25)
    .to(".row--3 .hero__serif", { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.4 }, 0.45)
    .to(".portrait__frame", { clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 1.6, ease: "expo.inOut" }, 0.1)
    .to(".portrait__img, .portrait__fallback", { scale: 1, duration: 2.2, ease: "expo.out" }, 0.5)
    .to(".nav", { autoAlpha: 1, duration: 1 }, 0.6)
    .fromTo(".hero__eyebrow", { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.6)
    .fromTo(".hero__foot .reveal-up", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.12 }, 0.8)
    .fromTo(".portrait__cap", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.2)
    .fromTo(".portrait__chip", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 1, stagger: 0.15, ease: "back.out(2)" }, 1.2)
    .fromTo(".badge", { autoAlpha: 0, scale: 0.4, rotate: -90 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.4 }, 1.1)
    .add(() => { lenis && lenis.start(); startSwap(); }, 0.9);

  const preTl = gsap.timeline({ onComplete: () => { pre.remove(); } });
  preTl
    .fromTo(".pre__line > *", { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.12 })
    .to(counter, {
      v: 100, duration: 1.8, ease: "power2.inOut",
      onUpdate: () => { num.textContent = String(Math.round(counter.v)).padStart(3, "0"); gsap.set("#preBar", { scaleX: counter.v / 100 }); }
    }, 0.1)
    .to(".pre__line > *", { yPercent: -110, duration: 0.8, stagger: 0.06, ease: "expo.in" }, ">-0.1")
    .to(".pre__count, .pre__bar", { autoAlpha: 0, duration: 0.4 }, "<")
    .fromTo(".pre__curtain", { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: "expo.inOut" }, ">-0.2")
    .set(pre, { background: "transparent" })
    .set(".pre__grid, .pre__name, .pre__count, .pre__bar", { display: "none" })
    .to(".pre__curtain", { yPercent: -100, duration: 0.9, ease: "expo.inOut" })
    .add(() => intro.play(), "<0.15");

  /* ---------- Hero word swap ---------- */
  function startSwap() {
    const swap = $("#swap");
    const words = ["think.", "sell.", "convert.", "speak.", "scale.", "feel."];
    let i = 0;
    setInterval(() => {
      i = (i + 1) % words.length;
      const old = swap.firstElementChild;
      const nw = document.createElement("span");
      nw.textContent = words[i];
      nw.style.position = "absolute"; nw.style.left = 0; nw.style.top = 0;
      swap.appendChild(nw);
      gsap.timeline()
        .to(old, { yPercent: -110, rotate: -6, duration: 0.8, ease: "expo.inOut" })
        .fromTo(nw, { yPercent: 110, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 0.8, ease: "expo.inOut" }, 0)
        .add(() => { old.remove(); nw.style.position = ""; });
    }, 2400);
  }

  /* ---------- Hero scroll parallax + portrait tilt ---------- */
  gsap.to(".row--1", { yPercent: -18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".row--2, .row--3", { yPercent: -40, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".portrait__img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".portrait", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".portrait", { y: -60, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  if (finePointer) {
    const frame = $(".portrait__frame");
    const rx = gsap.quickTo(frame, "rotationX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(frame, "rotationY", { duration: 0.8, ease: "power3" });
    $(".hero").addEventListener("pointermove", (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      ry(nx * 14); rx(-ny * 12);
    });
    $(".hero").addEventListener("pointerleave", () => { rx(0); ry(0); });
    // characters react to the pointer
    heroChars.forEach((c) => {
      c.parentElement.addEventListener("pointerenter", () => {
        gsap.fromTo(c, { yPercent: 0 }, { yPercent: -14, color: "#ff3831", duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1, onComplete: () => gsap.set(c, { clearProps: "color" }) });
      });
    });
  }

  /* ---------- Marquees driven by scroll velocity ---------- */
  $$(".marquee").forEach((m) => {
    const track = $(".marquee__track", m);
    track.innerHTML += track.innerHTML; // duplicate for seamless loop
    const dir = Number(m.dataset.speed) || 1;
    let x = 0, vel = 0;
    const width = () => track.scrollWidth / 2;
    gsap.ticker.add((t, dt) => {
      const v = lenis ? lenis.velocity : 0;
      vel += ((v * 0.15) - vel) * 0.1;
      const speed = (1.1 + Math.abs(vel)) * (vel < -0.05 ? -1 : 1) * dir;
      x -= speed * (dt / 16.67);
      const W = width();
      if (x <= -W) x += W; if (x > 0) x -= W;
      track.style.transform = `translate3d(${x}px,0,0) skewX(${gsap.utils.clamp(-12, 12, -vel * 1.5)}deg)`;
    });
  });

  /* ---------- Generic reveals ---------- */
  $$(".split-line .sl-in").forEach((el) => {
    gsap.fromTo(el, { yPercent: 110, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.4, scrollTrigger: { trigger: el.parentElement, start: "top 88%" } });
  });
  $$("main .reveal-up").forEach((el) => {
    if (el.closest(".hero")) return;
    gsap.to(el, { autoAlpha: 1, y: 0, duration: 1.2, scrollTrigger: { trigger: el, start: "top 90%" } });
  });
  $$(".kicker").forEach((el) => {
    gsap.fromTo(el, { autoAlpha: 0, x: -30 }, { autoAlpha: 1, x: 0, duration: 1, scrollTrigger: { trigger: el, start: "top 92%" } });
  });

  /* ---------- Manifesto: word scrub ---------- */
  gsap.to(mWords, {
    opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: manifesto, start: "top 80%", end: "bottom 45%", scrub: 0.6 }
  });
  gsap.fromTo(".signature", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 2, ease: "power2.inOut", scrollTrigger: { trigger: ".manifesto__sign", start: "top 90%" } });

  /* ---------- Stats ---------- */
  $$("[data-count]").forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: Number(el.dataset.count), duration: 2.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" }, onUpdate: () => { el.textContent = Math.round(o.v); } });
  });
  gsap.fromTo(".stat", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1, scrollTrigger: { trigger: ".stats", start: "top 85%" } });

  /* ---------- Work: pinned horizontal scroll (desktop) ---------- */
  const mm = gsap.matchMedia();
  mm.add("(min-width: 821px)", () => {
    const track = $("#workTrack");
    const dist = () => track.scrollWidth - innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: "#workPin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    $$(".card", track).forEach((card) => {
      const img = $(".card__media img", card);
      if (img) gsap.fromTo(img, { xPercent: -8 }, { xPercent: 8, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      const media = $(".card__media", card) || $(".card__end", card);
      gsap.fromTo(media, { clipPath: "inset(12% 12% 12% 12% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", ease: "none", scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 95%", end: "left 45%", scrub: true } });
      gsap.fromTo($$(".card__meta > *", card), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.08, duration: 1, scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 75%" } });
    });
  });
  mm.add("(max-width: 820px)", () => {
    $$(".card").forEach((card) => {
      const media = $(".card__media", card) || $(".card__end", card);
      gsap.fromTo(media, { clipPath: "inset(20% 10% 0% 10% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", ease: "none", scrollTrigger: { trigger: card, start: "top 95%", end: "top 45%", scrub: true } });
      const img = $(".card__media img", card);
      if (img) gsap.fromTo(img, { scale: 1.3 }, { scale: 1.05, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });

  /* ---------- Services: rows + floating preview ---------- */
  gsap.fromTo(".svc__row", { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1, scrollTrigger: { trigger: "#svc", start: "top 85%" } });
  if (finePointer) {
    const peek = $("#peek"), inner = $("#peekInner");
    const px = gsap.quickTo(peek, "x", { duration: 0.6, ease: "power3" });
    const py = gsap.quickTo(peek, "y", { duration: 0.6, ease: "power3" });
    let lastX = 0;
    const svc = $("#svc");
    svc.addEventListener("pointermove", (e) => {
      px(e.clientX + 30); py(e.clientY - 110);
      gsap.to(peek, { rotate: gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6), duration: 0.6 });
      lastX = e.clientX;
    });
    $$(".svc__row").forEach((row) => {
      row.addEventListener("pointerenter", () => {
        const img = new Image();
        img.src = row.dataset.img; img.alt = "";
        inner.appendChild(img);
        gsap.fromTo(img, { clipPath: "inset(100% 0 0 0)", scale: 1.3 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: 0.7, ease: "expo.out" });
        while (inner.children.length > 3) inner.firstElementChild.remove();
      });
    });
    svc.addEventListener("pointerenter", () => gsap.to(peek, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)" }));
    svc.addEventListener("pointerleave", () => gsap.to(peek, { autoAlpha: 0, scale: 0.6, duration: 0.4, ease: "power3.in" }));
  }

  /* ---------- AI section ---------- */
  gsap.fromTo(".chat", { y: 120, rotate: 4, autoAlpha: 0 }, { y: 0, rotate: 0, autoAlpha: 1, duration: 1.6, scrollTrigger: { trigger: ".chat", start: "top 90%" } });
  gsap.to(".ai__glow", { yPercent: 40, ease: "none", scrollTrigger: { trigger: ".ai", start: "top bottom", end: "bottom top", scrub: true } });

  /* ---------- Process: stacking cards shrink as the next arrives ---------- */
  const steps = $$(".step");
  steps.forEach((step, i) => {
    gsap.fromTo(step, { y: 100, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, scrollTrigger: { trigger: step, start: "top 95%" } });
    if (i < steps.length - 1 && innerWidth > 820) {
      gsap.to(step, { scale: 0.92 + i * 0.02, filter: "brightness(.7)", ease: "none", scrollTrigger: { trigger: steps[i + 1], start: "top bottom", end: "top 30%", scrub: true } });
    }
  });

  /* ---------- Wall: columns drift in opposite directions ---------- */
  $$(".wall__col").forEach((col, i) => {
    gsap.fromTo(col, { yPercent: i % 2 ? -22 : 4 }, { yPercent: i % 2 ? 4 : -22, ease: "none", scrollTrigger: { trigger: ".wall", start: "top bottom", end: "bottom top", scrub: true } });
  });
  gsap.fromTo(".wall__cols", { scale: 1.25, rotate: -14 }, { scale: 1, rotate: -8, ease: "none", scrollTrigger: { trigger: ".wall", start: "top bottom", end: "center center", scrub: true } });

  /* ---------- CTA + footer ---------- */
  gsap.fromTo(".cta__btn", { scale: 0, rotate: -180 }, { scale: 1, rotate: 0, duration: 1.6, ease: "elastic.out(1, 0.6)", scrollTrigger: { trigger: ".cta__btn", start: "top 92%" } });
  gsap.fromTo(".cta__alt a", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 1, scrollTrigger: { trigger: ".cta__alt", start: "top 95%" } });
  gsap.fromTo(".foot__big span", { yPercent: 60, scaleY: 1.4 }, { yPercent: 0, scaleY: 1, ease: "none", scrollTrigger: { trigger: ".foot", start: "top bottom", end: "bottom bottom", scrub: true } });

  /* ---------- Start ---------- */
  field();
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
