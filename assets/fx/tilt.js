/* Marvz Studio · Tilt cards
   Anything with class "tilt" leans toward the cursor in 3D, with a soft glare
   (CSS reads --gx/--gy). Mouse and pen only; off with reduced motion. */
(function () {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let cur = null;
  const reset = (el) => { el.classList.remove("is-tilting"); el.style.transform = ""; };
  document.addEventListener("pointermove", (e) => {
    const t = e.target.closest && e.target.closest(".tilt");
    if (cur && cur !== t) reset(cur);
    cur = t;
    if (!t) return;
    const r = t.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    t.classList.add("is-tilting");
    t.style.transform = `perspective(1000px) rotateY(${(x * 9).toFixed(2)}deg) rotateX(${(-y * 9).toFixed(2)}deg)`;
    t.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    t.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  }, { passive: true });
  document.addEventListener("pointerleave", () => { if (cur) reset(cur); cur = null; });
})();
