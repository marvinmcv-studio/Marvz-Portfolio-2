/* Marvz Studio · portfolio admin
   Reads content.js from GitHub, lets you edit it, and publishes every change as one commit
   (content.js + index.html SEO blocks + any new thumbnails). Vercel deploys each commit. */

const REPO = { owner: "marvinmcv-svg", name: "marvz-portfolio-2" };
const API = "https://api.github.com";
const GROUPS = ["Apps & SaaS", "Education", "Food & Hospitality", "Brands & Business", "Portfolios"];
// Same rule as app.js: the category comes from words in the English sector.
function groupOf(p) {
  const s = String(p.sector || "").toLowerCase();
  if (s.includes("education")) return "Education";
  if (s.includes("saas") || /\bai\b/.test(s) || s.includes("marketplace") || s.includes("wellness")) return "Apps & SaaS";
  if (s.includes("hospitality") || s.includes("food")) return "Food & Hospitality";
  if (s.includes("personal")) return "Portfolios";
  return "Brands & Business";
}
const SIZES = { lg: [1440, 900], sm: [800, 500], xs: [480, 300] };
const FILE = (slug, size) => `assets/work/${slug}${size === "lg" ? "" : "-" + size}.webp`;
const TOKEN_KEY = "marvz-admin-token";
const DRAFT_KEY = "marvz-admin-draft";
const PREVIEW_KEY = "marvz-admin-preview";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const store = {
  get(k) { try { return localStorage.getItem(k) ?? sessionStorage.getItem(k); } catch (e) { return null; } },
  set(k, v, persist = true) { try { (persist ? localStorage : sessionStorage).setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} },
};

const S = {
  token: null,
  branch: "main",
  headSha: null,     // commit the draft is based on
  contentSha: null,  // blob sha of content.js at headSha
  base: null,        // published content (clean)
  draft: null,       // working copy; projects carry _id and _orig (their slug when loaded)
  images: {},        // _id -> { lg, sm, xs: Blob, url: objectURL }
  sel: null,         // _id of the selected project
  filter: "",
};
let uid = 0;
const newId = () => `p${++uid}`;

