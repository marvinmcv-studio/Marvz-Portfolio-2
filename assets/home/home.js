/* Marvz Studio · Home page
   Intro, cursor, magnetic buttons, reveals, count-ups, kinetic type, the work rail,
   the motion lab tiles, and mounting the squishy Marvin and the services playground.
   Everything degrades: with JS off the page is plain and readable; with reduced
   motion the decorative movement stops. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const track = (name, extra) => { try { window.va && window.va("event", Object.assign({ name }, extra || {})); } catch (e) {} };

  /* ---------- Intro (once per visit) ---------- */
  const intro = $("#intro");
  const done = () => { document.documentElement.classList.add("is-ready"); intro && intro.remove(); };
  if (!intro || reduce || document.documentElement.classList.contains("no-intro")) done();
  else {
    try { sessionStorage.setItem("marvz-intro", "1"); } catch (e) {}
    intro.classList.add("is-on");
    setTimeout(() => intro.classList.add("is-out"), 1050);
    setTimeout(done, 1650);
  }

  /* ---------- Header ---------- */
  const hd = $("#hd");
  let lastY = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    hd.classList.toggle("is-solid", y > 20);
    hd.classList.toggle("is-hidden", y > 400 && y > lastY && !document.body.classList.contains("sheet-open"));
    lastY = y;
  }, { passive: true });
  const burger = $("#burger"), sheet = $("#sheet");
  const setSheet = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    sheet.hidden = !open;
    document.body.classList.toggle("sheet-open", open);
  };
  burger.addEventListener("click", () => setSheet(sheet.hidden));
  sheet.addEventListener("click", (e) => { if (e.target.closest("a")) setSheet(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) { setSheet(false); burger.focus(); } });

  /* ---------- Tracking ---------- */
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-track]"); if (a) track(a.dataset.track); });

  /* ---------- Cursor + magnetic ---------- */
  if (fine && !reduce) {
    const cur = $("#cursor"), label = $(".cursor__label", cur);
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; cur.classList.add("is-on"); }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("a, button, [data-cursor], canvas.toon, .rail");
      cur.classList.toggle("is-big", !!t);
      label.textContent = (t && t.dataset.cursor) || (t && t.matches("canvas.toon") ? "Pull" : t && t.matches(".rail") ? "Drag" : "");
      cur.classList.toggle("has-label", !!label.textContent);
    });
    document.addEventListener("pointerleave", () => cur.classList.remove("is-on"));
    (function loop() {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      cur.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      cur.querySelector(".cursor__ring").style.transform = `translate3d(${rx - x}px, ${ry - y}px, 0)`;
      requestAnimationFrame(loop);
    })();
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------- Reveals + count-ups ---------- */
  const countUp = (el) => {
    const to = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const step = (now) => { const p = Math.min(1, (now - t0) / dur); el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 4)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((en) => en.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      if (e.target.dataset.count) countUp(e.target);
      io.unobserve(e.target);
    }), { threshold: 0.15 });
    $$(".reveal, [data-count], .sec__head, .tile, .about__copy, .quote__intro, .kin").forEach((el, i) => { el.style.setProperty("--i", i % 6); io.observe(el); });
  } else {
    $$(".reveal, .sec__head, .tile, .about__copy, .quote__intro, .kin").forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Squishy Marvin ---------- */
  const toon = $("#toon");
  if (toon && window.MarvzSquish) {
    const api = window.MarvzSquish.mount(toon, { say: $("#toonSay"), count: $("#toonCount"), hint: $("#toonHint") });
    window.__squish = api;
  }

  /* ---------- Services playground ---------- */
  const pg = $("#playground");
  if (pg && window.MarvzPlayground) window.MarvzPlayground.mount(pg);

  /* ---------- Kinetic type: weight follows the cursor ---------- */
  $$("[data-kinetic]").forEach((el) => {
    const text = el.textContent;
    el.textContent = "";
    const sr = document.createElement("span"); sr.className = "sr-jump"; sr.textContent = text; el.appendChild(sr);
    const wrap = document.createElement("span"); wrap.setAttribute("aria-hidden", "true"); el.appendChild(wrap);
    const letters = [...text].map((ch) => { const s = document.createElement("span"); s.className = "kl"; s.textContent = ch === " " ? " " : ch; wrap.appendChild(s); return s; });
    if (reduce) return;
    let px = -9999, py = -9999, active = false, raf = 0;
    const paint = () => {
      raf = 0;
      for (const l of letters) {
        const r = l.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        const k = active ? Math.max(0, 1 - d / 360) : 0;
        const e = k * k * (3 - 2 * k);
        l.style.fontVariationSettings = `"wght" ${Math.round(260 + 540 * e)}, "wdth" ${Math.round(75 + 25 * e)}, "opsz" 96`;
        l.style.transform = `translateY(${(-e * 0.08).toFixed(3)}em)`;
        l.style.color = e > 0.55 ? "var(--red)" : "";
      }
    };
    const sec = el.closest("section");
    sec.addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; active = true; if (!raf) raf = requestAnimationFrame(paint); });
    sec.addEventListener("pointerleave", () => { active = false; if (!raf) raf = requestAnimationFrame(paint); });
    // Touch / idle: a slow wave runs through the word when nobody is pointing.
    let t = 0;
    const idle = () => {
      if (!active && el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0) {
        t += 0.02;
        letters.forEach((l, i) => {
          const e = (Math.sin(t * 2 - i * 0.45) + 1) / 2;
          l.style.fontVariationSettings = `"wght" ${Math.round(260 + 420 * e)}, "wdth" ${Math.round(80 + 20 * e)}, "opsz" 96`;
          l.style.transform = "";
          l.style.color = "";
        });
      }
      requestAnimationFrame(idle);
    };
    requestAnimationFrame(idle);
  });

  /* ---------- Work rail ---------- */
  const WORK = [
    ["haras-la-alhambra", "Haras La Alhambra", "Equestrian · Santa Cruz", "A cinematic, bilingual site that sells horses, lessons and events.", "/marvin/work/websites/#haras-la-alhambra", "#c9a46a"],
    ["bencar", "Bencar", "Apple reseller · Bolivia", "3D motion, and an AI receptionist answering from the live catalog.", "/marvin/work/stores/#bencar", "#7aa8ff"],
    ["hattori", "Hattori", "Nikkei restaurant · Santa Cruz", "Orders taken at peak hour without a person typing a word.", "/marvin/work/ai/#hattori", "#ff3831"],
    ["restobar-os", "RestoBar OS", "Restaurant ERP · Bolivia", "The owner runs the restaurant from their phone.", "/marvin/work/systems/#restobar-os", "#ff8a3d"],
    ["macororo", "Macororó 16 | 17", "Real estate · Santa Cruz", "Buyers tour two unfinished towers from their phone.", "/marvin/work/websites/#macororo", "#d9d2c0"],
    ["fuerzaflow", "FuerzaFlow", "Fitness app · 6 languages", "An AI coach that changes the plan when life does.", "/marvin/work/apps/#fuerzaflow", "#3ddc84"],
    ["sarumadi", "Sarumadi", "Hardware store · Santa Cruz", "500 tools, and orders that arrive already written out.", "/marvin/work/stores/#sarumadi", "#ffd23d"],
    ["rosario-travel", "Rosario Travel", "Travel · Andes", "Travellers plan and book in one visit, in their own language.", "/marvin/work/websites/#rosario-travel", "#7fd3c7"],
    ["firuwalk", "FiruWalk", "Pet marketplace · Santa Cruz", "Owners watch the walk live on GPS.", "/marvin/work/apps/#firuwalk", "#ff6ad5"],
  ];
  const trackEl = $("#railTrack");
  if (trackEl) {
    trackEl.innerHTML = WORK.map(([slug, name, sector, result, href, tint], i) => `
      <a class="card tilt" href="${href}" style="--tint:${tint}" data-cursor="Open">
        <div class="card__shot"><div class="card__bar" aria-hidden="true"><i></i><i></i><i></i></div>
          <img loading="lazy" decoding="async" src="/assets/work/${slug}-sm.webp" srcset="/assets/work/${slug}-xs.webp 480w, /assets/work/${slug}-sm.webp 800w" sizes="(max-width: 760px) 78vw, 440px" width="800" height="500" alt="${name} website"></div>
        <div class="card__meta"><p class="mono">${String(i + 1).padStart(2, "0")} · ${sector}</p><h3>${name}</h3><p>${result}</p><span class="card__go" aria-hidden="true">↗</span></div>
      </a>`).join("");
    const rail = $("#rail"), bar = $("#railBar");
    const upd = () => { const max = rail.scrollWidth - rail.clientWidth; bar.style.transform = `scaleX(${max > 0 ? Math.max(0.08, rail.scrollLeft / max) : 1})`; };
    rail.addEventListener("scroll", upd, { passive: true }); upd();
    // Mouse drag with momentum (touch already scrolls natively).
    let down = false, sx = 0, sl = 0, v = 0, lx = 0, moved = 0;
    rail.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = 0; sx = lx = e.clientX; sl = rail.scrollLeft; v = 0; rail.classList.add("is-drag"); });
    addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); rail.scrollLeft = sl - dx; v = e.clientX - lx; lx = e.clientX; });
    addEventListener("pointerup", () => {
      if (!down) return; down = false; rail.classList.remove("is-drag");
      const glide = () => { if (Math.abs(v) < 0.5) return; rail.scrollLeft -= v; v *= 0.92; requestAnimationFrame(glide); };
      if (!reduce) glide();
    });
    rail.addEventListener("click", (e) => { if (moved > 6) { e.preventDefault(); moved = 0; } }, true);
    rail.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") rail.scrollBy({ left: 360, behavior: "smooth" }); if (e.key === "ArrowLeft") rail.scrollBy({ left: -360, behavior: "smooth" }); });
  }

  /* ---------- Tilt with glare ---------- */
  if (fine && !reduce) {
    document.addEventListener("pointermove", (e) => {
      const t = e.target.closest && e.target.closest(".tilt");
      $$(".tilt.is-tilting").forEach((el) => { if (el !== t) { el.classList.remove("is-tilting"); el.style.transform = ""; } });
      if (!t) return;
      const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      t.classList.add("is-tilting");
      t.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(0)`;
      t.style.setProperty("--gx", `${(x + 0.5) * 100}%`); t.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
    }, { passive: true });
  }

  /* ---------- Motion lab ---------- */
  // 01 Branding: click to remix the palette.
  const PALETTES = [["#ff3831", "#fffddb"], ["#3ddc84", "#0e0d0d"], ["#7aa8ff", "#fffddb"], ["#ff8a3d", "#1d1a1a"], ["#ff6ad5", "#fffddb"], ["#ffd23d", "#0e0d0d"]];
  const brand = $(".tile--brand");
  if (brand) {
    let pi = 0;
    const remix = () => { pi = (pi + 1) % PALETTES.length; brand.style.setProperty("--b1", PALETTES[pi][0]); brand.style.setProperty("--b2", PALETTES[pi][1]); brand.classList.remove("is-remix"); void brand.offsetWidth; brand.classList.add("is-remix"); track("lab-brand"); };
    brand.addEventListener("click", remix);
    brand.setAttribute("tabindex", "0");
    brand.setAttribute("role", "button");
    brand.setAttribute("aria-label", "Remix the brand palette");
    brand.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); remix(); } });
  }
  // 02 3D ring of type
  const ring = $("#ring3d");
  if (ring) {
    const words = "WEBSITES ✦ STORES ✦ APPS ✦ AI ✦ BRANDING ✦ MOTION ✦ ".split("");
    const n = words.length;
    ring.innerHTML = words.map((c, i) => `<span style="transform: rotateY(${(360 / n) * i}deg) translateZ(var(--r))">${c === " " ? "&nbsp;" : c}</span>`).join("");
    ring.style.setProperty("--n", n);
  }
  // 03 Goo follows the cursor
  const gooStage = $("#gooStage"), me = $(".goo__me");
  if (gooStage && me) {
    gooStage.addEventListener("pointermove", (e) => { const r = gooStage.getBoundingClientRect(); me.style.transform = `translate(${e.clientX - r.left - 40}px, ${e.clientY - r.top - 40}px)`; me.classList.add("is-on"); });
    gooStage.addEventListener("pointerleave", () => me.classList.remove("is-on"));
  }
  // 04 Micro-interaction button
  const mb = $("#microBtn");
  if (mb) {
    mb.addEventListener("click", () => {
      if (mb.dataset.state) { mb.dataset.state = ""; return; }
      mb.dataset.state = "load";
      setTimeout(() => {
        mb.dataset.state = "ok";
        if (!reduce) for (let i = 0; i < 18; i++) {
          const s = document.createElement("i");
          s.className = "confetti";
          s.style.setProperty("--a", `${(360 / 18) * i}deg`);
          s.style.setProperty("--c", PALETTES[i % PALETTES.length][0]);
          mb.parentElement.appendChild(s);
          setTimeout(() => s.remove(), 900);
        }
        track("lab-micro");
      }, 900);
    });
  }
  // 06 Odometer
  const odo = $("[data-odo]");
  if (odo && "IntersectionObserver" in window) {
    new IntersectionObserver((en, o) => {
      if (!en[0].isIntersecting) return;
      o.disconnect();
      const to = +odo.dataset.odo;
      if (reduce) { odo.textContent = String(to); return; }
      let n = 0;
      const tick = () => { n++; odo.textContent = String(n).padStart(2, "0"); odo.classList.remove("is-tick"); void odo.offsetWidth; odo.classList.add("is-tick"); if (n < to) setTimeout(tick, 14 + Math.pow(n / to, 6) * 160); };
      tick();
    }, { threshold: 0.6 }).observe(odo);
  }

  /* ---------- Marquee: a hidden copy makes the loop seamless ---------- */
  $$(".marq__track").forEach((t) => { const c = t.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelectorAll("[data-jump-done]").forEach((x) => x.removeAttribute("data-jump-done")); t.after(c); });

  /* ---------- Hide the floating WhatsApp button while the funnel is on screen ---------- */
  const quote = $("#quote");
  if (quote && "IntersectionObserver" in window) {
    new IntersectionObserver((en) => document.body.classList.toggle("at-quote", en[0].isIntersecting), { threshold: 0.2 }).observe(quote);
  }

  /* ---------- Misc ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = String(new Date().getFullYear())));
})();
