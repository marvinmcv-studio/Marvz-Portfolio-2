/* Marvz Studio · Jumping letters
   Hover (or drag a finger across) a title and each letter you touch hops and
   changes colour, then settles back. Used on the home page, /marvin/ and /projects/.

   Opt in with data-jump on any heading, or data-jump-auto="h1,h2" on <body> to
   apply it to every matching heading on the page. Skips anything inside
   [data-nojump], .rot (rotating words), .sr and [data-words] (scroll reveals).
   Screen readers get the original text: the split letters are aria-hidden. */
(function () {
  const COLORS = ["#ff3831", "#ff8a3d", "#3ddc84", "#7aa8ff", "#ffd23d", "#ff6ad5"];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SKIP = "[data-nojump], [data-split], .rot, .sr, .sr-jump, [data-words], script, style, svg, button, input";

  function split(el) {
    if (el.dataset.jumpDone) return;
    el.dataset.jumpDone = "1";
    const label = el.textContent.replace(/\s+/g, " ").trim();
    let any = false;
    const walk = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 1) { if (!child.matches(SKIP)) walk(child); continue; }
        if (child.nodeType !== 3 || !child.nodeValue.trim()) continue;
        const frag = document.createDocumentFragment();
        // Words stay unbreakable, so letters never wrap mid-word.
        child.nodeValue.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("span");
          w.className = "jw";
          for (const ch of part) {
            const l = document.createElement("span");
            l.className = "jl";
            l.textContent = ch;
            w.appendChild(l);
          }
          frag.appendChild(w);
        });
        child.replaceWith(frag);
        any = true;
      }
    };
    walk(el);
    if (!any) return;
    // One accessible copy of the text; the letters are decoration.
    el.querySelectorAll(".jw").forEach((w) => w.setAttribute("aria-hidden", "true"));
    // Headings that already carry a screen-reader sentence (.sr) keep only that one.
    if (!el.querySelector(":scope > .sr-jump, .sr")) {
      const sr = document.createElement("span");
      sr.className = "sr-jump";
      sr.textContent = label;
      el.appendChild(sr);
    }
  }

  function hop(l) {
    if (!l || l.classList.contains("is-hop")) return;
    l.style.setProperty("--jc", COLORS[(Math.random() * COLORS.length) | 0]);
    l.style.setProperty("--jr", (Math.random() * 16 - 8).toFixed(1) + "deg");
    l.classList.add("is-hop");
    setTimeout(() => l.classList.remove("is-hop"), reduce ? 900 : 760);
  }

  function bind(root) {
    root.addEventListener("pointerover", (e) => { const l = e.target.closest && e.target.closest(".jl"); if (l) hop(l); });
    // Fingers: hop whatever letter is under the finger as it slides.
    root.addEventListener("touchmove", (e) => {
      const t = e.touches[0];
      const el = t && document.elementFromPoint(t.clientX, t.clientY);
      const l = el && el.closest && el.closest(".jl");
      if (l) hop(l);
    }, { passive: true });
  }

  // A one-off wave through a title, e.g. when it scrolls into view.
  function wave(el) {
    if (reduce) return;
    el.querySelectorAll(".jl").forEach((l, i) => setTimeout(() => hop(l), i * 28));
  }

  function init(scope = document) {
    const auto = document.body.dataset.jumpAuto;
    const els = [...scope.querySelectorAll("[data-jump]" + (auto ? "," + auto : ""))].filter((el) => !el.closest("[data-nojump]"));
    els.forEach(split);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting && en.target.dataset.jumpWave !== "off") { wave(en.target); io.unobserve(en.target); }
      }), { threshold: 0.6 });
      els.forEach((el) => io.observe(el));
    }
  }

  window.MarvzJump = { init, wave, hop, split };
  bind(document);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init());
  else init();
})();