/* ---------- GitHub ---------- */
async function gh(path, { method = "GET", body, raw = false } = {}) {
  const r = await fetch(API + path, {
    method,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${S.token}`,
      Accept: raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    let msg = `${r.status}`;
    try { msg += ` ${(await r.json()).message}`; } catch (e) {}
    const err = new Error(msg); err.status = r.status; throw err;
  }
  return raw ? r.text() : r.json();
}
const repoPath = (p) => `/repos/${REPO.owner}/${REPO.name}${p}`;

function parseContent(text) {
  const at = text.indexOf("=", text.indexOf("window.MARVZ_CONTENT"));
  return JSON.parse(text.slice(at + 1).trim().replace(/;\s*$/, ""));
}
function serializeContent(c) {
  return `/* Marvz Studio · portfolio content
   Edited from /admin (or by hand). Keep this file valid JSON after the "=" sign:
   the admin page reads it back as JSON. */
window.MARVZ_CONTENT = ${JSON.stringify(c, null, 2)};
`;
}

/* ---------- Content helpers ---------- */
function cleanProject(p) {
  const out = {};
  for (const [k, v] of Object.entries(p)) if (!k.startsWith("_") && k !== "preview" && k !== "i") out[k] = v;
  if (out.es) {
    const es = {};
    for (const [k, v] of Object.entries(out.es)) if (Array.isArray(v) ? v.length : String(v ?? "").trim()) es[k] = v;
    out.es = es;
    if (!Object.keys(es).length) delete out.es;
  }
  return out;
}
const clean = (c) => ({ ...c, projects: c.projects.map(cleanProject) });
const withIds = (c) => ({ ...structuredClone(c), projects: c.projects.map((p) => ({ ...structuredClone(p), _id: newId(), _orig: p.slug })) });
const current = () => S.draft.projects.find((p) => p._id === S.sel);

function diff() {
  const a = S.base, b = clean(S.draft), out = [];
  const before = new Map(a.projects.map((p) => [p.slug, p]));
  const after = S.draft.projects;
  for (const p of after) {
    if (!p._orig) out.push(`Added <b>${esc(p.name || p.slug)}</b>`);
    else if (!before.has(p._orig)) out.push(`Added <b>${esc(p.name)}</b>`);
    else if (JSON.stringify(cleanProject(p)) !== JSON.stringify(before.get(p._orig))) out.push(`Edited <b>${esc(p.name)}</b>${p.slug !== p._orig ? ` (slug ${esc(p._orig)} → ${esc(p.slug)})` : ""}`);
  }
  const kept = new Set(after.map((p) => p._orig).filter(Boolean));
  for (const p of a.projects) if (!kept.has(p.slug)) out.push(`Removed <b>${esc(p.name)}</b>`);
  for (const id of Object.keys(S.images)) { const p = after.find((x) => x._id === id); if (p) out.push(`New thumbnail for <b>${esc(p.name || p.slug)}</b>`); }
  const order = (list) => list.map((p) => p._orig ?? p.slug).join("|");
  if (order(a.projects) !== order(after.filter((p) => p._orig)) && a.projects.length === after.filter((p) => p._orig).length) out.push("Changed the project order");
  if (JSON.stringify(a.config) !== JSON.stringify(b.config)) out.push("Updated contact details");
  if (JSON.stringify(a.ticker) !== JSON.stringify(b.ticker)) out.push("Updated the ticker");
  if (JSON.stringify(a.caseStudies) !== JSON.stringify(b.caseStudies)) out.push("Updated the case-study list");
  return out;
}

/* ---------- Draft persistence (this browser only) ---------- */
function saveDraft() {
  const changes = diff();
  store.set(DRAFT_KEY, JSON.stringify({ head: S.contentSha, draft: S.draft }));
  const st = $("#status");
  const pendingImages = Object.keys(S.images).length;
  st.textContent = changes.length ? `${changes.length} unpublished change${changes.length > 1 ? "s" : ""}` : "Everything is live";
  st.classList.toggle("dirty", changes.length > 0);
  $("#publishBtn").disabled = !changes.length;
  $("#discardBtn").hidden = !changes.length;
  $("#countProjects").textContent = S.draft.projects.length;
  if (pendingImages) window.onbeforeunload = () => true; else window.onbeforeunload = changes.length ? () => true : null;
}

/* ---------- Sign in & load ---------- */
async function signIn(token, persist) {
  S.token = token;
  const repo = await gh(repoPath(""));
  S.branch = repo.default_branch;
  store.del(TOKEN_KEY);
  store.set(TOKEN_KEY, token, persist);
  await load();
  $("#login").hidden = true;
  $("#app").hidden = false;
}

async function load({ keepDraft = true } = {}) {
  const ref = await gh(repoPath(`/git/ref/heads/${encodeURIComponent(S.branch)}`));
  S.headSha = ref.object.sha;
  const meta = await gh(repoPath(`/contents/content.js?ref=${S.headSha}`));
  S.contentSha = meta.sha;
  const text = await gh(repoPath(`/contents/content.js?ref=${S.headSha}`), { raw: true });
  S.base = parseContent(text);
  S.draft = withIds(S.base);
  S.images = {};
  if (keepDraft) {
    try {
      const saved = JSON.parse(store.get(DRAFT_KEY) || "null");
      if (saved && saved.head === S.contentSha && saved.draft) {
        S.draft = saved.draft;
        uid = Math.max(uid, ...S.draft.projects.map((p) => +String(p._id).slice(1) || 0));
        toast("Restored your unpublished changes");
      } else if (saved) store.del(DRAFT_KEY);
    } catch (e) {}
  }
  if (!S.draft.projects.some((p) => p._id === S.sel)) S.sel = null;
  renderAll();
}

/* ---------- Rendering ---------- */
function thumb(p, size = "xs") {
  if (S.images[p._id]) return S.images[p._id].url;
  const slug = p._orig || p.slug;
  return `/${FILE(slug, size)}${p.v ? "?v=" + p.v : ""}`;
}

function renderList() {
  const q = S.filter.trim().toLowerCase();
  const groups = {};
  S.draft.projects.forEach((p) => {
    if (q && !`${p.name} ${p.slug} ${p.sector} ${groupOf(p)}`.toLowerCase().includes(q)) return;
    (groups[groupOf(p)] ||= []).push(p);
  });
  const cases = new Set(S.draft.caseStudies || []);
  $("#projectList").innerHTML = GROUPS.filter((g) => groups[g]).map((g) => `
    <li class="list__group" aria-hidden="true">${esc(g)} · ${groups[g].length}</li>
    ${groups[g].map((p) => `
      <li data-id="${p._id}" ${p._id === S.sel ? 'aria-current="true"' : ""} tabindex="0">
        <img src="${esc(thumb(p))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
        <div class="meta"><strong>${esc(p.name || "Untitled")}</strong><span>${esc(p.type || "")}${p.sector ? " · " + esc(p.sector) : ""}</span></div>
        ${cases.has(p.slug) ? '<span class="badge">CASE</span>' : ""}
        ${!p._orig ? '<span class="badge">NEW</span>' : ""}
      </li>`).join("")}`).join("") || `<li class="list__group">No matches</li>`;
}

function renderForm() {
  const p = current();
  const panel = $(".panel--projects");
  panel.classList.toggle("editing", !!p);
  $("#emptyState").hidden = !!p;
  $("#projectForm").hidden = !p;
  if (!p) return;
  const f = $("#projectForm");
  $("#formTitle").textContent = p.name || "New project";
  for (const el of f.elements) {
    if (!el.name) continue;
    const [a, b] = el.name.split(".");
    const v = b ? (p[a] || {})[b] : p[a];
    el.value = Array.isArray(v) ? v.join(", ") : v ?? "";
  }
  const isCase = (S.draft.caseStudies || []).includes(p.slug);
  $("#groupFlag").value = groupOf(p);
  $("#caseFlag").value = isCase ? `Yes · /work/${p.slug}/` : "No";
  const img = $("#shotImg");
  img.src = thumb(p, "sm");
  img.onerror = () => { img.removeAttribute("src"); };
  $("#shotState").textContent = S.images[p._id] ? "New image, not published yet" : !p._orig ? "Needs a thumbnail before publishing" : "";
  $("#formError").textContent = "";
}

function renderSettings() {
  const f = $("#settingsForm"), c = S.draft.config || {};
  for (const el of f.elements) if (el.name) el.value = c[el.name] ?? "";
}

function renderTicker() {
  $("#tickerCount").textContent = S.draft.projects.length;
  $("#tickerList").innerHTML = (S.draft.ticker || []).map((t, i) => `
    <li data-i="${i}">
      <input data-k="en" value="${esc(t.en)}" placeholder="English" aria-label="English">
      <input data-k="es" value="${esc(t.es)}" placeholder="Español" aria-label="Español">
      <span class="tools">
        <button type="button" data-act="up" aria-label="Move up">↑</button>
        <button type="button" data-act="down" aria-label="Move down">↓</button>
        <button type="button" data-act="del" aria-label="Remove">✕</button>
      </span>
    </li>`).join("");
}

function renderJSON() { $("#jsonText").value = JSON.stringify(clean(S.draft), null, 2); $("#jsonError").textContent = ""; }

function renderAll() { renderList(); renderForm(); renderSettings(); renderTicker(); renderJSON(); saveDraft(); }

function setTab(tab) {
  $$(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
  $$("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== tab));
  if (tab === "json") renderJSON();
  if (tab === "ticker") renderTicker();
}

/* ---------- Images ---------- */
async function makeImages(file, center) {
  const bmp = await createImageBitmap(file);
  const r = 16 / 10;
  let sx = 0, sy = 0, sw = bmp.width, sh = bmp.height;
  if (sw / sh > r) { const w = sh * r; sx = (sw - w) / 2; sw = w; }
  else { const h = sw / r; sy = center ? (sh - h) / 2 : 0; sh = h; }
  const out = {};
  for (const [k, [w, h]] of Object.entries(SIZES)) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, w, h);
    let blob = await new Promise((res) => c.toBlob(res, "image/webp", 0.8));
    // Browsers that can't write WebP (older Safari) fall back to JPEG; image decoders read either.
    if (!blob || blob.type !== "image/webp") blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
    out[k] = blob;
  }
  out.url = URL.createObjectURL(out.sm);
  out.previewUrls = { lg: URL.createObjectURL(out.lg), sm: out.url, xs: URL.createObjectURL(out.xs) };
  return out;
}

async function takeImage(file) {
  const p = current();
  if (!p || !file || !file.type.startsWith("image/")) return;
  $("#shotState").textContent = "Processing…";
  try {
    const prev = S.images[p._id];
    S.images[p._id] = await makeImages(file, $("#shotCenter").checked);
    if (prev) Object.values(prev.previewUrls).forEach((u) => URL.revokeObjectURL(u));
    renderForm(); renderList(); saveDraft();
  } catch (e) {
    $("#shotState").textContent = "Couldn't read that image. Try a PNG or JPG.";
  }
}

const blobB64 = (blob) => new Promise((res, rej) => {
  const fr = new FileReader();
  fr.onload = () => res(String(fr.result).split(",")[1]);
  fr.onerror = rej;
  fr.readAsDataURL(blob);
});

/* ---------- Validation & publish ---------- */
function validate(paths) {
  const seen = new Set();
  for (const p of S.draft.projects) {
    const label = p.name || p.slug || "a new project";
    if (!p.name?.trim()) return `Give ${label} a name.`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug || "")) return `${label}: the slug can only use lowercase letters, numbers and dashes.`;
    if (seen.has(p.slug)) return `Two projects use the slug “${p.slug}”.`;
    seen.add(p.slug);
    if (!/^https?:\/\//.test(p.url || "")) return `${label}: add the live URL (starting with https://).`;
    const hasImage = S.images[p._id] || (p._orig && paths.has(FILE(p._orig, "lg"))) || paths.has(FILE(p.slug, "lg"));
    if (!hasImage) return `${label} needs a thumbnail.`;
  }
  const w = S.draft.config?.whatsapp;
  if (w && !/^\d{8,15}$/.test(w)) return "The WhatsApp number should be digits only, with the country code.";
  return null;
}

async function publish(message) {
  const ref = await gh(repoPath(`/git/ref/heads/${encodeURIComponent(S.branch)}`));
  const head = ref.object.sha;
  if (head !== S.headSha) {
    const meta = await gh(repoPath(`/contents/content.js?ref=${head}`));
    if (meta.sha !== S.contentSha) throw new Error("The portfolio was changed somewhere else since you opened this page. Copy anything you need from the JSON tab, then reload.");
  }
  const commit = await gh(repoPath(`/git/commits/${head}`));
  const tree = await gh(repoPath(`/git/trees/${commit.tree.sha}?recursive=1`));
  const paths = new Map(tree.tree.filter((t) => t.type === "blob").map((t) => [t.path, t.sha]));

  const problem = validate(paths);
  if (problem) throw new Error(problem);

  const content = clean(S.draft);
  // A new image version, so browsers holding the old (week-cached) file fetch the new one.
  const v = Date.now().toString(36);
  S.draft.projects.forEach((p, i) => { if (S.images[p._id]) content.projects[i].v = v; });
  const entries = [];
  const keep = new Set(); // image paths still used after this change
  S.draft.projects.forEach((p) => Object.keys(SIZES).forEach((k) => keep.add(FILE(p.slug, k))));

  // New thumbnails.
  for (const p of S.draft.projects) {
    const im = S.images[p._id];
    if (!im) continue;
    for (const k of Object.keys(SIZES)) {
      const blob = await gh(repoPath("/git/blobs"), { method: "POST", body: { content: await blobB64(im[k]), encoding: "base64" } });
      entries.push({ path: FILE(p.slug, k), mode: "100644", type: "blob", sha: blob.sha });
    }
  }
  // Renamed slugs keep their old images.
  for (const p of S.draft.projects) {
    if (S.images[p._id] || !p._orig || p._orig === p.slug) continue;
    for (const k of Object.keys(SIZES)) {
      const sha = paths.get(FILE(p._orig, k));
      if (sha) entries.push({ path: FILE(p.slug, k), mode: "100644", type: "blob", sha });
    }
  }
  // Images nobody uses any more (removed projects, old slugs).
  for (const p of S.base.projects) {
    for (const k of Object.keys(SIZES)) {
      const path = FILE(p.slug, k);
      if (!keep.has(path) && paths.has(path)) entries.push({ path, mode: "100644", type: "blob", sha: null });
    }
  }
  // content.js and the SEO blocks in index.html.
  entries.push({ path: "content.js", mode: "100644", type: "blob", content: serializeContent(content) });
  const html = await gh(repoPath(`/contents/projects/index.html?ref=${head}`), { raw: true });
  entries.push({ path: "projects/index.html", mode: "100644", type: "blob", content: MarvzSEO.apply(html, content.projects) });

  const newTree = await gh(repoPath("/git/trees"), { method: "POST", body: { base_tree: commit.tree.sha, tree: entries } });
  const newCommit = await gh(repoPath("/git/commits"), { method: "POST", body: { message: message || "Update portfolio from admin", tree: newTree.sha, parents: [head] } });
  await gh(repoPath(`/git/refs/heads/${encodeURIComponent(S.branch)}`), { method: "PATCH", body: { sha: newCommit.sha } });
  return { commit: newCommit, content };
}

async function waitForLive(expected) {
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 6000));
    try {
      const t = await (await fetch(`/content.js?t=${Date.now()}`, { cache: "no-store" })).text();
      if (JSON.stringify(parseContent(t)) === expected) return true;
    } catch (e) {}
  }
  return false;
}

