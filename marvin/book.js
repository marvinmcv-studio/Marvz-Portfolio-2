/* Marvin · book a call
   Slots come from HOURS in kb.js (Bolivia time, UTC−4) and are shown in the visitor's own time zone.
   POST /api/book stores the booking and tells Marvin. If the server can't take it, the visitor
   confirms on WhatsApp instead, with every detail already written out. */
import { HOURS, CONTACT, MEETING_TYPES, CATEGORIES, PROJECTS, wa } from "./kb.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const form = $("#bookForm");
if (form) init();

function slotsFrom(now = Date.now()) {
  const out = [];
  const off = CONTACT.utcOffset; // −4
  const bolNow = new Date(now + off * 3600e3); // Bolivia wall clock, read with getUTC*
  for (let d = 0; d <= HOURS.daysAhead; d++) {
    const day = new Date(Date.UTC(bolNow.getUTCFullYear(), bolNow.getUTCMonth(), bolNow.getUTCDate() + d));
    if (!HOURS.days.includes(day.getUTCDay())) continue;
    for (let m = HOURS.start * 60; m + 20 <= HOURS.end * 60; m += HOURS.slotMinutes) {
      const t = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 0, m) - off * 3600e3;
      if (t >= now + HOURS.minNoticeHours * 3600e3) out.push(t);
    }
  }
  return out;
}

