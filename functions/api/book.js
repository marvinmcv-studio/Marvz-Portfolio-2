/* Cloudflare Pages Function · /api/book
   GET  → { taken: [ISO start times] } for the booking page (no personal data).
   POST → books a 20-minute call: { type, start, tz, name, email, whatsapp, business, topics[], notes, hp, lang }

   Settings (same project as /api/lead):
     Bindings  → D1 database DB, with migrations/0002_rate_limits.sql and migrations/0003_bookings.sql
     Variables → RESEND_API_KEY, LEAD_FROM, LEAD_NOTIFY (optional): email Marvin about each booking.
                 Only Marvin is emailed; the visitor's address is never sent mail from here.
                 LEAD_SALT (optional): mixed into the IP hash.

   Without DB it answers 503, and the page falls back to a pre-written WhatsApp confirmation. */
import { HOURS, CONTACT, MEETING_TYPES } from "../../marvin/kb.js";

const MAX_BODY = 8 * 1024;
const PER_HOUR = 4;
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const TOPICS = ["websites", "stores", "ai", "apps", "systems", "unsure"];

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});
const str = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, max) : "");
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Is this instant a bookable slot start? Same rules as the page (Bolivia time). */
export function validSlot(ms, now = Date.now()) {
  if (!Number.isFinite(ms)) return false;
  if (ms < now + HOURS.minNoticeHours * 3600e3 - 60e3) return false;
  if (ms > now + (HOURS.daysAhead + 1) * 86400e3) return false;
  const local = new Date(ms + CONTACT.utcOffset * 3600e3);
  if (!HOURS.days.includes(local.getUTCDay())) return false;
  if (local.getUTCSeconds() || local.getUTCMilliseconds()) return false;
  const min = local.getUTCHours() * 60 + local.getUTCMinutes();
  if (min < HOURS.start * 60 || min + 20 > HOURS.end * 60) return false;
  return (min - HOURS.start * 60) % HOURS.slotMinutes === 0;
}

export function cleanBooking(b) {
  if (!b || typeof b !== "object") return null;
  const start = Date.parse(typeof b.start === "string" ? b.start : "");
  const out = {
    meeting: MEETING_TYPES.some((m) => m.id === b.type) ? b.type : "",
    start: Number.isFinite(start) ? new Date(start).toISOString() : "",
    startMs: start,
    name: str(b.name, 80), email: str(b.email, 160).toLowerCase(), whatsapp: str(b.whatsapp, 40), business: str(b.business, 200),
    topics: (Array.isArray(b.topics) ? b.topics : []).filter((t) => TOPICS.includes(t)).slice(0, 6),
    notes: str(b.notes, 1000), tz: str(b.tz, 64), lang: /^[a-z]{2}$/.test(b.lang) ? b.lang : "",
  };
  if (!out.meeting || !out.start || !out.name || !EMAIL.test(out.email)) return null;
  return out;
}

async function sha256(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ taken: [] });
  try {
    const rows = await env.DB.prepare("SELECT start_utc FROM bookings WHERE status != 'cancelled' AND start_utc >= ?1 ORDER BY start_utc LIMIT 500")
      .bind(new Date().toISOString()).all();
    return json({ taken: (rows.results || []).map((r) => r.start_utc) });
  } catch (e) {
    return json({ taken: [] });
  }
}

export async function onRequestPost({ request, env, waitUntil }) {
  const len = Number(request.headers.get("content-length") || 0);
  if (len > MAX_BODY) return json({ error: "too_large" }, 413);
  let raw;
  try { raw = await request.text(); } catch (e) { return json({ error: "bad_json" }, 400); }
  if (raw.length > MAX_BODY) return json({ error: "too_large" }, 413);
  let body;
  try { body = JSON.parse(raw); } catch (e) { return json({ error: "bad_json" }, 400); }
  if (body && body.hp) return json({ ok: true }, 201); // honeypot: pretend it worked
  const b = cleanBooking(body);
  if (!b) return json({ error: "invalid" }, 400);
  if (!validSlot(b.startMs)) return json({ error: "bad_slot" }, 400);
  if (!env.DB) return json({ error: "unconfigured" }, 503);

  const ip = (request.headers.get("cf-connecting-ip") || "").slice(0, 64);
  const ipHash = await sha256(`${env.LEAD_SALT || "marvz"}|${ip}`);
  const window = new Date().toISOString().slice(0, 13);
  try {
    await env.DB.prepare(`INSERT INTO rate_buckets (kind, key, window_start, n) VALUES ('book', ?1, ?2, 1)
      ON CONFLICT (kind, key, window_start) DO UPDATE SET n = n + 1`).bind(ipHash, window).run();
    const row = await env.DB.prepare("SELECT n FROM rate_buckets WHERE kind = 'book' AND key = ?1 AND window_start = ?2").bind(ipHash, window).first();
    if (row && Number(row.n) > PER_HOUR) return json({ error: "rate_limited" }, 429);
  } catch (e) { /* rate table missing: carry on */ }

  try {
    await env.DB.prepare(`INSERT INTO bookings (start_utc, meeting, name, email, whatsapp, business, topics, notes, tz, lang, ip_hash, country)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`)
      .bind(b.start, b.meeting, b.name, b.email, b.whatsapp, b.business, b.topics.join(","), b.notes, b.tz, b.lang, ipHash,
        (request.cf && request.cf.country) || request.headers.get("cf-ipcountry") || "")
      .run();
  } catch (e) {
    if (/UNIQUE|constraint/i.test(String(e && e.message))) return json({ error: "taken" }, 409);
    return json({ error: "unavailable" }, 503);
  }

  if (env.RESEND_API_KEY && env.LEAD_FROM && env.LEAD_NOTIFY) {
    const type = MEETING_TYPES.find((m) => m.id === b.meeting).label;
    const when = new Date(b.start).toLocaleString("en-GB", { timeZone: CONTACT.timezone, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    const rows = [["When (Bolivia)", when], ["Meeting", type], ["Their time zone", b.tz], ["Name", b.name], ["Email", b.email], ["WhatsApp", b.whatsapp], ["Business", b.business], ["About", b.topics.join(", ")], ["Notes", b.notes]]
      .filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`).join("");
    const task = fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: env.LEAD_FROM, to: [env.LEAD_NOTIFY], reply_to: b.email,
        subject: `New call: ${b.name} · ${type} · ${when}`,
        html: `<p>New ${esc(type)} call booked. Send the invite to ${esc(b.email)}.</p><table>${rows}</table>`,
      }),
    }).catch(() => {});
    if (waitUntil) waitUntil(task); else await task;
  }
  return json({ ok: true, start: b.start }, 201);
}
