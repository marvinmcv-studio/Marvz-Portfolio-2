/* Marvz Studio · Services playground
   Every service is a physical block. Drop more with the buttons, drag and throw
   them, shake the box, switch gravity off. Tap a block to see what it gets you.
   Physics: Matter.js (loaded only when the box scrolls into view). Blocks are real
   <button>s positioned over the simulation, so text stays crisp and keyboard users
   can still tab to them and open the details. */
(function () {
  "use strict";

  const GROUPS = {
    websites: { label: "Websites", blocks: ["Websites", "Landing pages", "Google & Maps", "Booking sites"], outcome: "More enquiries from the same traffic.", price: "From US$2,900 · live in 2–3 weeks", href: "/marvin/work/websites/" },
    stores: { label: "Online stores", blocks: ["Online stores", "WhatsApp checkout", "Card payments", "Campaign pages"], outcome: "Keep 100% of every sale.", price: "From US$3,800 · live in 4–5 weeks", href: "/marvin/work/stores/" },
    ai: { label: "AI", blocks: ["AI receptionists", "Chatbots", "WhatsApp bots", "Automations"], outcome: "Every message answered in seconds. 24/7.", price: "From US$1,290 + US$69/month · live in 1–2 weeks", href: "/marvin/work/ai/" },
    apps: { label: "Apps", blocks: ["Mobile apps", "Installable apps", "Works offline"], outcome: "An app on your customer's home screen.", price: "Fixed quote after a 20-minute call · prototype in 1–2 weeks", href: "/marvin/work/apps/" },
    systems: { label: "CRMs & ERPs", blocks: ["CRMs", "ERPs", "Back offices", "Kitchen screens"], outcome: "One place to run the business. From your phone.", price: "Fixed quote after a 20-minute call · first module in 3–5 weeks", href: "/marvin/work/systems/" },
    brand: { label: "Branding & motion", blocks: ["Branding", "Motion design", "Scroll films", "Art direction"], outcome: "A brand people remember, on a site that moves.", price: "Brand identity US$1,900 · included in Flagship", href: "/projects/" },
  };
  const ORDER = Object.keys(GROUPS);
  const MAX = 42;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function loadMatter() {
    if (window.Matter) return Promise.resolve(window.Matter);
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "/assets/vendor/matter-0.20.0.min.js";
      s.onload = () => res(window.Matter);
      s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  function mount(root) {
    const world = root.querySelector(".play__world");
    const info = root.querySelector(".play__info");
    const countEl = root.querySelector("[data-play-count]");
    const controls = root.querySelector(".play__controls");
    const blocks = []; // { el, body, group }
    let M, engine, walls = [], drag = null, raf = 0, visible = false, zeroG = false, started = false, selected = null;

    function show(group, label) {
      const g = GROUPS[group];
      info.innerHTML = `<p class="mono"><span class="dot"></span>${g.label}</p>
        <h3>${label === g.blocks[0] ? "" : `<span class="play__tag">${label}</span>`}${g.outcome}</h3>
        <p class="play__price mono">${g.price}</p>
        <a class="play__link" href="${g.href}">See the work <span aria-hidden="true">→</span></a>`;
      info.classList.remove("is-pop"); void info.offsetWidth; info.classList.add("is-pop");
      try { window.va && window.va("event", { name: "play-select", group }); } catch (e) {}
    }

    function makeEl(group, label, i) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = `pb pb--${group}${i % 2 ? " pb--line" : ""}`;
      el.textContent = label;
      el.dataset.group = group;
      el.addEventListener("click", () => {
        if (el.dataset.dragged === "1") { el.dataset.dragged = ""; return; }
        if (selected) selected.classList.remove("is-sel");
        selected = el; el.classList.add("is-sel");
        show(group, label);
      });
      world.appendChild(el);
      return el;
    }

    function ball() {
      const el = document.createElement("div");
      el.className = "pb-ball";
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#ff3831"/><path d="M32 13c13 0 20 8 20 21 0 13-9 22-20 22S12 47 12 34c0-13 7-21 20-21z" fill="#d9996f"/><path d="M12 33c-2-15 6-24 20-24 12 0 20 6 21 17-3-5-7-8-12-9-7 3-15 3-22 1-4 3-6 9-7 15z" fill="#141010"/><ellipse cx="25" cy="35" rx="4.6" ry="5.4" fill="#fff"/><ellipse cx="39" cy="35" rx="4.6" ry="5.4" fill="#fff"/><circle class="pb-eye" cx="25.5" cy="36" r="2.8" fill="#2a170b"/><circle class="pb-eye" cx="39.5" cy="36" r="2.8" fill="#2a170b"/><path d="M26 45c4 4 8 4 12 0" stroke="#5b1d16" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
      world.appendChild(el);
      return el;
    }

    function size() { return [world.clientWidth, world.clientHeight]; }

    function buildWalls() {
      const [w, h] = size();
      if (walls.length) M.Composite.remove(engine.world, walls);
      const t = 200, opts = { isStatic: true, friction: 0.4, restitution: 0.3 };
      walls = [
        M.Bodies.rectangle(w / 2, h + t / 2, w * 3, t, opts),
        M.Bodies.rectangle(-t / 2, h / 2 - 600, t, h * 2 + 1200, opts),
        M.Bodies.rectangle(w + t / 2, h / 2 - 600, t, h * 2 + 1200, opts),
        M.Bodies.rectangle(w / 2, -900 - t / 2, w * 3, t, opts),
      ];
      M.Composite.add(engine.world, walls);
    }

    function add(group, label, i = 0, x, y) {
      const [w] = size();
      const el = makeEl(group, label, i);
      const bw = el.offsetWidth, bh = el.offsetHeight;
      const body = M.Bodies.rectangle(x ?? (bw / 2 + Math.random() * Math.max(1, w - bw)), y ?? (-60 - Math.random() * 200), bw, bh, {
        chamfer: { radius: bh / 2 - 1 }, restitution: 0.45, friction: 0.25, frictionAir: zeroG ? 0.02 : 0.012, density: 0.0016,
      });
      M.Body.setAngle(body, (Math.random() - 0.5) * 0.8);
      M.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.12);
      M.Composite.add(engine.world, body);
      blocks.push({ el, body, w: bw, h: bh, group });
      bindDrag(el, body);
      while (blocks.length > MAX) { const old = blocks.shift(); M.Composite.remove(engine.world, old.body); old.el.remove(); }
      if (countEl) countEl.textContent = String(blocks.filter((b) => b.group).length);
    }

    function bindDrag(el, body) {
      el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        const r = world.getBoundingClientRect();
        const p = { x: e.clientX - r.left, y: e.clientY - r.top };
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
        const c = M.Constraint.create({ pointA: p, bodyB: body, pointB: { x: p.x - body.position.x, y: p.y - body.position.y }, stiffness: 0.22, damping: 0.08, length: 0 });
        M.Composite.add(engine.world, c);
        drag = { c, el, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: 0 };
        el.classList.add("is-drag");
        root.classList.add("is-dragging");
      });
      el.addEventListener("pointermove", (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        const r = world.getBoundingClientRect();
        drag.c.pointA = { x: e.clientX - r.left, y: e.clientY - r.top };
        drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0));
      });
      const up = (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        M.Composite.remove(engine.world, drag.c);
        if (drag.moved > 6) el.dataset.dragged = "1";
        el.classList.remove("is-drag");
        root.classList.remove("is-dragging");
        drag = null;
      };
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
    }

    function drop(group) {
      const g = GROUPS[group];
      g.blocks.forEach((label, i) => setTimeout(() => add(group, label, i), i * 110));
    }

    function shake() {
      for (const b of blocks) {
        M.Body.setVelocity(b.body, { x: (Math.random() - 0.5) * 22, y: -8 - Math.random() * 16 });
        M.Body.setAngularVelocity(b.body, (Math.random() - 0.5) * 0.5);
      }
      root.classList.remove("is-shake"); void root.offsetWidth; root.classList.add("is-shake");
    }

    function setZeroG(on) {
      zeroG = on;
      engine.gravity.y = on ? 0 : 1;
      for (const b of blocks) {
        b.body.frictionAir = on ? 0.02 : 0.012;
        if (on) M.Body.setVelocity(b.body, { x: (Math.random() - 0.5) * 6, y: -2 - Math.random() * 5 });
      }
      root.classList.toggle("is-zerog", on);
    }

    function clearAll() {
      for (const b of blocks) { if (!b.ball) { M.Composite.remove(engine.world, b.body); b.el.remove(); } }
      for (let i = blocks.length - 1; i >= 0; i--) if (!blocks[i].ball) blocks.splice(i, 1);
      if (countEl) countEl.textContent = "0";
    }

    function frame() {
      raf = 0;
      if (!visible) return;
      M.Engine.update(engine, 1000 / 60);
      const [w, h] = size();
      for (const b of blocks) {
        const { x, y } = b.body.position;
        // Anything that escapes comes back in from the top.
        if (y > h + 300 || x < -300 || x > w + 300) { M.Body.setPosition(b.body, { x: w / 2, y: -80 }); M.Body.setVelocity(b.body, { x: 0, y: 0 }); }
        b.el.style.transform = `translate3d(${x - b.w / 2}px, ${y - b.h / 2}px, 0) rotate(${b.body.angle}rad)`;
      }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (started) return;
      started = true;
      loadMatter().then((m) => {
        M = m;
        engine = M.Engine.create({ enableSleeping: false });
        engine.gravity.y = 1;
        buildWalls();
        // The little Marvin ball
        const bel = ball();
        const [w] = size();
        const bb = M.Bodies.circle(w * 0.5, -40, 34, { restitution: 0.75, friction: 0.1, density: 0.002 });
        M.Composite.add(engine.world, bb);
        blocks.push({ el: bel, body: bb, w: 68, h: 68, ball: true });
        bel.style.touchAction = "none";
        bindDrag(bel, bb);
        ORDER.forEach((g, i) => setTimeout(() => add(g, GROUPS[g].blocks[0], 0), 200 + i * 160));
        root.classList.add("is-live");
        if (visible && !raf) raf = requestAnimationFrame(frame);
        let rt;
        new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(buildWalls, 120); }).observe(world);
      }).catch(() => staticFallback());
    }

    function staticFallback() {
      root.classList.add("is-static");
      ORDER.forEach((g) => GROUPS[g].blocks.forEach((label, i) => {
        const el = makeEl(g, label, i);
        el.style.position = "static";
      }));
    }

    // Controls
    controls.innerHTML = ORDER.map((g) => `<button type="button" class="play__btn" data-drop="${g}"><span aria-hidden="true">+</span> ${GROUPS[g].label}</button>`).join("") +
      `<span class="play__sep" aria-hidden="true"></span>
       <button type="button" class="play__btn play__btn--alt" data-act="shake">Shake</button>
       <button type="button" class="play__btn play__btn--alt" data-act="zerog" aria-pressed="false">Zero gravity</button>
       <button type="button" class="play__btn play__btn--alt" data-act="clear">Clear</button>`;
    controls.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (!started || !M) { if (b.dataset.drop) show(b.dataset.drop, GROUPS[b.dataset.drop].blocks[0]); return; }
      if (b.dataset.drop) { drop(b.dataset.drop); show(b.dataset.drop, GROUPS[b.dataset.drop].blocks[0]); }
      if (b.dataset.act === "shake") shake();
      if (b.dataset.act === "clear") clearAll();
      if (b.dataset.act === "zerog") { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); setZeroG(on); }
      try { window.va && window.va("event", { name: "play-control", what: b.dataset.drop || b.dataset.act }); } catch (err) {}
    });

    if (reduce) { staticFallback(); return; }
    new IntersectionObserver((en) => {
      visible = en[0].isIntersecting;
      if (visible) { start(); if (M && !raf) raf = requestAnimationFrame(frame); }
    }, { rootMargin: "120px" }).observe(root);
  }

  window.MarvzPlayground = { mount };
})();