function init() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "your time";
  $("#bkTz").textContent = `· your time (${tz.replace(/_/g, " ")})`;
  const daysEl = $("#bkDays"), timesEl = $("#bkTimes"), sum = $("#bkSum"), err = $("#bkErr"), go = $("#bkGo");
  const params = new URLSearchParams(location.search);
  const topic = params.get("topic");
  if (topic) { const cb = form.querySelector(`input[name="topics"][value="${CSS.escape(topic)}"]`); if (cb) cb.checked = true; }
  const ref = params.get("ref"), plan = params.get("plan");
  if (ref || plan) form.notes.value = [plan && `Interested in the ${plan} package.`, ref && PROJECTS[ref] && `I liked the ${PROJECTS[ref].name} project.`].filter(Boolean).join(" ");

  let taken = new Set();
  let chosen = null;
  const dayKey = (t) => new Date(t).toLocaleDateString("en-CA"); // visitor-local YYYY-MM-DD
  const fmtDay = (t) => ({ wd: new Date(t).toLocaleDateString(undefined, { weekday: "short" }), d: new Date(t).getDate(), mo: new Date(t).toLocaleDateString(undefined, { month: "short" }) });
  const fmtTime = (t) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const fmtLong = (t) => new Date(t).toLocaleString(undefined, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

  function renderDays() {
    const all = slotsFrom();
    const byDay = new Map();
    for (const t of all) { const k = dayKey(t); if (!byDay.has(k)) byDay.set(k, []); byDay.get(k).push(t); }
    daysEl.innerHTML = "";
    let first = null;
    for (const [k, list] of byDay) {
      const free = list.filter((t) => !taken.has(t)).length;
      const f = fmtDay(list[0]);
      const lab = document.createElement("label");
      lab.className = "day";
      lab.innerHTML = `<input type="radio" name="day" value="${k}"${free ? "" : " disabled"}><span><small>${f.wd}</small><b>${f.d}</b><small>${f.mo}</small></span>`;
      lab.querySelector("input").addEventListener("change", () => renderTimes(list));
      daysEl.appendChild(lab);
      if (!first && free) first = { lab, list };
    }
    if (first) { first.lab.querySelector("input").checked = true; renderTimes(first.list); }
  }
  function renderTimes(list) {
    timesEl.innerHTML = "";
    chosen = null;
    list.forEach((t) => {
      const lab = document.createElement("label");
      lab.className = "slot";
      const off = taken.has(t);
      lab.innerHTML = `<input type="radio" name="slot" value="${t}"${off ? " disabled" : ""}><span>${fmtTime(t)}</span>`;
      lab.querySelector("input").addEventListener("change", () => { chosen = t; summary(); });
      timesEl.appendChild(lab);
    });
    summary();
  }
  function summary() {
    const type = MEETING_TYPES.find((m) => m.id === form.type.value);
    sum.innerHTML = chosen ? `<b>${type.label}</b> · <b>${fmtLong(chosen)}</b> · 20 minutes` : "Pick a time to continue.";
  }
  form.addEventListener("change", (e) => { if (e.target.name === "type") summary(); });

  async function loadTaken() {
    try {
      const r = await fetch("/api/book", { headers: { accept: "application/json" } });
      if (r.ok) { const j = await r.json(); taken = new Set((j.taken || []).map((s) => Date.parse(s))); }
    } catch (e) { /* no server: every slot shows as free */ }
  }
  loadTaken().then(renderDays);
  renderDays();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    err.textContent = "";
    $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid"));
    if (!chosen) { err.textContent = "Pick a time first."; timesEl.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
    const name = form.name.value.trim(), email = form.email.value.trim();
    if (!name) { form.name.setAttribute("aria-invalid", "true"); form.name.focus(); err.textContent = "What's your name?"; return; }
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(email)) { form.email.setAttribute("aria-invalid", "true"); form.email.focus(); err.textContent = "That email doesn't look right. The invite goes there."; return; }
    const data = {
      type: form.type.value, start: new Date(chosen).toISOString(), tz,
      name, email, whatsapp: form.whatsapp.value.trim(), business: form.business.value.trim(),
      topics: $$('input[name="topics"]:checked', form).map((c) => c.value), notes: form.notes.value.trim(), hp: form.hp.value,
      lang: (navigator.language || "en").slice(0, 2),
    };
    go.disabled = true;
    go.firstChild.textContent = "Booking… ";
    let status = 0;
    try {
      const r = await fetch("/api/book", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      status = r.status;
    } catch (e2) { status = 0; }
    go.disabled = false;
    go.firstChild.textContent = "Book my free call ";
    if (status === 409) {
      err.textContent = "Someone just took that time. Pick another one.";
      await loadTaken(); renderDays();
      return;
    }
    if (status === 400) { err.textContent = "Something in the form isn't right. Check your details and try again."; return; }
    done(data, status === 201 || status === 200);
  });

  function done(d, saved) {
    const type = MEETING_TYPES.find((m) => m.id === d.type);
    const start = new Date(d.start), end = new Date(start.getTime() + 20 * 60e3);
    const z = (dt) => dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const topics = d.topics.map((t) => (CATEGORIES.find((c) => c.id === t) || { tab: "Not sure yet" }).tab).join(", ");
    const title = "Free call with Marvin (Marvz Studio)";
    const details = `${type.label} call about ${topics || "your project"}. The ${type.id === "whatsapp" ? "call comes to your WhatsApp" : "link arrives by email"} before the call. Questions: https://wa.me/${CONTACT.whatsapp}`;
    $("#bkGcal").href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${z(start)}/${z(end)}&details=${encodeURIComponent(details)}`;
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Marvz Studio//Booking//EN", "BEGIN:VEVENT", `UID:${z(start)}-${Math.random().toString(36).slice(2)}@marvzstudio.com`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(start)}`, `DTEND:${z(end)}`, `SUMMARY:${title}`, `DESCRIPTION:${details.replace(/[,;]/g, "\\$&")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    $("#bkIcs").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const msg = `Hi Marvin, I just booked a ${type.label} call for ${start.toLocaleString("en-GB", { timeZone: CONTACT.timezone, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} (Bolivia time).\nName: ${d.name}\nEmail: ${d.email}${d.whatsapp ? `\nWhatsApp: ${d.whatsapp}` : ""}${d.business ? `\nBusiness: ${d.business}` : ""}\nAbout: ${topics || "not sure yet"}${d.notes ? `\nNotes: ${d.notes}` : ""}`;
    $("#bkWa").href = wa(msg);
    $("#bkDoneWhen").innerHTML = `<b>${type.label}</b> · ${fmtLong(start.getTime())} (${tz.replace(/_/g, " ")}).`;
    $("#bkDoneNext").textContent = saved
      ? `Marvin has it. The ${type.id === "whatsapp" ? "call will come to your WhatsApp" : type.label + " link will reach " + d.email} before the call. Add it to your calendar so you don't miss it.`
      : "One last step: tap “Confirm on WhatsApp” so Marvin can lock in your time. Everything's already written out.";
    if (!saved) { const w = $("#bkWa"); w.classList.remove("btn--line"); w.classList.add("btn--red"); $("#bkGcal").classList.replace("btn--red", "btn--line"); w.parentElement.prepend(w); }
    form.hidden = true;
    const box = $("#bkDone");
    box.hidden = false;
    box.focus();
    box.scrollIntoView({ block: "start", behavior: "smooth" });
  }
}