/* ---------- UI ---------- */
let toastTimer;
function toast(html, ms = 3500) {
  const t = $("#toast");
  t.innerHTML = html;
  t.classList.add("on");
  clearTimeout(toastTimer);
  if (ms) toastTimer = setTimeout(() => t.classList.remove("on"), ms);
}

function select(id) { S.sel = id; renderList(); renderForm(); $("#editor").scrollTop = 0; }

function moveProject(dir) {
  const list = S.draft.projects, p = current();
  const i = list.indexOf(p);
  let j = i + dir;
  while (j >= 0 && j < list.length && groupOf(list[j]) !== groupOf(p)) j += dir; // move within its category
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  renderList(); saveDraft();
}

function bind() {
  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#loginBtn");
    btn.disabled = true; btn.textContent = "Checking…"; $("#loginError").textContent = "";
    try { await signIn($("#token").value.trim(), $("#remember").checked); }
    catch (err) {
      $("#loginError").textContent = err.status === 401 ? "GitHub didn't accept that token." : err.status === 404 ? "This token can't see the portfolio repo. Check its repository access." : `Couldn't sign in (${err.message}).`;
      S.token = null;
    }
    btn.disabled = false; btn.textContent = "Sign in";
  });

  $$(".tabs button").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
  $("#search").addEventListener("input", (e) => { S.filter = e.target.value; renderList(); });
  $("#projectList").addEventListener("click", (e) => { const li = e.target.closest("li[data-id]"); if (li) select(li.dataset.id); });
  $("#projectList").addEventListener("keydown", (e) => { const li = e.target.closest("li[data-id]"); if (li && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(li.dataset.id); } });
  $("#backToList").addEventListener("click", () => select(null));

  $("#addProject").addEventListener("click", () => {
    const p = { _id: newId(), slug: "", name: "", sector: "", type: "Website", url: "", tagline: "", desc: "", langs: "", tags: [], es: {} };
    S.draft.projects.push(p);
    S.filter = ""; $("#search").value = "";
    select(p._id); saveDraft();
    $('#projectForm [name="name"]').focus();
  });

  $("#projectForm").addEventListener("input", (e) => {
    const el = e.target, p = current();
    if (!p || !el.name) return;
    const [a, b] = el.name.split(".");
    const v = /tags$/.test(el.name) ? el.value.split(",").map((s) => s.trim()).filter(Boolean) : el.value;
    if (b) (p[a] ||= {})[b] = v; else p[a] = v;
    if (el.name === "name") {
      $("#formTitle").textContent = p.name || "New project";
      if (!p._orig && !p._slugTouched) { p.slug = p.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); $('#projectForm [name="slug"]').value = p.slug; }
    }
    if (el.name === "slug") p._slugTouched = true;
    if (el.name === "sector") $("#groupFlag").value = groupOf(p);
    clearTimeout(bind.t);
    bind.t = setTimeout(() => { renderList(); saveDraft(); }, 250);
  });
  $("#moveUp").addEventListener("click", () => moveProject(-1));
  $("#moveDown").addEventListener("click", () => moveProject(1));
  $("#deleteProject").addEventListener("click", () => {
    const p = current();
    if (!p || !confirm(`Remove ${p.name || "this project"} from the portfolio? You can undo with Discard until you publish.`)) return;
    S.draft.projects = S.draft.projects.filter((x) => x !== p);
    delete S.images[p._id];
    select(null); saveDraft();
  });

  const drop = $("#shotDrop");
  ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("drag"); }));
  ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("drag")));
  drop.addEventListener("drop", (e) => { e.preventDefault(); takeImage(e.dataTransfer.files[0]); });
  $("#shotFile").addEventListener("change", (e) => { takeImage(e.target.files[0]); e.target.value = ""; });
  document.addEventListener("paste", (e) => {
    if ($("#projectForm").hidden || ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
    const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith("image/"));
    if (f) takeImage(f);
  });

  $("#settingsForm").addEventListener("input", (e) => { if (e.target.name) { (S.draft.config ||= {})[e.target.name] = e.target.value.trim(); saveDraft(); } });

  $("#tickerList").addEventListener("input", (e) => {
    const li = e.target.closest("li"); if (!li) return;
    S.draft.ticker[+li.dataset.i][e.target.dataset.k] = e.target.value; saveDraft();
  });
  $("#tickerList").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const i = +b.closest("li").dataset.i, t = S.draft.ticker;
    if (b.dataset.act === "del") t.splice(i, 1);
    if (b.dataset.act === "up" && i > 0) [t[i - 1], t[i]] = [t[i], t[i - 1]];
    if (b.dataset.act === "down" && i < t.length - 1) [t[i + 1], t[i]] = [t[i], t[i + 1]];
    renderTicker(); saveDraft();
  });
  $("#addTicker").addEventListener("click", () => { (S.draft.ticker ||= []).push({ en: "", es: "" }); renderTicker(); saveDraft(); $("#tickerList li:last-child input").focus(); });

  $("#jsonApply").addEventListener("click", () => {
    try {
      const c = JSON.parse($("#jsonText").value);
      if (!Array.isArray(c.projects) || typeof c.config !== "object") throw new Error("It needs a “projects” list and a “config” object.");
      const byOrig = new Map(S.draft.projects.map((p) => [p.slug, p]));
      c.projects = c.projects.map((p) => { const old = byOrig.get(p.slug); return { ...p, _id: old?._id || newId(), _orig: old?._orig }; });
      c.ticker ||= []; c.caseStudies ||= [];
      S.draft = c;
      renderAll(); toast("JSON applied");
    } catch (e) { $("#jsonError").textContent = e.message; }
  });

  $("#discardBtn").addEventListener("click", () => {
    if (!confirm("Throw away all unpublished changes?")) return;
    S.draft = withIds(S.base); S.images = {}; S.sel = null;
    store.del(DRAFT_KEY); renderAll();
  });

  $("#previewBtn").addEventListener("click", () => {
    const c = clean(S.draft);
    c.projects = S.draft.projects.map((p) => {
      const out = cleanProject(p);
      if (S.images[p._id]) out.preview = S.images[p._id].previewUrls;
      else if (p._orig && p._orig !== p.slug) out.preview = Object.fromEntries(Object.keys(SIZES).map((k) => [k, "/" + FILE(p._orig, k)]));
      return out;
    });
    store.set(PREVIEW_KEY, JSON.stringify(c));
    window.open("/?preview", "_blank");
  });

  $("#publishBtn").addEventListener("click", () => {
    $("#changeList").innerHTML = diff().map((c) => `<li>${c}</li>`).join("");
    $("#publishError").textContent = "";
    $("#publishDialog").showModal();
  });
  $("#confirmPublish").addEventListener("click", async (e) => {
    e.preventDefault();
    const btn = e.currentTarget;
    btn.disabled = true; btn.textContent = "Publishing…"; $("#publishError").textContent = "";
    try {
      const { commit, content } = await publish($("#commitMsg").value.trim());
      Object.values(S.images).forEach((im) => Object.values(im.previewUrls).forEach((u) => URL.revokeObjectURL(u)));
      store.del(DRAFT_KEY);
      $("#publishDialog").close();
      $("#commitMsg").value = "";
      await load({ keepDraft: false });
      toast(`Published. Vercel is deploying it now… <a href="${esc(commit.html_url)}" target="_blank" rel="noopener">view change</a>`, 0);
      const live = await waitForLive(JSON.stringify(content));
      toast(live ? `Live now ✓ <a href="/" target="_blank" rel="noopener">open site</a>` : "Still deploying. Check Vercel if it doesn't show up in a few minutes.", 8000);
    } catch (err) {
      $("#publishError").textContent = err.message;
    }
    btn.disabled = false; btn.textContent = "Publish";
  });

  $("#signOut").addEventListener("click", () => {
    if (!confirm("Sign out of the admin on this device?")) return;
    store.del(TOKEN_KEY);
    location.reload();
  });
}

/* ---------- Start ---------- */
bind();
$("#repoName").textContent = `${REPO.owner}/${REPO.name}`;
(async () => {
  const saved = store.get(TOKEN_KEY);
  if (saved) {
    try { await signIn(saved, (() => { try { return !!localStorage.getItem(TOKEN_KEY); } catch (e) { return false; } })()); return; }
    catch (e) { store.del(TOKEN_KEY); $("#loginError").textContent = "Your saved sign-in stopped working. Paste a token again."; }
  }
  $("#login").hidden = false;
})();
