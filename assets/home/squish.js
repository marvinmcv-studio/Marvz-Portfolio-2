/* Marvz Studio · Squishy Marvin
   A cartoon Marvin you can grab and stretch: pull his cheeks, his hair, his ears,
   boop his nose. He springs back like jelly, reacts, and his eyes follow you.

   How it works
   - The character is drawn every frame with Canvas 2D (Path2D) onto an offscreen
     texture, so his eyes, lids, brows and mouth can change.
   - That texture is mapped onto a grid mesh in WebGL. Every mesh vertex is a damped
     spring. Grabbing a point pulls nearby vertices with a Gaussian falloff, so skin
     stretches instead of moving as a block. Let go and the springs overshoot and
     wobble back. Several fingers can pull at once.
   - No WebGL or reduced motion: he is drawn flat, still follows you with his eyes.

   Usage: MarvzSquish.mount(canvas, { say: element, count: element, hint: element }) */
(function () {
  "use strict";

  // Design space: the character is drawn in 400 × 500; the view adds a margin so
  // stretched bits can leave the body without being cut off.
  const W = 400, H = 500, PAD = 56;
  const VW = W + PAD * 2, VH = H + PAD * 2;
  const TEX = 2; // texture pixels per design unit
  const GX = 34, GY = 42; // mesh resolution
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LINES = {
    hair: ["Not the hair. The fade took 40 minutes.", "Careful, that's my good side.", "Hair by me. Websites too."],
    cheek: ["Ow. Okay, fair.", "Cheeks are not a feature.", "You pull, I ship.", "That's going in the case study."],
    ear: ["I'm listening. Loudly.", "Ears up for your brief.", "Okay, okay, I hear you."],
    nose: ["Boop accepted.", "Hey. That's my thinking nose.", "Beep boop. Booking a call?"],
    chin: ["Chin up. Launch is soon.", "Strong jaw, stronger code."],
    body: ["Hands off the shirt. It's ironed.", "The chain stays."],
    head: ["Brain at work. Mind the code.", "Easy, that's where the ideas live."],
    dizzy: ["Whoa. Everything is spinning. Like a good scroll animation.", "Okay, I felt that one."],
    hired: ["Ten pulls. I think this means you like me. Let's talk?"],
  };

  /* ------------------------------------------------------------------ */
  /* Drawing                                                             */
  /* ------------------------------------------------------------------ */
  const P = (d) => new Path2D(d);
  const PATHS = {
    body: P("M26 500C32 430 92 390 200 390S368 430 374 500Z"),
    seamL: P("M98 418C112 444 118 474 116 500"),
    seamR: P("M302 418C288 444 282 474 284 500"),
    neck: P("M164 296L236 296L240 398C222 412 178 412 160 398Z"),
    collar: P("M158 370C174 392 226 392 242 370L248 398C226 418 174 418 152 398Z"),
    pocket: P("M118 442L166 437L167 448L120 453Z"),
    head: P("M200 96C272 96 308 146 308 218C308 298 262 354 200 354S92 298 92 218C92 146 128 96 200 96Z"),
    hair: P("M98 208C88 126 134 76 204 74C274 72 316 118 304 208C298 182 290 164 278 150C254 140 228 134 200 134C170 134 144 140 122 150C110 164 102 184 98 208Z"),
    fadeL: P("M96 214C96 184 104 162 122 150L128 200C116 206 106 216 98 232Z"),
    fadeR: P("M304 214C304 184 296 162 278 150L272 200C284 206 294 216 302 232Z"),
    nose: P("M197 250C191 266 188 280 198 285C204 288 212 287 217 282"),
    smirk: P("M172 305C188 320 214 320 233 300"),
    grin: P("M164 304C182 330 218 330 236 304C228 340 172 340 164 304Z"),
    teeth: P("M170 306C186 314 214 314 230 306L228 314C210 320 190 320 172 314Z"),
    stache: P("M176 300C190 294 210 294 224 300"),
    jaw: P("M118 300C140 340 172 356 200 356S260 340 282 300"),
  };

  function ellipse(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { c.fillStyle = fill; c.fill(); } }

  function chain(c) {
    // Silver chain hanging from the collar, link by link along a curve.
    const p0 = [168, 398], p1 = [194, 486], p2 = [242, 394];
    const n = 30;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
      const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(dy, dx) + (i % 2 ? Math.PI / 2 : 0) * 0.5);
      c.beginPath();
      c.ellipse(0, 0, 3.6, 2.2, 0, 0, Math.PI * 2);
      c.lineWidth = 1.6;
      c.strokeStyle = i % 2 ? "#e9edf2" : "#b7bec7";
      c.stroke();
      c.restore();
    }
  }

  function eye(c, cx, cy, st, side) {
    const rx = 26, ry = 29;
    if (st.face === "squeeze") {
      // > <  squeezed shut while being pulled
      c.beginPath();
      const s = side < 0 ? 1 : -1;
      c.moveTo(cx - 16 * s, cy - 12); c.lineTo(cx + 12 * s, cy); c.lineTo(cx - 16 * s, cy + 12);
      c.lineWidth = 7; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#22160f"; c.stroke();
      return;
    }
    if (st.face === "happy") {
      c.beginPath(); c.arc(cx, cy + 8, 17, Math.PI * 1.1, Math.PI * 1.9);
      c.lineWidth = 7; c.lineCap = "round"; c.strokeStyle = "#22160f"; c.stroke();
      return;
    }
    ellipse(c, cx, cy, rx, ry, "#fffef6");
    c.save();
    c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.clip();
    if (st.face === "dizzy") {
      c.beginPath();
      for (let a = 0; a < Math.PI * 6; a += 0.2) {
        const r = 2 + a * 1.1, ang = a * side + st.t * 9 * side;
        const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
        a === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.lineWidth = 3.4; c.strokeStyle = "#4b2c17"; c.stroke();
    } else {
      const px = cx + st.lookX * 9, py = cy + 2 + st.lookY * 8;
      const g = c.createRadialGradient(px - 4, py - 5, 1, px, py, 16);
      g.addColorStop(0, "#9a6a3d"); g.addColorStop(0.7, "#4b2c17"); g.addColorStop(1, "#2a170b");
      ellipse(c, px, py, 15.5, 15.5, g);
      ellipse(c, px, py, 7.5 * st.pupil, 7.5 * st.pupil, "#0c0705");
      ellipse(c, px + 5.5, py - 6.5, 4.6, 4.6, "#ffffff");
      ellipse(c, px - 5, py + 6, 2, 2, "rgba(255,255,255,.8)");
    }
    // Upper lid: half-lidded by default (his look in the photo), blinks shut.
    const lid = Math.min(1, st.lid + st.blink);
    if (lid > 0.01) {
      const ly = cy - ry + lid * ry * 2.05;
      c.fillStyle = "#c78a62";
      c.fillRect(cx - rx - 2, cy - ry - 4, rx * 2 + 4, ly - (cy - ry - 4));
      c.beginPath(); c.moveTo(cx - rx - 2, ly); c.quadraticCurveTo(cx, ly + 5, cx + rx + 2, ly);
      c.lineWidth = 3.4; c.strokeStyle = "#22160f"; c.stroke();
    }
    c.restore();
    // Lash line
    c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92);
    c.lineWidth = 3.6; c.lineCap = "round"; c.strokeStyle = "#22160f"; c.stroke();
  }

  function drawToon(c, st) {
    c.clearRect(0, 0, W, H);
    c.lineCap = "round";

    // Shirt
    let g = c.createLinearGradient(0, 390, 0, 500);
    g.addColorStop(0, "#7a1d2b"); g.addColorStop(1, "#3c0c15");
    c.fillStyle = g; c.fill(PATHS.body);
    c.lineWidth = 3; c.strokeStyle = "rgba(25,4,8,.55)"; c.stroke(PATHS.seamL); c.stroke(PATHS.seamR);
    c.fillStyle = "#4d1019"; c.fill(PATHS.pocket);

    // Neck + shadow under the jaw
    g = c.createLinearGradient(0, 296, 0, 400);
    g.addColorStop(0, "#9c5f3e"); g.addColorStop(1, "#bd7d57");
    c.fillStyle = g; c.fill(PATHS.neck);

    // Mandarin collar, placket, buttons
    c.fillStyle = "#5a121d"; c.fill(PATHS.collar);
    c.lineWidth = 2; c.strokeStyle = "rgba(255,180,190,.18)"; c.stroke(PATHS.collar);
    c.beginPath(); c.moveTo(200, 404); c.lineTo(200, 500); c.lineWidth = 3; c.strokeStyle = "#2a070d"; c.stroke();
    [420, 454, 488].forEach((y) => { ellipse(c, 204, y, 3.6, 3.6, "#efe2da"); });
    ellipse(c, 200, 392, 3.2, 3.2, "#efe2da");
    chain(c);

    // Ears
    ellipse(c, 95, 242, 18, 27, "#bf7f58"); ellipse(c, 305, 242, 18, 27, "#bf7f58");
    ellipse(c, 97, 244, 8, 14, "#a4664a"); ellipse(c, 303, 244, 8, 14, "#a4664a");

    // Head
    g = c.createRadialGradient(176, 196, 20, 200, 224, 170);
    g.addColorStop(0, "#e6b089"); g.addColorStop(0.62, "#cf9068"); g.addColorStop(1, "#a8694b");
    c.fillStyle = g; c.fill(PATHS.head);

    // Stubble and jaw shading
    c.lineWidth = 16; c.strokeStyle = "rgba(60,36,24,.10)"; c.stroke(PATHS.jaw);
    ellipse(c, 200, 336, 7, 4.5, "rgba(40,24,16,.35)");
    c.lineWidth = 4; c.strokeStyle = "rgba(40,24,16,.42)"; c.stroke(PATHS.stache);

    // Hair: skin fade on the sides, short textured top swept up and back
    g = c.createLinearGradient(0, 150, 0, 236);
    g.addColorStop(0, "rgba(20,14,12,.85)"); g.addColorStop(1, "rgba(20,14,12,0)");
    c.fillStyle = g; c.fill(PATHS.fadeL); c.fill(PATHS.fadeR);
    c.fillStyle = "#141010"; c.fill(PATHS.hair);
    c.lineCap = "round";
    c.save(); c.clip(PATHS.hair);
    for (let i = 0; i < 11; i++) {
      const x0 = 130 + i * 14, d = Math.abs(i - 5);
      c.beginPath(); c.moveTo(x0, 144 + d * 1.2 - (i % 3) * 3);
      c.quadraticCurveTo(x0 + 8, 112, x0 + 24 - i * 1.2, 86 + d * 3);
      c.lineWidth = 2.6; c.strokeStyle = i % 2 ? "rgba(95,80,72,.32)" : "rgba(60,48,42,.5)"; c.stroke();
    }
    c.restore();
    c.beginPath(); c.moveTo(166, 104); c.quadraticCurveTo(200, 92, 238, 100);
    c.lineWidth = 3; c.strokeStyle = "rgba(150,130,120,.25)"; c.stroke();

    // Blush (more when pulled)
    const b = 0.2 + st.blush * 0.45;
    ellipse(c, 142, 286, 21, 11, `rgba(255,106,92,${b})`); ellipse(c, 258, 286, 21, 11, `rgba(255,106,92,${b})`);

    // Brows
    const by = 194 - st.brow * 10;
    c.save(); c.translate(157, by); c.rotate((-4 - st.brow * 8) * Math.PI / 180);
    c.fillStyle = "#1c120d"; c.beginPath(); c.roundRect(-27, -5, 54, 10, 5); c.fill(); c.restore();
    c.save(); c.translate(243, by); c.rotate((4 + st.brow * 8) * Math.PI / 180);
    c.fillStyle = "#1c120d"; c.beginPath(); c.roundRect(-27, -5, 54, 10, 5); c.fill(); c.restore();

    // Eyes
    eye(c, 157, 236, st, -1);
    eye(c, 243, 236, st, 1);

    // Nose
    c.lineWidth = 5; c.strokeStyle = "#985a3b"; c.stroke(PATHS.nose);

    // Mouth
    if (st.mouth === "o") {
      ellipse(c, 200, 316, 13 + st.blush * 3, 17 + st.blush * 4, "#5b1d16");
      ellipse(c, 200, 326, 8, 5, "#ff7b6b");
    } else if (st.mouth === "grin") {
      c.fillStyle = "#5b1d16"; c.fill(PATHS.grin);
      c.fillStyle = "#fff"; c.fill(PATHS.teeth);
    } else {
      c.lineWidth = 5.5; c.strokeStyle = "#5b1d16"; c.stroke(PATHS.smirk);
      c.lineWidth = 3; c.strokeStyle = "rgba(255,140,120,.35)";
      c.beginPath(); c.moveTo(188, 326); c.quadraticCurveTo(204, 330, 216, 324); c.stroke();
      c.beginPath(); c.arc(236, 300, 3, 0, Math.PI * 2); c.fillStyle = "rgba(120,60,40,.35)"; c.fill();
    }
  }

  /* ------------------------------------------------------------------ */
  /* WebGL mesh                                                          */
  /* ------------------------------------------------------------------ */
  function makeGL(canvas) {
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: true });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, `
      attribute vec2 a_pos; attribute vec2 a_uv; varying vec2 v_uv; uniform vec2 u_view; uniform float u_pad;
      void main() { v_uv = a_uv; vec2 p = (a_pos + u_pad) / u_view; gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0); }`));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `
      precision mediump float; varying vec2 v_uv; uniform sampler2D u_tex;
      void main() { gl_FragColor = texture2D(u_tex, v_uv); }`));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    return { gl, prog };
  }

  function mount(canvas, ui = {}) {
    const tex = document.createElement("canvas");
    tex.width = W * TEX; tex.height = H * TEX;
    const tc = tex.getContext("2d");
    tc.scale(TEX, TEX);

    const st = { t: 0, lookX: 0, lookY: 0, lid: 0.22, blink: 0, pupil: 1, brow: 0, blush: 0, face: "", mouth: "smirk" };
    let glx = reduce ? null : makeGL(canvas);
    const flat = !glx;
    const c2 = flat ? canvas.getContext("2d") : null;

    // Mesh
    const NX = GX + 1, NY = GY + 1, N = NX * NY;
    const rest = new Float32Array(N * 2), off = new Float32Array(N * 2), vel = new Float32Array(N * 2), pos = new Float32Array(N * 2), uv = new Float32Array(N * 2);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = (j * NX + i) * 2;
      rest[k] = (i / GX) * W; rest[k + 1] = (j / GY) * H;
      uv[k] = i / GX; uv[k + 1] = j / GY;
    }
    pos.set(rest);
    const idx = new Uint16Array(GX * GY * 6);
    let q = 0;
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1;
      idx.set([a, b, c, b, d, c], q); q += 6;
    }

    let buf, texObj;
    if (glx) {
      const { gl, prog } = glx;
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      const ub = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
      const aUv = gl.getAttribLocation(prog, "a_uv"); gl.enableVertexAttribArray(aUv); gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
      buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
      const aPos = gl.getAttribLocation(prog, "a_pos"); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(prog, "u_view"), VW, VH);
      gl.uniform1f(gl.getUniformLocation(prog, "u_pad"), PAD);
      texObj = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texObj);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); glx = null; });
    }

    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      if (glx) glx.gl.viewport(0, 0, canvas.width, canvas.height);
    }
    resize();
    new ResizeObserver(resize).observe(canvas);

    // Alpha mask at rest, to know when a press actually lands on him.
    drawToon(tc, st);
    let mask = null;
    try { mask = tc.getImageData(0, 0, tex.width, tex.height).data; } catch (e) {}
    const solid = (x, y) => {
      if (!mask) return x > 80 && x < 320 && y > 70;
      const px = Math.round(x * TEX), py = Math.round(y * TEX);
      if (px < 0 || py < 0 || px >= tex.width || py >= tex.height) return false;
      return mask[(py * tex.width + px) * 4 + 3] > 40;
    };

    // Which part of him is at a rest-space point
    function region(x, y) {
      if (y > 372) return "body";
      if (Math.hypot(x - 95, y - 242) < 30 || Math.hypot(x - 305, y - 242) < 30) return "ear";
      if (Math.hypot(x - 200, y - 268) < 22) return "nose";
      if (Math.hypot(x - 145, y - 284) < 42 || Math.hypot(x - 255, y - 284) < 42) return "cheek";
      if (y < 168 || (y < 214 && (x < 128 || x > 272))) return "hair";
      if (y > 300) return "chin";
      return "head";
    }
    const SIGMA = { hair: 66, cheek: 44, ear: 34, nose: 30, chin: 46, body: 80, head: 56 };

    // Pointer state
    const grabs = new Map(); // pointerId -> { ax, ay, sx, sy, dx, dy, sigma, region, t0, moved }
    const toView = (e) => {
      const r = canvas.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * VW - PAD, ((e.clientY - r.top) / r.height) * VH - PAD];
    };
    function nearestRest(x, y) {
      // Invert the deformation roughly: the vertex currently closest to the pointer.
      let best = -1, bd = 1e9;
      for (let k = 0; k < N * 2; k += 2) {
        const dx = pos[k] - x, dy = pos[k + 1] - y, d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = k; }
      }
      return [rest[best], rest[best + 1], Math.sqrt(bd)];
    }

    let pulls = 0, sayTimer = 0, moodTimer = 0, lastSay = "";
    function say(kind) {
      if (!ui.say) return;
      const list = LINES[kind] || LINES.head;
      let line = list[(Math.random() * list.length) | 0];
      if (line === lastSay && list.length > 1) line = list[(list.indexOf(line) + 1) % list.length];
      lastSay = line;
      ui.say.textContent = line;
      ui.say.classList.remove("is-on"); void ui.say.offsetWidth; ui.say.classList.add("is-on");
      clearTimeout(sayTimer);
      sayTimer = setTimeout(() => ui.say.classList.remove("is-on"), 2600);
    }
    function mood(face, mouth, ms) {
      st.face = face; st.mouth = mouth;
      clearTimeout(moodTimer);
      if (ms) moodTimer = setTimeout(() => { st.face = ""; st.mouth = "smirk"; }, ms);
    }

    canvas.addEventListener("pointerdown", (e) => {
      const [x, y] = toView(e);
      const [rx, ry, dist] = nearestRest(x, y);
      if (dist > 22 || !solid(rx, ry)) return;
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      const reg = region(rx, ry);
      grabs.set(e.pointerId, { ax: rx, ay: ry, sx: x, sy: y, dx: 0, dy: 0, sigma: SIGMA[reg], region: reg, t0: performance.now(), moved: 0 });
      canvas.classList.add("is-grabbing");
      if (ui.hint) ui.hint.classList.add("is-gone");
      mood("squeeze", "o");
    });
    canvas.addEventListener("pointermove", (e) => {
      const [x, y] = toView(e);
      const g = grabs.get(e.pointerId);
      if (g) {
        let dx = x - g.sx, dy = y - g.sy;
        const len = Math.hypot(dx, dy), max = 150;
        if (len > 0.001) { const eff = max * Math.tanh(len / max); dx = (dx / len) * eff; dy = (dy / len) * eff; }
        g.dx = dx; g.dy = dy; g.moved = Math.max(g.moved, len);
        st.blush = Math.min(1, len / 120);
        return;
      }
      canvas.style.cursor = (() => { const [rx, ry, d] = nearestRest(x, y); return d < 22 && solid(rx, ry) ? "grab" : ""; })();
    });
    const release = (e) => {
      const g = grabs.get(e.pointerId);
      if (!g) return;
      grabs.delete(e.pointerId);
      if (!grabs.size) canvas.classList.remove("is-grabbing");
      const quick = performance.now() - g.t0 < 260 && g.moved < 8;
      if (quick) {
        // Boop: poke the spot in, and it bounces out.
        const s2 = 2 * (g.sigma * 0.9) ** 2;
        for (let k = 0; k < N * 2; k += 2) {
          const dx = rest[k] - g.ax, dy = rest[k + 1] - g.ay, d2 = dx * dx + dy * dy, d = Math.sqrt(d2) || 1;
          const w = Math.exp(-d2 / s2);
          vel[k] -= (dx / d) * w * 260; vel[k + 1] -= (dy / d) * w * 260;
        }
        mood("happy", "grin", 700);
        say(g.region);
      } else if (g.moved > 140) {
        mood("dizzy", "o", 1500);
        say("dizzy");
      } else {
        mood("", "grin", 900);
        say(g.region);
      }
      pulls++;
      if (ui.count) ui.count.textContent = String(pulls);
      if (pulls === 10) setTimeout(() => say("hired"), 1200);
      try { window.va && window.va("event", { name: "squish", part: g.region }); } catch (err) {}
      if (!grabs.size) st.blush *= 0.6;
    };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);

    // Eyes follow the pointer anywhere on the page
    let tx = 0, ty = 0;
    window.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      const cx = r.left + r.width * ((157 + 43 + PAD) / VW), cy = r.top + r.height * ((236 + PAD) / VH);
      const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1;
      const m = Math.min(1, d / 260);
      tx = (dx / d) * m; ty = (dy / d) * m;
    }, { passive: true });

    // Blinks
    let nextBlink = 1.5;
    // Run only when visible
    let visible = true, raf = 0, last = performance.now();
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(canvas);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });

    function frame(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(1 / 30, (now - last) / 1000); last = now;
      st.t += dt;

      // Face
      st.lookX += (tx - st.lookX) * Math.min(1, dt * 10);
      st.lookY += (ty - st.lookY) * Math.min(1, dt * 10);
      nextBlink -= dt;
      if (nextBlink < 0) { st.blink = Math.min(1, st.blink + dt * 14); if (st.blink >= 1) nextBlink = 2.2 + Math.random() * 3.2; }
      else st.blink = Math.max(0, st.blink - dt * 9);
      const grabbing = grabs.size > 0;
      st.brow += ((grabbing ? 1 : st.face === "dizzy" ? 0.6 : st.face === "happy" ? 0.5 : 0) - st.brow) * Math.min(1, dt * 8);
      st.lid += ((st.face ? 0 : 0.22) - st.lid) * Math.min(1, dt * 6);
      if (!grabbing) st.blush = Math.max(0, st.blush - dt * 0.6);

      drawToon(tc, st);

      if (flat) {
        const c = c2;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, canvas.width, canvas.height);
        const s = canvas.width / VW;
        c.drawImage(tex, PAD * s, PAD * s, W * s, H * s);
      } else if (glx) {
        // Springs
        const k = grabbing ? 300 : 170, damp = grabbing ? 24 : 7.2;
        const sway = Math.sin(st.t * 0.9) * 1.4, breathe = Math.sin(st.t * 1.7) * 1.8;
        for (let v = 0; v < N * 2; v += 2) {
          const rx = rest[v], ry = rest[v + 1];
          let gx = 0, gy = 0;
          for (const g of grabs.values()) {
            const dx = rx - g.ax, dy = ry - g.ay;
            const w = Math.exp(-(dx * dx + dy * dy) / (2 * g.sigma * g.sigma));
            gx += g.dx * w; gy += g.dy * w;
          }
          const soft = ry < 170 ? 0.82 : 1; // hair is a bit floppier
          vel[v] += (k * soft * (gx - off[v]) - damp * vel[v]) * dt;
          vel[v + 1] += (k * soft * (gy - off[v + 1]) - damp * vel[v + 1]) * dt;
          off[v] += vel[v] * dt; off[v + 1] += vel[v + 1] * dt;
          // Idle life: a little sway, breathing, and a lean toward the cursor.
          const up = 1 - ry / H;
          pos[v] = rx + off[v] + (sway + st.lookX * 4) * up;
          pos[v + 1] = ry + off[v + 1] + breathe * up * 0.8 + st.lookY * 2 * up;
        }
        const { gl } = glx;
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindTexture(gl.TEXTURE_2D, texObj);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    // Keyboard: focus him and press Space to boop.
    canvas.addEventListener("keydown", (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      const fake = { pointerId: -1 };
      grabs.set(-1, { ax: 200, ay: 268, sx: 0, sy: 0, dx: 0, dy: 0, sigma: SIGMA.nose, region: "nose", t0: performance.now(), moved: 0 });
      release(fake);
    });

    return { say, state: st, get pulls() { return pulls; }, webgl: !flat };
  }

  window.MarvzSquish = { mount };
})();
