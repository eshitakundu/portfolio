// The home page's screens: a slowly turning spiral that comes apart as you scroll, each screen flying into its own card below.
// Drawn on a plain 2D canvas in upright slices, so it looks the same with or without a graphics chip.
// World units: the spiral's axis is the y axis; angle 0 is its far side, half a turn is the side facing you.
window.createStage = (canvas, glow, videos) => {
const g = canvas.getContext("2d"), N = videos.length, TAU = Math.PI * 2, SW = 800, SH = 500;
const R = 1.35, PER = 6, STEP = TAU / PER, HIGH = .8, RISE = 1.02, ARC = .91; // PER screens a turn, each HIGH tall, ARC of its place filled
const still = matchMedia("(prefers-reduced-motion:reduce)");
const mix = (a, b, k) => a + (b - a) * k, ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
let W = 1, H = 1, d = 1, small = false, y = 0, rot = -Math.PI - .12, /* opens on the first project */ goal = null, drag = null, spin = 0, look = [0, 0], aim = [0, 0], on = true, playing = true, raf = 0, last = 0, slow = 16, weak = false, veil, cam, middle = null;

// The clips are the cards' own <video> elements, so a clip carries on where it was when its screen lands.
const screens = videos.map((v) => {
  const c = document.createElement("canvas"); c.width = SW; c.height = SH; const x = c.getContext("2d");
  x.beginPath(); x.roundRect(1, 1, SW - 2, SH - 2, 20); x.clip(); x.fillStyle = "#1d1f22"; x.fillRect(0, 0, SW, SH);
  const far = document.createElement("canvas"); far.width = SW / 2; far.height = SH / 2; const f = far.getContext("2d"); // the same picture, smaller and already dark, for the far side
  const paint = (src) => { x.drawImage(src, 0, 0, SW, SH); x.strokeStyle = "rgb(255 255 255/.3)"; x.lineWidth = 5; x.beginPath(); x.roundRect(1, 1, SW - 2, SH - 2, 20); x.stroke(); f.globalCompositeOperation = "copy"; f.drawImage(c, 0, 0, SW / 2, SH / 2); f.globalCompositeOperation = "source-atop"; f.fillStyle = "rgb(26 28 31/.6)"; f.fillRect(0, 0, SW, SH); };
  const img = new Image(), s = { c, far, v, paint, live: false, at: -1, slot: v.closest(".shot"), box: null, k: 0 };
  img.onload = () => { if (!s.live) paint(img); wake(); }; img.src = v.poster;
  return s;
});

// Cards only take part where they sit side by side; on a phone, or with reduced motion, the spiral just fades.
const flies = () => !small && !still.matches;
function size() {
  W = canvas.clientWidth; H = canvas.clientHeight; d = Math.min(weak ? 1 : 1.5, devicePixelRatio || 1); small = innerWidth <= 860;
  const w = Math.round(W * d), h = Math.round(H * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  // The screens fade out behind the links at the top and the names at the bottom; on a phone they only fill the lower half.
  veil = g.createLinearGradient(0, 0, 0, h); for (const [at, a] of small ? [[.38, 1], [.56, 0], [.78, 0], [.98, 1]] : [[0, 1], [.06, .9], [.2, 0], [.7, 0], [.92, .92], [1, 1]]) veil.addColorStop(at, `rgb(0 0 0/${a})`);
  for (const s of screens) { const r = s.slot.getBoundingClientRect(); s.box = { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; }
  scroll(scrollY); if (on && !document.hidden) draw(); wake();
}
// How far each screen is on its way to its card. All land together, before the lower row comes into view, so none crosses the cards' text.
function scroll(at) {
  y = at; const start = H * .03;
  if (y <= start) middle = null; else middle ??= Math.floor((Math.PI + rot) / STEP + .5);
  const b = screens[0].box, end = b.y + b.h / 2 - H * .62;
  for (const s of screens) { s.k = flies() ? Math.max(0, Math.min(1, (y - start) / Math.max(1, end - start))) : 1; s.slot.classList.toggle("away", s.k < 1); }
}
const place = () => { const wide = Math.min(W, H * 1.8); cam = { z: 4.6, f: small ? H * 1.35 : 1.12 * wide, x: small ? W * .5 : W * .69, y: H * .5 - look[1] * 14 - (flies() ? y * .3 : 0), turn: rot + look[0] * .05 }; };

// Where the line of sight at window position x meets the cylinder: far side, then near side, as [distance, angle].
const meet = (x) => { const s = (x - cam.x) / cam.f, A = s * s + 1, q = Math.sqrt(Math.max(0, cam.z * cam.z - A * (cam.z * cam.z - R * R))); return [1, -1].map((n) => { const t = (cam.z + n * q) / A; return [t, Math.atan2(s * t, t - cam.z)]; }); };
// Every piece of a screen between two upright lines of the window, far side first:
// f(near, distance, place in the spiral, x0, x1, picture from, picture to, middle at x0, middle at x1, height).
function strip(x0, x1, f) {
  const a = meet(x0), b = meet(x1);
  for (let near = 0; near < 2; near++) {
    const [t0, h0] = a[near], t1 = b[near][0]; let h1 = b[near][1];
    if (h1 - h0 > Math.PI) h1 -= TAU; else if (h0 - h1 > Math.PI) h1 += TAU; // straight ahead, the near side passes from +180° to -180°
    const s0 = (h0 + cam.turn) / STEP + .5, s1 = (h1 + cam.turn) / STEP + .5; if (Math.abs(s1 - s0) < 1e-9) continue;
    for (let turn = -3; turn < 4; turn++) for (let p0 = s0 + turn * PER, p1 = s1 + turn * PER, i = Math.floor(Math.min(p0, p1)); i <= Math.max(p0, p1); i++) {
      const cut = (e) => (i + .5 + e * ARC / 2 - p0) / (p1 - p0), k0 = Math.max(0, Math.min(cut(-1), cut(1))), k1 = Math.min(1, Math.max(cut(-1), cut(1))); if (k0 >= k1) continue;
      const pic = (k) => ((mix(p0, p1, k) - i - .5) / ARC) * (near ? -1 : 1) + .5, mid = (k) => cam.y - ((mix(h0, h1, k) + turn * TAU) / TAU - .5) * RISE * cam.f / mix(t0, t1, k);
      const t = mix(t0, t1, (k0 + k1) / 2), high = HIGH * cam.f / t, m0 = mid(k0), m1 = mid(k1);
      if (Math.min(m0, m1) - high / 2 < H && Math.max(m0, m1) + high / 2 > 0) f(near, t, i, mix(x0, x1, k0), mix(x0, x1, k1), pic(k0), pic(k1), m0, m1, high);
    }
  }
}
const wrap = (i) => ((i % N) + N) % N;
// One slice of a picture, slanted to follow the curve, with a shade over it.
function slice(c, x0, x1, u0, u1, m0, m1, high, alpha, dark, tone, v0 = 0, v1 = SH) {
  const q = c.width / SW, left = u0 * SW, wide = Math.max(.5, (u1 - u0) * SW);
  g.setTransform((x1 - x0) * d / wide, (m1 - m0) * d / wide, 0, high * d / SH, x0 * d, (m0 - high / 2) * d);
  g.globalAlpha = alpha; g.drawImage(c, left * q, v0 * q, wide * q, (v1 - v0) * q, 0, v0, wide, v1 - v0);
  if (dark > .004) { g.globalAlpha = alpha * dark; g.globalCompositeOperation = "source-atop"; g.fillStyle = tone; g.fillRect(0, v0, wide, v1 - v0); g.globalCompositeOperation = "source-over"; }
}
const NEAR = "#050607", FAR = "#1a1c1f", edge = (t) => { const e = (t - cam.z + R) / (Math.sqrt(cam.z * cam.z - R * R) - cam.z + R); return .62 * Math.min(1, e * e); };
function draw() {
  place(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height);
  const rest = small ? 1 : 1 - ease(y / (H * .4)), // on a phone the canvas scrolls away with the page
     away = (q) => middle !== null && flies() && Math.abs(q - middle) <= 3;
  if (rest > .01) {
    // Slices are wide in the middle, and finer at the spiral's own edges, where the curve turns away fastest.
    const reach = R / Math.sqrt(cam.z * cam.z - R * R) * cam.f, from = Math.max(0, cam.x - reach), to = Math.min(W, cam.x + reach);
    for (let x = from; x < to - .01;) {
      const rim = Math.min(x - cam.x + reach, cam.x + reach - x), next = Math.min(to, Math.max(x + .5, Math.round((x + (rim < 60 ? 2 : rim < 160 ? 5 : rim < 300 ? 9 : 18)) * d) / d));
      const all = [], hide = []; strip(x, next, (...p) => { if (away(p[2])) return; all.push(p); if (p[0] && p[4] - p[3] > next - x - .01) hide.push([Math.max(p[7], p[8]) - p[9] / 2 + 1, Math.min(p[7], p[8]) + p[9] / 2 - 1]); });
      for (const [near, t, i, x0, x1, u0, u1, m0, m1, high] of all) {
        // Only the parts of a far screen that no near screen covers.
        const top = Math.min(m0, m1) - high / 2, end = Math.max(m0, m1) + high / 2, lean = Math.abs(m1 - m0);
        let parts = [[Math.max(top, 0), Math.min(end, H)]]; if (!near) for (const [y0, y1] of hide) parts = parts.flatMap(([p, q]) => [[p, Math.min(q, y0)], [Math.max(p, y1), q]].filter(([p, q]) => q > p));
        for (const [p, q] of parts) { const v0 = Math.max(0, (p - top - lean) / high * SH), v1 = Math.min(SH, (q - top) / high * SH); if (v1 > v0) slice(near ? screens[wrap(i)].c : screens[wrap(i)].far, x0, x1, u0, u1, m0, m1, high, rest, near ? edge(t) : 0, NEAR, v0, v1); }
      }
      x = next;
    }
  }
  if (middle !== null && flies()) {
    // The seven screens on their way: every slice moves in a straight line from its place in the spiral to its place in the card.
    const go = []; for (let q = middle - 3; q <= middle + 3; q++) { const a = q * STEP - cam.turn; go.push([cam.z + R * Math.cos(a), a, screens[wrap(q)]]); }
    for (const [t, a, s] of go.sort((p, q) => q[0] - p[0])) {
      if (s.k >= 1 && s.landed) continue; s.landed = s.k >= 1; // drawn once more over the card's own clip, so there is never an empty frame
      const k = ease(s.k), near = t < cam.z, b = s.box, PARTS = 26;
      const at = (u) => { const T = a + (u - .5) * (near ? -1 : 1) * ARC * STEP, t = cam.z + R * Math.cos(T), sc = cam.f / t; return [mix(cam.x + R * Math.sin(T) * sc, b.x + b.w * u, k), mix(cam.y - (T / TAU - .5) * RISE * sc, b.y - y + b.h / 2, k), mix(HIGH * sc, b.h, k), t]; };
      for (let n = 0, p = at(0); n < PARTS; n++) { const q = at((n + 1) / PARTS), x0 = Math.round(p[0] * d) / d, x1 = Math.round(q[0] * d) / d; if (x1 > x0) slice(s.c, x0, x1, n / PARTS, (n + 1) / PARTS, p[1], q[1], (p[2] + q[2]) / 2, 1, (near ? edge(p[3]) : .6) * (1 - k), near ? NEAR : FAR); p = q; }
    }
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = small ? 1 : 1 - ease(y / (H * .3)); g.globalCompositeOperation = "destination-out"; g.fillStyle = veil; const [top, low] = small ? [.56, .78] : [.2, .7], ch = canvas.height; g.fillRect(0, 0, canvas.width, ch * top); g.fillRect(0, ch * low, canvas.width, ch * (1 - low)); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
}

// The light behind the page: the strongest colours in the left and right half of the picture in front, changing slowly.
const lamp = glow.getContext("2d"), tiny = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), now = [[40, 44, 50], [40, 44, 50]], next = [[40, 44, 50], [40, 44, 50]]; tiny.canvas.width = 16; tiny.canvas.height = 10; glow.width = 160; glow.height = 100;
let tone = null, sampled = 0;
function light(t, dt) {
  if (t - sampled > 400) {
    sampled = t; tiny.drawImage(screens[tone ?? front()].c, 0, 0, 16, 10); const p = tiny.getImageData(0, 0, 16, 10).data;
    for (let side = 0; side < 2; side++) {
      const sum = [0, 0, 0]; let all = 0; for (let i = 0; i < 160; i++) if ((i % 16 > 7) === !!side) { const c = [p[i * 4], p[i * 4 + 1], p[i * 4 + 2]], w = (Math.max(...c) - Math.min(...c)) ** 1.5 + 2; all += w; c.forEach((v, n) => sum[n] += v * w); }
      next[side] = sum.map((v) => v / all);
    }
  }
  let moved = 0; for (let s = 0; s < 2; s++) for (let n = 0; n < 3; n++) { const v = (next[s][n] - now[s][n]) * (1 - Math.exp(-dt * 1.3)); now[s][n] += v; moved += Math.abs(v); }
  if (moved < .05) return;
  lamp.clearRect(0, 0, 160, 100);
  for (const [c, x, y, r, a] of [[now[0], 74, 40, 74, .42], [now[1], 142, 62, 78, .42], [now[0], 8, 104, 70, .2]]) { const f = lamp.createRadialGradient(x, y, 0, x, y, r), rgb = c.map(Math.round).join(" "); for (const [at, k] of [[0, 1], [.35, .68], [.7, .2], [1, 0]]) f.addColorStop(at, `rgb(${rgb}/${a * k})`); lamp.fillStyle = f; lamp.fillRect(0, 0, 160, 100); }
}

const front = () => wrap(Math.floor((Math.PI + rot) / STEP + .5)); // the project facing you
let shown = -1;
function run() {
  const i = front(), home = y < H * .03; if (i !== shown) { shown = i; stage.onfront?.(i); }
  screens.forEach((s, j) => { const near = home && !small && (j === i || !weak && (j === wrap(i + 1) || j === wrap(i - 1))), go = on && playing && !document.hidden && (near || s.k >= 1 && s.v.dataset.seen === "1" || !home && s.k < 1 && !s.v.paused); if (go && s.v.paused) s.v.play().catch(() => {}); else if (!go && !s.v.paused) s.v.pause(); });
}
function tick(t) {
  raf = 0; if (!on || document.hidden) { last = 0; return; }
  const gap = last ? t - last : 16, dt = Math.min(.05, gap / 1000); last = t;
  if (drag === null && middle === null) {
    if (Math.abs(spin) > .01) { rot += spin * dt; spin *= Math.exp(-dt * 4); goal = null; }
    else if (goal !== null) { rot = still.matches ? goal : mix(rot, goal, 1 - Math.exp(-dt * 5)); if (Math.abs(goal - rot) < .0005) goal = null; }
    else if (playing) rot += dt * .11;
  }
  for (let a = 0; a < 2; a++) look[a] = mix(look[a], aim[a], 1 - Math.exp(-dt * 4));
  const drawn = y < H * 1.25 || screens.some((s) => s.k < 1);
  if (drawn) for (const s of screens) if (!(s.k >= 1 && s.landed && flies()) && !s.v.paused && s.v.readyState > 1 && Math.abs(s.v.currentTime - s.at) > .03) { s.live = true; s.at = s.v.currentTime; s.paint(s.v); }
  run(); if (drawn) draw(); light(t, dt);
  // Without a graphics chip the drawing is a little less fine. Decided once, so nothing flickers between two versions.
  if (!weak && gap < 400) { slow = mix(slow, gap, .12); if (slow > 23) { weak = true; size(); } }
  if (playing || drag !== null || spin || goal !== null || Math.abs(aim[0] - look[0]) + Math.abs(aim[1] - look[1]) > .004) wake();
  else last = 0;
}
function wake() { if (!raf && on && !document.hidden) raf = requestAnimationFrame(tick); }

const stage = {
  onfront: null, front, size, wake,
  scroll(at) { scroll(at); if (middle !== null) { goal = null; spin = 0; } wake(); },
  go(i) { if (middle !== null) return; const from = goal ?? Math.round((Math.PI + rot) / STEP) * STEP - Math.PI; let n = wrap(i - Math.round((from + Math.PI) / STEP)); if (n > N / 2) n -= N; goal = from + n * STEP; spin = 0; wake(); },
  tone(i) { tone = i; wake(); },
  play(b) { playing = b; run(); wake(); },
  show(b) { on = b; run(); wake(); },
  pick(x, y) { place(); let hit = -1; const reach = R / Math.sqrt(cam.z * cam.z - R * R) * cam.f; if (Math.abs(x - cam.x) < reach - 2) strip(x, x + 1, (near, t, i, x0, x1, u0, u1, m0, m1, high) => { if (Math.abs(y - m0) < high / 2) hit = wrap(i); }); return hit; },
  look(x, y) { if (!still.matches) { aim = [x, y]; wake(); } },
  grab() { drag = rot; goal = null; spin = 0; }, pull(dx, v) { const k = 1.6 / (small ? W : W * .6); rot = drag + dx * k; spin = v * k * 1000; wake(); }, drop() { drag = null; if (Math.abs(spin) < .15 || still.matches) spin = 0; wake(); },
};
document.addEventListener("visibilitychange", () => { run(); wake(); }); size();
return stage;
};
