/* Marvz Studio · 4-step WhatsApp funnel
   Drop <div data-wa-funnel data-source="home"></div> anywhere and this builds:
     1. What do you need?   2. Which services?   3. Timeline & budget   4. About you
   The last step opens WhatsApp with the whole brief already written out.
   Nothing is stored: the visitor sends the message themselves.
   Analytics: window.va("event", { name: "wa-funnel", ... }) when present. */
(function () {
  const WA = "59177165787";

  const STEPS = [
    {
      key: "goal", title: "What do you <em>need?</em>", hint: "Pick one. You can change it later.", type: "one",
      options: [
        { v: "A price for my project", t: "Get a quote", d: "A fixed price and a launch date in writing" },
        { v: "To start a project", t: "Start a project", d: "You know what you want. Let's build it" },
        { v: "A free 20-minute call", t: "Book a free call", d: "Google Meet, Zoom or a WhatsApp call" },
        { v: "To ask a question", t: "Just a question", d: "Prices, timelines, how it works" },
      ],
    },
    {
      key: "services", title: "What should we <em>build?</em>", hint: "Pick all that apply.", type: "many",
      options: [
        { v: "Website", t: "Website", d: "Fast, clear, built to get enquiries" },
        { v: "Online store", t: "Online store", d: "Keep 100% of every sale" },
        { v: "AI receptionist / chatbot", t: "AI receptionist", d: "Answers customers in seconds, 24/7" },
        { v: "Mobile app", t: "Mobile app", d: "On your customer's home screen" },
        { v: "CRM / ERP / back office", t: "CRM or ERP", d: "Run the business from your phone" },
        { v: "Branding & motion", t: "Branding & motion", d: "Logo, identity and animation" },
        { v: "Not sure yet", t: "Not sure yet", d: "Tell me the problem, I'll suggest the fix" },
      ],
    },
    {
      key: "plan", title: "When, and <em>roughly how much?</em>", hint: "Ballparks are fine. It helps me send the right plan.", type: "pair",
      groups: [
        { key: "when", label: "Launch", options: ["As soon as possible", "This month", "In 1–3 months", "Just exploring"] },
        { key: "budget", label: "Budget (US$)", options: ["Under 3,000", "3,000–6,000", "6,000–12,000", "12,000+", "Not sure"] },
      ],
    },
    { key: "you", title: "Who am I <em>talking to?</em>", hint: "Your WhatsApp opens with all of this written out. You just press send.", type: "form" },
  ];

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const track = (data) => { try { window.va && window.va("event", Object.assign({ name: "wa-funnel" }, data)); } catch (e) {} };

  function mount(root) {
    if (root.dataset.ready) return;
    root.dataset.ready = "1";
    const source = root.dataset.source || location.pathname;
    const pre = (root.dataset.preselect || "").split(",").filter(Boolean);
    const state = { step: 0, goal: "", services: pre, when: "", budget: "", name: "", biz: "", note: "" };
    const uid = "waf" + Math.random().toString(36).slice(2, 7);

    root.classList.add("waf");
    root.innerHTML = `
      <div class="waf__head">
        <ol class="waf__dots" aria-hidden="true">${STEPS.map((s, i) => `<li data-i="${i}"><span>${String(i + 1).padStart(2, "0")}</span></li>`).join("")}</ol>
        <p class="waf__count mono" aria-live="polite"></p>
      </div>
      <div class="waf__bar" aria-hidden="true"><i></i></div>
      <form class="waf__form" novalidate>
        <div class="waf__stage"></div>
        <div class="waf__nav">
          <button type="button" class="waf__back" hidden>← Back</button>
          <p class="waf__err" role="alert"></p>
          <button type="submit" class="waf__next">Next <span aria-hidden="true">→</span></button>
        </div>
      </form>`;
    const stage = root.querySelector(".waf__stage");
    const back = root.querySelector(".waf__back");
    const next = root.querySelector(".waf__next");
    const err = root.querySelector(".waf__err");
    const count = root.querySelector(".waf__count");
    const bar = root.querySelector(".waf__bar i");
    const form = root.querySelector(".waf__form");

    const chip = (name, value, title, desc, type, on) => `
      <label class="waf__opt${desc ? "" : " waf__opt--sm"}">
        <input type="${type}" name="${name}" value="${esc(value)}"${on ? " checked" : ""}>
        <span class="waf__box"><b>${esc(title)}</b>${desc ? `<small>${esc(desc)}</small>` : ""}<i class="waf__tick" aria-hidden="true"></i></span>
      </label>`;

    function render(dir = 1) {
      const s = STEPS[state.step];
      let body = "";
      if (s.type === "one" || s.type === "many") {
        const type = s.type === "one" ? "radio" : "checkbox";
        body = `<fieldset class="waf__grid${s.type === "many" ? " waf__grid--many" : ""}"><legend class="sr">${esc(s.title.replace(/<[^>]+>/g, ""))}</legend>${s.options.map((o) => chip(uid + s.key, o.v, o.t, o.d, type, s.type === "one" ? state.goal === o.v : state.services.includes(o.v))).join("")}</fieldset>`;
      } else if (s.type === "pair") {
        body = s.groups.map((g) => `<fieldset class="waf__row"><legend class="mono">${g.label}</legend><div class="waf__chips">${g.options.map((o) => chip(uid + g.key, o, o, "", "radio", state[g.key] === o)).join("")}</div></fieldset>`).join("");
      } else {
        body = `<div class="waf__fields">
          <label><span class="mono">Your name</span><input name="name" autocomplete="name" maxlength="80" required value="${esc(state.name)}" placeholder="Ana Pérez"></label>
          <label><span class="mono">Business or website <em>(optional)</em></span><input name="biz" autocomplete="organization" maxlength="120" value="${esc(state.biz)}" placeholder="Café Luna · cafeluna.com"></label>
          <label class="waf__wide"><span class="mono">Anything else? <em>(optional)</em></span><textarea name="note" rows="3" maxlength="600" placeholder="What's not working today, or what you'd like customers to be able to do.">${esc(state.note)}</textarea></label>
        </div>
        <div class="waf__preview"><p class="mono">Your message</p><pre></pre></div>`;
      }
      stage.innerHTML = `<div class="waf__panel" style="--dir:${dir}">
        <h3 class="waf__title" data-jump>${s.title}</h3>
        <p class="waf__hint">${s.hint}</p>
        ${body}
      </div>`;
      back.hidden = state.step === 0;
      next.innerHTML = state.step === STEPS.length - 1 ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 .9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg> Send on WhatsApp` : `Next <span aria-hidden="true">→</span>`;
      count.textContent = `Step ${state.step + 1} of ${STEPS.length}`;
      bar.style.transform = `scaleX(${(state.step + 1) / STEPS.length})`;
      root.querySelectorAll(".waf__dots li").forEach((li, i) => { li.classList.toggle("is-on", i === state.step); li.classList.toggle("is-done", i < state.step); });
      err.textContent = "";
      window.MarvzJump && window.MarvzJump.init(stage);
      if (s.type === "form") preview();
    }

    function read() {
      const s = STEPS[state.step];
      const fd = new FormData(form);
      if (s.type === "one") state.goal = fd.get(uid + "goal") || "";
      if (s.type === "many") state.services = fd.getAll(uid + "services");
      if (s.type === "pair") { state.when = fd.get(uid + "when") || ""; state.budget = fd.get(uid + "budget") || ""; }
      if (s.type === "form") { state.name = (fd.get("name") || "").trim(); state.biz = (fd.get("biz") || "").trim(); state.note = (fd.get("note") || "").trim(); }
    }

    function message() {
      const lines = [`Hi Marvin, I'm ${state.name || "…"}${state.biz ? ` from ${state.biz}` : ""}.`, `I'd like ${state.goal ? state.goal.charAt(0).toLowerCase() + state.goal.slice(1) : "to talk"}.`];
      if (state.services.length) lines.push(`For: ${state.services.join(", ")}.`);
      if (state.when) lines.push(`Launch: ${state.when}.`);
      if (state.budget) lines.push(`Budget: ${state.budget === "Not sure" ? "not sure yet" : "US$" + state.budget}.`);
      if (state.note) lines.push("", state.note);
      return lines.join("\n");
    }
    function preview() { const pre = stage.querySelector(".waf__preview pre"); if (pre) pre.textContent = message(); }

    function valid() {
      const s = STEPS[state.step];
      if (s.type === "one" && !state.goal) return "Pick one to continue.";
      if (s.type === "many" && !state.services.length) return "Pick at least one, or “Not sure yet”.";
      if (s.type === "pair" && !state.when) return "When would you like to launch?";
      if (s.type === "form" && state.name.length < 2) return "What should I call you?";
      return "";
    }

    stage.addEventListener("change", (e) => {
      read();
      const s = STEPS[state.step];
      // Single choice on step 1 moves on by itself: one tap, next question.
      if (s.type === "one" && e.target.type === "radio") setTimeout(() => go(1), 260);
    });
    stage.addEventListener("input", () => { read(); preview(); });
    back.addEventListener("click", () => { read(); state.step = Math.max(0, state.step - 1); render(-1); });
    form.addEventListener("submit", (e) => { e.preventDefault(); go(1); });

    function go(d) {
      read();
      const msg = valid();
      if (msg) { err.textContent = msg; root.classList.remove("waf--shake"); void root.offsetWidth; root.classList.add("waf--shake"); return; }
      track({ step: state.step + 1, source });
      if (state.step === STEPS.length - 1) {
        const url = `https://wa.me/${WA}?text=${encodeURIComponent(message())}`;
        root.dataset.lastUrl = url;
        track({ step: "send", source, goal: state.goal, services: state.services.join("|") });
        window.open(url, "_blank", "noopener");
        stage.innerHTML = `<div class="waf__panel waf__done"><h3 class="waf__title" data-jump>Opening <em>WhatsApp…</em></h3>
          <p class="waf__hint">Press send and I'll reply, usually within the hour on weekdays. If WhatsApp didn't open, <a href="${url}" target="_blank" rel="noopener">tap here</a>.</p>
          <button type="button" class="waf__again mono">Start over</button></div>`;
        stage.querySelector(".waf__again").addEventListener("click", () => { state.step = 0; next.hidden = false; render(-1); });
        window.MarvzJump && window.MarvzJump.init(stage);
        next.hidden = true; back.hidden = true;
        return;
      }
      state.step += d;
      render(d);
      const first = stage.querySelector("input, textarea");
      if (first && state.step > 0) first.focus({ preventScroll: true });
    }

    render();
  }

  function init() { document.querySelectorAll("[data-wa-funnel]").forEach(mount); }
  window.MarvzFunnel = { init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
