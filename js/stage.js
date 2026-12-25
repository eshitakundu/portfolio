// The room behind the page: six sheets, lit by the pixels of the one in front. Raw WebGL2, no dependencies.
// World units: a sheet is 1.6 wide and 1 high, the floor is y=0, the front sheet stands at z=0.
window.createStage = (el, items) => {
const T = {vx:.37, vy:-.37, dist:5, gap:.5, yaw:.03, left:.455, high:.6, floor:.83, light:1.08, back:1.8, gloss:6, wall:2.9, cove:.7, shadow:.55, sat:1.3, rough:.22, cap:.2, toe:.014, fade:2, print:.8, own:.5, hue:.5, tint:.62, vivid:5, mirror:.62, contact:.75};
const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", {alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true});
if (!gl) return null;
canvas.style.cssText = "display:block;width:100%;height:100%";
canvas.setAttribute("aria-hidden", "true");

const N = items.length, RADIUS = 15, FRAME = 11, THICK = .04, NX = 40, NY = 24, EW = 64, EH = 40;
const view = `
uniform vec2 R, O, V; uniform float S, D;            // window, floor contact point, vanishing point (CSS px); px per unit; camera distance
uniform vec4 lp[2]; uniform vec3 ls[2];              // the two lit sheets: x, y, z, yaw; width, height, strength
uniform sampler2D e0, e1;
vec3 emit(int k, vec2 uv, float lod){ vec3 c = k == 0 ? textureLod(e0, uv, lod).rgb : textureLod(e1, uv, lod).rgb; return c * c * 8. * ls[k].z; }
vec3 across(int k){ return vec3(cos(lp[k].w), 0, -sin(lp[k].w)); }
vec3 facing(int k){ return vec3(sin(lp[k].w), 0, cos(lp[k].w)); }
vec3 onSheet(int k, vec2 uv){ return lp[k].xyz + across(k) * (uv.x - .5) * ls[k].x + vec3(0, (1. - uv.y) * ls[k].y, 0); }
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
// Bright footage closes the iris, dark footage opens it, as a camera would.
float bright(){ return lum(emit(0, vec2(.5), 6.) + emit(1, vec2(.5), 6.)); }
float iris(){ return .66 * pow(.003 + bright(), -.92); }
`;
const head = "#version 300 es\nprecision highp float;precision highp int;\n";
const full = head + `out vec2 at; void main(){ at = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(at * 2. - 1., 0, 1); }`;
const media = `
uniform sampler2D ta, tb; uniform vec2 ca, cb; uniform float swap;   // poster, video, their cover crops, crossfade
`;
const encode = `
vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
float hash(vec2 p){ vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 dither(){ vec2 p = gl_FragCoord.xy; return vec3(hash(p) + hash(p + 71.7) - 1.) / 255.; }
`;
const program = (vs, fs) => {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.linkProgram(p); return {p};
};
const ready = u => {
  const p = u.p; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join("\n"));
  for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n.replace("[0]", "")] = gl.getUniformLocation(p, n); }
};

// 1. Footage to a small linear-light picture of itself (stored as a square root of an eighth, to keep strong colours in range).
const emitP = program(full, head + media + `
in vec2 at; out vec4 o;
vec3 lin(vec3 c){ return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
uniform float vivid;
void main(){ vec3 c = vec3(0);
  for (int i = 0; i < 64; i++) { vec2 uv = at + (vec2(i & 7, i >> 3) - 3.5) / 8. / vec2(${EW}, ${EH}); uv.y = 1. - uv.y;
    vec3 l = lin(mix(textureLod(ta, uv * ca, 1.5).rgb, textureLod(tb, uv * cb, 1.5).rgb, swap));
    float y = dot(l, vec3(.2126, .7152, .0722)), hue = max(l.r, max(l.g, l.b)) - min(l.r, min(l.g, l.b));
    c += l * (y / (y + .12) + vivid * hue); }                          // a dark screen lights a room with its bright and coloured parts, not its black
  o = vec4(sqrt(c / 64. / 8.), 1); }`);

// 2. The room at low resolution: every point sums the light of 40 patches of each lit sheet, with soft shadows from the sheets behind.
const roomP = program(full.replace("out vec2 at;", "out vec2 at; flat out float open, dark;" + view).replace("void main(){", "void main(){ open = iris(); dark = .1 / (.1 + bright());"), head + view + `
in vec2 at; flat in float open, dark; out vec4 o;
float hash(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float grain(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float v = 0.;
  for (int n = 0; n < 8; n++) { vec3 c = vec3(n & 1, n >> 1 & 1, n >> 2); vec3 w = mix(1. - f, f, c); v += hash(i + c) * w.x * w.y * w.z; } return v - .5; }
uniform vec4 block[2]; uniform vec4 foot[8]; uniform float contact, hue, tint, light, back, gloss, wall, cove, shadow, sat, rough, cap, toe, fade, calm, quiet;
void main(){
  vec2 px = vec2(at.x, 1. - at.y) * R;
  vec3 cam = vec3((V.x - O.x) / S, (O.y - V.y) / S, D), dir = normalize(vec3((px.x - O.x) / S, (O.y - px.y) / S, 0) - cam), X, N = vec3(0, 1, 0);
  // A studio cove: floor, a curve, then the wall.
  float t = dir.y < 0. ? -cam.y / dir.y : 1e4; X = cam + dir * t;
  if (X.z < cove - wall) {
    t = (-wall - cam.z) / dir.z; X = cam + dir * t; N = vec3(0, 0, 1);
    if (X.y < cove) { vec2 q = vec2(cam.y - cove, cam.z + wall - cove), d = dir.yz; float a = dot(d, d), b = dot(q, d), c = dot(q, q) - cove * cove;
      t = (-b + sqrt(max(b * b - a * c, 0.))) / a; X = cam + dir * t; N = vec3(0, -(q + d * t) / cove); }
  }
  vec3 sum = vec3(0);
  for (int k = 0; k < 2; k++) if (ls[k].z > .002) { vec3 f = facing(k); float area = ls[k].x * ls[k].y / 40.;
    for (int i = 0; i < 40; i++) { vec2 uv = (vec2(i % 8, i / 8) + .5) / vec2(8, 5);
      vec3 P = onSheet(k, uv), L = P - X; float r2 = dot(L, L) + .004; L /= sqrt(r2);
      float side = -dot(L, f), g = max(dot(N, L), 0.) * (.35 + .65 * abs(side)) * mix(back, 1., smoothstep(-.35, .35, side)) / r2 * area;
      for (int b = 0; b < 2; b++) { float h = (block[b].z - P.z) / (X.z - P.z); if (h > 0. && h < 1.) { vec3 H = mix(P, X, h);
        g *= 1. - shadow * smoothstep(.08, -.08, max(abs(H.x - block[b].x) - .8, H.y - 1.)) * block[b].w; } }
      sum += emit(k, vec2(uv.x, 1. - uv.y), 3.) * g; } }
  sum = max(mix(vec3(lum(sum)), sum, sat + dark * hue), 0.);
  // Worn plaster and polished concrete: slight unevenness in how much each spot gives back.
  float worn = grain(X * vec3(1.3, 1.3, 3.)) + .5 * grain(X * vec3(3.1, 3.1, 7.) + 9.);
  vec3 c = (1. + rough * worn) * sum * light * open * .3183 * (1. - .4 * quiet);
  // The floor is satin: it mirrors the sheet, more blurred further from where the two touch.
  if (N.y > .5) { vec3 r = vec3(dir.x, -dir.y, dir.z); float F = (.04 + .96 * pow(1. - r.y, 5.)) * (1. - quiet) * (1. + 2.5 * rough * worn);
    for (int k = 0; k < 2; k++) if (ls[k].z > .002) { vec3 f = facing(k); float h = dot(lp[k].xyz - X, f) / dot(r, f);
      if (h > 0.) for (int i = 0; i < 24; i++) { float a = float(i) * 2.39996, q = sqrt((float(i) + .5) / 24.);
        vec3 H = X + r * h + vec3(cos(a) * .5, sin(a), 0) * q * (.02 + h * .3); vec3 l = H - lp[k].xyz;
        vec2 uv = vec2(dot(l, across(k)) / ls[k].x + .5, l.y / ls[k].y); vec2 m = smoothstep(vec2(.5), vec2(.48), abs(uv - .5));
        c += emit(k, uv, clamp(1. + h * 3., 0., 3.)) * m.x * m.y * F * gloss * exp(-h * fade) / 24.; } } }
  // Where a sheet stands, light can't get under it: a dark line at the foot that softens outwards.
  if (N.y > .5) for (int k = 0; k < 8; k++) if (foot[k].w > .01) { vec2 a = vec2(cos(foot[k].z), -sin(foot[k].z)), v = X.xz - foot[k].xy; float l = clamp(dot(v, a), -.8, .8), d = length(v - a * l); c *= 1. - contact * foot[k].w * exp(-d * 9.); }
  float hi = max(c.r, max(c.g, c.b)), s = (hi - min(c.r, min(c.g, c.b))) / max(hi, 1e-5); c = mix(vec3(lum(c)), c, min(1., tint / max(s, 1e-3))); // grey paint never goes fully one colour
  // Film response: deep shadows, then a soft limit. Whatever plays, the room never gets bright enough to break AA contrast where text sits: the left, and the top and bottom strips.
  c *= vec3(.94, .99, 1.04); c *= lum(c) / (lum(c) + toe); c += vec3(.0030, .0033, .0036);
  float y = lum(c), top = mix(mix(.034, cap, smoothstep(.4, .85, at.x) * smoothstep(.08, .42, at.y) * smoothstep(.02, .3, 1. - at.y)), .034, calm);
  o = vec4(sqrt(c / (1. + y / top)), 1); }`);

// 3. The room to the screen, smoothed and dithered.
const showP = program(full, head + encode + `
in vec2 at; out vec4 o; uniform sampler2D room;
void main(){ vec2 z = vec2(textureSize(room, 0)), p = at * z - .5, i = floor(p), f = p - i;
  vec2 w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = 2. / 3. - f * f * (2. - f) / 2., w3 = f * f * f / 6., w2 = 1. - w0 - w1 - w3, a = w0 + w1, b = w2 + w3, s = (i - .5 + w1 / a) / z, t = (i + 1.5 + w3 / b) / z;
  vec3 c = (texture(room, s).rgb * a.x + texture(room, vec2(t.x, s.y)).rgb * b.x) * a.y + (texture(room, vec2(s.x, t.y)).rgb * a.x + texture(room, t).rgb * b.x) * b.y;
  o = vec4(srgb(c * c) + dither(), 1); }`);

// 4. A sheet. Its outline is anti-aliased from a distance function, so no multisampling is needed.
const sheetP = program(head + view + `
layout(location = 0) in vec2 grid;
uniform vec4 pose; uniform vec2 size, spread; uniform float bend, deep, lit, print, flip;
out vec2 uv; out vec3 spill, normal, ray; out float up;
void main(){
  uv = (grid - .5) * spread + .5;
  float l = (1. - uv.x) * size.x, k = bend, a = k * l; bool flat_ = abs(k) < 1e-3;
  vec2 q = vec2(size.x / 2. - (flat_ ? l : sin(a) / k), flat_ ? k * l * l / 2. : (1. - cos(a)) / k), n = vec2(sin(a), cos(a));
  q -= n * deep;
  float c = cos(pose.w), s = sin(pose.w); mat2 turn = mat2(c, -s, s, c); q = turn * q; n = turn * n;
  vec3 P = vec3(pose.x + q.x, pose.y + (1. - uv.y) * size.y, pose.z + q.y); up = P.y; if (flip > 0.) P.y = -P.y;
  normal = vec3(n.x, 0, n.y); ray = vec3((V.x - O.x) / S, (O.y - V.y) / S, D) - P;
  spill = vec3(0);
  if (lit < .999) { for (int k = 0; k < 2; k++) if (ls[k].z > .002 && lp[k].z > pose.z + .02) { vec3 f = facing(k);
      for (int i = 0; i < 40; i++) { vec2 w = (vec2(i % 8, i / 8) + .5) / vec2(8, 5); vec3 L = onSheet(k, w) - P; float r2 = dot(L, L) + .01; L /= sqrt(r2);
        spill += emit(k, vec2(w.x, 1. - w.y), 3.) * max(dot(normal, L), 0.) * abs(dot(L, f)) / r2; } }
    spill *= print * 1.6 / 40. * .3183 * iris(); }
  float d = D - P.z; vec2 h = V * d + (vec2(O.x + S * P.x, O.y - S * P.y) - V) * D;
  gl_Position = vec4(h.x / R.x * 2. - d, d - h.y / R.y * 2., 0, d); }`, head + media + encode + `
in vec2 uv; in vec3 spill, normal, ray; in float up; out vec4 o; uniform float flip;
uniform vec2 size; uniform vec3 accent; uniform float radius, frame, lit, deep, dim, seen, bend, shift, own;
float box(vec2 q, vec2 h, float r){ q = abs(q) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec2 inner(vec2 p){ return (p - .5) * size / (size - 2. * frame) + .5; }                 // the picture sits inside the frame
// A mitred metal frame: lit from above, with the picture's own light on its inner lip.
vec3 metal(vec2 q, float d){
  vec2 g = abs(q) - size / 2.; float t = clamp(-d / frame, 0., 1.), top = g.y > g.x ? (q.y < 0. ? 1. : .0) : (q.x < 0. ? .45 : .22);
  vec2 n = clamp(inner(q / size + .5), .02, .98); vec3 near = textureLod(ta, vec2(n.x, min(n.y + shift, .98 / ca.y)) * ca, 4.).rgb; if (swap > 0.) near = mix(near, textureLod(tb, n * cb, 4.).rgb, swap);
  float edge = smoothstep(.0, .06, t) * (1. - smoothstep(.12, .24, t)), lip = smoothstep(.74, .9, t);
  return vec3(.098, .102, .108) * (.75 + top) + edge * (.07 + .3 * top) + lip * (near * .42 - .03) + near * .05; }
vec3 pick(vec2 p, vec2 x, vec2 y){ p = inner(p); if (flip > 0. && max(abs(p.x - .5), abs(p.y - .5)) > .5) return vec3(.13); p = clamp(p, .002, .998); p.y += shift; if (p.y * ca.y > 1.) return textureLod(ta, vec2(p.x * ca.x, .98), 5.).rgb; vec3 c = swap < 1. ? textureGrad(ta, p * ca, x * ca, y * ca).rgb : vec3(0); return swap > 0. ? mix(c, textureGrad(tb, p * cb, x * cb, y * cb).rgb, swap) : c; }
void main(){
  vec2 q = (uv - .5) * size; float d = box(q, size / 2., radius);
  float cover = clamp(.5 - d / length(vec2(dFdx(d), dFdy(d))), 0., 1.);
  vec2 x = dFdx(uv), y = dFdy(uv), p = clamp(uv, .002, .998);
  if (cover <= 0.) discard;
  // The polished floor: a copy of the sheet, sharp where they touch, then softer and fainter.
  if (flip > 0.) { vec3 m = vec3(0); float turn = hash(gl_FragCoord.xy) * 6.283; vec2 g = vec2(1.6, 1) * up * .5;
    for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996 + turn, q = sqrt((float(i) + .5) / 16.); m += pick(clamp(p + vec2(cos(a), sin(a)) * q * up * vec2(.22, .3), .002, .998), vec2(g.x * .12, 0) + x, vec2(0, g.y * .16) + y); }
    float side = smoothstep(0., .004 + up * .3, min(uv.x, 1. - uv.x) + up * .06), a = flip * exp(-up * 7.) * smoothstep(0., .014, up) * side * cover * seen; o = vec4(m / 16. * a + dither() * a, a * .7); return; }
  if (deep > 0.) { o = vec4(mix(srgb(spill * .3 + accent * own * .6 + .006), vec3(.055) + .12 * smoothstep(.4, .5, .5 - uv.y), lit) * dim, 1) * cover * seen; return; }
  // Four samples in a rotated grid, each at half the footprint: keeps small interface text crisp.
  vec3 c = lit < .5 ? pick(p, x * .7, y * .7) : (pick(p + x * .125 + y * .375, x * .5, y * .5) + pick(p - x * .375 + y * .125, x * .5, y * .5) + pick(p - x * .125 - y * .375, x * .5, y * .5) + pick(p + x * .375 - y * .125, x * .5, y * .5)) / 4.;
  vec3 n = normalize(normal), v = normalize(ray);
  vec3 rim = metal(q, d) + dither();
  vec3 ink = c * c * (spill * .9 + .03) + spill * .05;
  c = mix(max(srgb(ink), c * own) + dither(), c, lit);
  rim *= mix(.55 + .9 * min(dot(srgb(spill), vec3(.33)), .8), 1., lit);
  float i = box(q, size / 2. - frame, max(radius - frame, radius * .3)); c = mix(c, rim, clamp(.5 + i / length(vec2(dFdx(i), dFdy(i))), 0., 1.));
  float turn = 1. - abs(dot(n, normalize(vec3(v.x, 0, v.z)))); c *= 1. - .55 * turn * min(abs(bend) * 4., 1.);
  o = vec4(c * dim, 1) * cover * seen; }`);

// The driver compiles in the background; asking for the result too early would freeze the page while it loads.
const parallel = gl.getExtension("KHR_parallel_shader_compile"), programs = [emitP, roomP, showP, sheetP]; let live = false;
const compiled = () => {
  if (live || parallel && !programs.every(u => gl.getProgramParameter(u.p, parallel.COMPLETION_STATUS_KHR))) return live;
  programs.forEach(ready); return live = true;
};

// Sheet mesh: the whole grid first, then only its border cells for the thin side faces.
const verts = [], idx = [], rim = [];
for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) {
  verts.push(x / NX, y / NY);
  if (x < NX && y < NY) { const a = y * (NX + 1) + x, q = [a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1]; idx.push(...q); if (!x || !y || x === NX - 1 || y === NY - 1) rim.push(...q); }
}
const mesh = gl.createVertexArray(), none = gl.createVertexArray();
gl.bindVertexArray(mesh);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([...idx, ...rim]), gl.STATIC_DRAW);

const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
const texture = (mips = true) => {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (mips && aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return t;
};
const target = mips => ({t: texture(mips), f: gl.createFramebuffer()});
const sizeTarget = (o, w, h) => {
  gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB10_A2, w, h, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0);
};
const lights = [target(true), target(true)], room = target(false);
for (const l of lights) sizeTarget(l, EW, EH);
const upload = (t, src) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); };
const black = texture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([16, 17, 18, 255])); gl.generateMipmap(gl.TEXTURE_2D);

const still = matchMedia("(prefers-reduced-motion: reduce)");
let raf = 0, last = 0, avg = 8, sharp = 1, dead = false, paused = false, wide = true, W = 1, H = 1, dpr = 1, S = 1, O = [0, 0], V = [0, 0], RW = 1, RH = 1;
let want = 0, aim = 0, pos = 0, vel = 0, gAim = 0;                         // place in the stack: goal, softened goal, value, speed
let open = 0, grown = 0, gGoal = 0, gVel = 0, toRect = null, finish = null; // the opened sheet and how far it has grown
let hidden = false, quiet = 0, look = [0, 0], lookGoal = [0, 0];

// What a waiting sheet shows: the busiest line of its picture, plus the picture's main colour for its edge.
const study = b => {
  const c = document.createElement("canvas"), w = c.width = 64, h = c.height = 100, x = c.getContext("2d", {willReadFrequently: true}); x.drawImage(b, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, row = Array(h).fill(0), sum = [0, 0, 0]; let light = 0, total = 1e-4;
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, l] = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255], max = Math.max(r, g, l), sat = max - Math.min(r, g, l), k = sat * sat + .002;
    row[i / 4 / w | 0] += sat * 4 + (i / 4 % w ? Math.abs(g - d[i - 3] / 255) : 0); light += max; total += k; [r, g, l].forEach((v, n) => sum[n] += v * v * k);
  }
  // Drop anything under three rows thick, so a coloured rule doesn't beat a big word, then take the strip with the most in it and least cut off.
  const near = (a, f) => a.map((_, y) => f(...a.slice(Math.max(0, y - 1), y + 2))), thick = near(near(row, Math.min), Math.max), span = (a, b) => thick.slice(Math.max(0, a), b).reduce((p, v) => p + v, 0);
  let best = -1e9, at = 0;
  for (let y = 0; y < h - 14; y++) { const v = span(y + 1, y + 9) - .6 * (span(y - 1, y + 1) + span(y + 9, y + 11)); if (v > best) { best = v; at = Math.max(0, y - 1); } }
  return {shift: at / h + .014, light: light / w / h, accent: sum.map(v => v / total)};
};
const sheets = items.map(({src, poster}, i) => {
  const s = {i, shift: 0, light: .1, accent: [.02, .02, .02], still: null, ta: black, ra: 1.6, tb: black, rb: 1.6, swap: 0, fresh: false, bend: 0, bv: 0, video: null};
  const img = new Image(); img.src = poster;
  img.decode().then(() => createImageBitmap(img)).then(b => { if (!dead) { s.still = b; wake(); } }).catch(() => {});
  if (src) {
    const v = s.video = document.createElement("video");
    Object.assign(v, {muted: true, loop: true, playsInline: true, preload: "none", src});
    const next = v.requestVideoFrameCallback ? f => v.requestVideoFrameCallback(f) : f => requestAnimationFrame(f);
    const frame = () => { if (dead) return; if (v.readyState > 1) { s.fresh = true; wake(); } next(frame); };
    next(frame);
  }
  return s;
});

const playing = () => {
  const busy = document.hidden || paused || still.matches || !wide || hidden;
  sheets.forEach((s, i) => { if (!s.video || s.video.isConnected) return; // once the page has put it in the document, the page runs it
    const near = Math.abs(want - pos) < .03; // a video's first start can stall a frame, so it waits until its sheet has landed
    if (!busy && (i === wrap(want) || (i === wrap(Math.round(pos)) && !near))) { if (s.video.paused && near) s.video.play().catch(() => {}); } else if (!s.video.paused) s.video.pause();
    if (!busy && near && s.video.preload !== "auto" && [1, N - 1].includes(wrap(i - want))) s.video.preload = "auto"; }); // the neighbours load ahead, so dealing never waits for a decoder
};

function resize() {
  W = el.clientWidth; H = el.clientHeight; dpr = Math.min(2, devicePixelRatio || 1) * sharp; wide = innerWidth > 860;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  // The furthest sheet must clear the links at the top (72px), so a short window gets a smaller stack standing lower.
  const floor = H * (H < 800 ? .87 : T.floor), m = T.dist / (T.dist + (N - 1) * T.gap), vy = H * T.vy, clear = floor - vy - (72 - vy) / m;
  const w = wide ? Math.min(W * (1 - T.left) - 48, H * T.high * 1.6, clear * 1.6) : W;
  S = w / 1.6;
  O = wide ? [W - 48 - w / 2, floor] : [W / 2, H * .5];
  V = [wide ? O[0] - w * T.vx : W / 2, vy]; // just inside the front sheet's left edge, so the feet of the sheets behind stay hidden
  RW = Math.ceil(W / 8); RH = Math.ceil(H / 8); sizeTarget(room, RW, RH);
  playing(); wake();
}

const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const wrap = x => ((x % N) + N) % N;
const depth = i => { const d = wrap(i - pos); return d > N - 1 ? d - N : d; }; // the stack is a loop: 0 is the front, N-1 the back, -1..0 leaving to the right
const place = (i, d = depth(i)) => {
  const out = Math.max(0, -d), gone = (V[0] + (W + 40 - V[0]) * (1 - .7 / T.dist) - O[0]) / S + .8;
  const p = {d, x: gone * out ** 1.2, y: 0, z: d > 0 ? -d * T.gap : out * .7, yaw: T.yaw + out * .5, h: 1, lit: d > 0 ? ease(1 - d) : 1};
  p.m = T.dist / (T.dist - p.z);
  if (grown && i === open) { // travel in screen space, so the end lands exactly on the rectangle
    const g = grown, r = toRect, m = p.m * (r.width / (1.6 * S) / p.m) ** g;
    const sx = V[0] + (O[0] + S * p.x - V[0]) * p.m, sy = V[1] + (O[1] - V[1]) * p.m, X = sx + (r.left + r.width / 2 - sx) * g, Y = sy + (r.top + r.height - sy) * g;
    Object.assign(p, {m, z: T.dist - T.dist / m, x: (V[0] + (X - V[0]) / m - O[0]) / S, y: (O[1] - V[1] - (Y - V[1]) / m) / S, yaw: p.yaw * (1 - g), h: 1 + (1.6 * r.height / r.width - 1) * g, lit: Math.max(p.lit, ease(g))});
  }
  return p;
};

function step(dt) { // fixed small steps keep the springs stable at any frame rate
  for (let n = Math.max(1, Math.round(dt * 240)), h = dt / n; n--;) {
    const before = sheets.map(s => place(s.i));
    aim += (want - aim) * (1 - Math.exp(-h * 13));                // the goal itself eases in, so nothing starts with a jerk
    vel += ((aim - pos) * 64 - vel * 16) * h; pos += vel * h;
    gAim += ((gGoal && Math.abs(want - pos) > .5 ? 0 : gGoal) - gAim) * (1 - Math.exp(-h * 15)); gVel += ((gAim - grown) * 80 - gVel * 17.9) * h; grown += gVel * h;
    for (const s of sheets) { const p = place(s.i), b = before[s.i], jump = Math.abs(p.d - b.d) > 1, v = jump || s.i === open && grown > .001 ? 0 : (p.x - b.x) / h; if (jump) s.bend = s.bv = 0; // leaving bends it fully, returning about half as much
      s.bv += ((Math.tanh(Math.abs(v) * .2) * (v > 0 ? .62 : .34) - s.bend) * 90 - s.bv * 15) * h; s.bend += s.bv * h; }
  }
  const goal = hidden ? 1 : 0; quiet += (goal - quiet) * (1 - Math.exp(-dt * 4)); if (Math.abs(goal - quiet) < .004) quiet = goal;
  for (let a = 0; a < 2; a++) look[a] += (lookGoal[a] - look[a]) * (1 - Math.exp(-dt * 5));
  for (const s of sheets) if (s.tb !== black && s.swap < 1) s.swap = still.matches ? 1 : Math.min(1, s.swap + dt / .18);
}
const settle = () => {
  if (Math.abs(want - pos) < 4e-4 && Math.abs(vel) < 4e-3) { pos = aim = want = wrap(want); vel = 0; }
  if (Math.abs(gGoal - grown) < 8e-4 && Math.abs(gVel) < 1e-2) { grown = gAim = gGoal; gVel = 0; const f = finish; finish = null; f?.(); }
};
const moving = () => pos !== want || grown !== gGoal || quiet !== (hidden ? 1 : 0) || Math.abs(lookGoal[0] - look[0]) + Math.abs(lookGoal[1] - look[1]) > .002
  || sheets.some(s => Math.abs(s.bv) > .003 || (s.tb !== black && s.swap < 1));

const bind = (u, name, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[name], unit); };
const cover = (a, b) => b > a ? [a / b, 1] : [1, b / a];         // sheet ratio, picture ratio: crop from the top left
const footage = (u, s, ratio, front) => { bind(u, "ta", 0, s.ta); bind(u, "tb", 1, s.tb); gl.uniform2fv(u.ca, cover(ratio, s.ra)); gl.uniform2fv(u.cb, cover(ratio, s.rb)); gl.uniform1f(u.swap, ease(s.swap) * front); };

function draw() {
  if (!compiled()) return wake();
  for (const s of sheets) if (s.fresh) { s.fresh = false; if (s.tb === black) s.tb = texture(); gl.activeTexture(gl.TEXTURE0); upload(s.tb, s.video); s.rb = s.video.videoWidth / s.video.videoHeight; }
  const late = sheets.find(s => s.still); if (late) { late.ta = texture(); upload(late.ta, late.still); late.ra = late.still.width / late.still.height; Object.assign(late, study(late.still)); late.still.close(); late.still = null; if (sheets.some(s => s.still)) wake(); } // one a frame
  const all = sheets.map(s => place(s.i)), k = wrap(Math.floor(pos + 1e-6)), pair = [k, wrap(k + 1)];
  const lp = [], ls = [];
  gl.disable(gl.BLEND); gl.bindVertexArray(none);
  gl.useProgram(emitP.p); gl.uniform1f(emitP.vivid, T.vivid); gl.viewport(0, 0, EW, EH);
  pair.forEach((i, n) => {
    const p = all[i], power = n ? (N < 2 ? 0 : p.d >= 0 ? p.lit : 0) : 1 - ease((-p.d - .6) / .4);
    lp.push(p.x, p.y + (wide ? 0 : 1.1), p.z, p.yaw); ls.push(1.6, p.h, power);
    if (power < .002) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, lights[n].f); footage(emitP, sheets[i], 1.6 / p.h, p.lit); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, lights[n].t); gl.generateMipmap(gl.TEXTURE_2D);
  });
  const v = [V[0] + look[0] * W * .02, V[1] + look[1] * H * .02];
  const scene = u => { gl.useProgram(u.p); gl.uniform2f(u.R, W, H); gl.uniform2fv(u.O, O); gl.uniform2fv(u.V, v); gl.uniform1f(u.S, S); gl.uniform1f(u.D, T.dist);
    gl.uniform4fv(u.lp, lp); gl.uniform3fv(u.ls, ls); bind(u, "e0", 2, lights[0].t); bind(u, "e1", 3, lights[1].t); };

  scene(roomP); gl.bindFramebuffer(gl.FRAMEBUFFER, room.f); gl.viewport(0, 0, RW, RH);
  const shade = 1 - ease(grown), near = all[pair[1]], far = place(-1, N - 1), has = N > 1 && wide;
  gl.uniform4fv(roomP.block, [near.x, 0, near.z, has ? shade : 0, far.x, 0, far.z, has ? shade : 0]);
  for (const n of ["hue", "tint", "light", "back", "gloss", "wall", "cove", "shadow", "sat", "rough", "cap", "toe", "fade"]) gl.uniform1f(roomP[n], T[n]);
  const feet = new Float32Array(32); all.forEach((p, i) => { if (i < 8) feet.set([p.x, p.z, p.yaw, wide && p.d > -.98 ? (grown && i === open ? 1 - ease(grown * 3) : shade) : 0], i * 4); });
  gl.uniform4fv(roomP.foot, feet); gl.uniform1f(roomP.contact, T.contact);
  gl.uniform1f(roomP.calm, wide ? Math.max(quiet, ease(grown)) : 1); gl.uniform1f(roomP.quiet, quiet);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
  gl.useProgram(showP.p); bind(showP, "room", 0, room.t); gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (!wide || hidden) return;

  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(mesh); scene(sheetP); gl.uniform1f(sheetP.print, T.print);
  const order = [...all.map((p, i) => ({p, i, seen: 1})), ...all.flatMap((p, i) => p.d < 0 ? [{i, p: place(-1, p.d + N), seen: ease(-1.6 * p.d - .6)}] : [])]; // a sheet that has left fades in again at the back
  for (const {p, i} of order.filter(o => o.p.d < 1 && o.p.d > -.98 && o.seen === 1).sort((a, b) => b.p.d - a.p.d)) {
    const s = sheets[i], own = grown && i === open ? 1 - ease(grown * 3) : shade, amount = T.mirror * own * p.lit; if (amount < .01) continue;
    const bar = FRAME / S; gl.uniform1f(sheetP.frame, bar); footage(sheetP, s, (1.6 - 2 * bar) / (p.h - 2 * bar), 1); gl.uniform1f(sheetP.flip, amount); gl.uniform1f(sheetP.shift, 0); gl.uniform1f(sheetP.seen, 1); gl.uniform1f(sheetP.deep, 0); gl.uniform1f(sheetP.lit, 1);
    gl.uniform4f(sheetP.pose, p.x, p.y, p.z, p.yaw); gl.uniform2f(sheetP.size, 1.6, p.h); gl.uniform2f(sheetP.spread, 1, 1); gl.uniform1f(sheetP.bend, s.bend); gl.uniform1f(sheetP.radius, RADIUS / S);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }
  gl.uniform1f(sheetP.flip, 0);
  for (const {p, i, seen} of order.sort((a, b) => b.p.d - a.p.d)) {
    const s = sheets[i], top = grown > 0 && i === open && p.d <= N - 1;
    if (p.d < -.98 && !top || !top && shade * seen < .01) continue;
    const px = S * p.m, pad = 6 / px, wait = top ? 0 : ease((p.d - .45) / .55);
    const bar = FRAME / (top ? S + (px - S) * Math.min(1, Math.max(0, grown)) : S); gl.uniform1f(sheetP.frame, bar);
    footage(sheetP, s, (1.6 - 2 * bar) / (p.h - 2 * bar), top ? 1 : ease((1 - p.d) / .25)); // poster to video happens while the sheet is still covered
    gl.uniform1f(sheetP.shift, s.shift * wait); gl.uniform3fv(sheetP.accent, s.accent); gl.uniform1f(sheetP.own, T.own * (1.45 - s.light) * .88 ** Math.max(0, p.d - 1));
    gl.uniform4f(sheetP.pose, p.x, p.y, p.z, p.yaw); gl.uniform2f(sheetP.size, 1.6, p.h); gl.uniform2f(sheetP.spread, 1 + pad / 1.6, 1 + pad / p.h);
    gl.uniform1f(sheetP.bend, p.d > 1 ? 0 : s.bend); gl.uniform1f(sheetP.lit, p.lit); gl.uniform1f(sheetP.radius, RADIUS / (top ? px : S));
    gl.uniform1f(sheetP.dim, top ? 1 : shade); gl.uniform1f(sheetP.seen, top ? 1 : seen);
    const thick = THICK * (top ? 1 - grown : 1);
    for (let n = 3; n--;) if (thick > 2e-4) { gl.uniform1f(sheetP.deep, thick * (n + 1) / 3); gl.drawElements(gl.TRIANGLES, rim.length, gl.UNSIGNED_SHORT, idx.length * 2); }
    gl.uniform1f(sheetP.deep, 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }
}

function tick(t) {
  raf = 0; if (dead || document.hidden) return;
  try { if (!compiled()) return wake(); } catch (e) { console.error(e); return onLost(); }
  const dt = Math.max(.001, Math.min(.05, (t - last) / 1000)); last = t;
  // A busy or slow graphics chip gets fewer pixels rather than fewer frames.
  if (moving()) { avg += (dt * 1000 - avg) * .08; if (avg > 21 && sharp > .5) { sharp -= .25; avg = 8; resize(); } }
  if (moving()) { step(dt); draw(); settle(); playing(); } else draw();
  if (!dead && moving()) wake(); else last = 0;
}
function wake() { if (raf || dead || document.hidden) return; if (!last) last = performance.now() - 8; raf = requestAnimationFrame(tick); }

// Reduced motion: change the picture at once and fade out a still of the old one over it.
function cut(change) {
  draw(); const c = document.createElement("canvas"); c.width = canvas.width; c.height = canvas.height; c.getContext("2d").drawImage(canvas, 0, 0);
  c.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; c.setAttribute("aria-hidden", "true"); el.append(c);
  change(); pos = aim = want; grown = gAim = gGoal; vel = gVel = 0; for (const s of sheets) s.bend = s.bv = 0;
  draw(); c.animate({opacity: [1, 0]}, 180).onfinish = () => c.remove(); settle(); playing();
}
const change = f => { if (still.matches) cut(f); else { f(); playing(); wake(); } };

const onLook = e => { if (still.matches || !wide || hidden || e.pointerType === "touch") return; lookGoal = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; wake(); };
const onShow = () => { playing(); wake(); };
const onLost = e => { e?.preventDefault(); if (dead) return; stage.destroy(); stage.onlost?.(); };
canvas.addEventListener("webglcontextlost", onLost);
addEventListener("pointermove", onLook, {passive: true}); addEventListener("resize", resize); document.addEventListener("visibilitychange", onShow); still.addEventListener("change", onShow);

// The short way round, so last to first is one step. Exactly half way follows the direction of the list.
const turn = (i, direct) => { const at = wrap(want), d = wrap(i - at); want += direct ? i - at : d > N / 2 || (d === N / 2 && i < at) ? d - N : d; };
const stage = {
  onlost: null,
  go(i, direct) { if (i !== wrap(want)) change(() => turn(i, direct)); },
  grow(i, rect, done) { change(() => { turn(open = i); toRect = rect; gGoal = 1; finish = done; }); },
  shrink(i, done, from) { change(() => { turn(open = i); toRect = from || toRect; gGoal = 0; finish = done; }); },
  hide(b) { hidden = b; playing(); if (still.matches) quiet = b ? 1 : 0; draw(); wake(); },
  rect(i) { const p = place(i), c = Math.cos(p.yaw) * .8, z = Math.sin(p.yaw) * .8, xs = [], ys = [];
    for (const s of [-1, 1]) { const m = T.dist / (T.dist - (p.z - s * z)); xs.push(V[0] + (O[0] + S * (p.x + s * c) - V[0]) * m); for (const y of [p.y, p.y + p.h]) ys.push(V[1] + (O[1] - S * y - V[1]) * m); }
    const left = Math.min(...xs), top = Math.min(...ys); return {left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top}; },
  video: i => sheets[i].video,
  setPaused(b) { paused = b; playing(); },
  resize,
  destroy() { dead = true; cancelAnimationFrame(raf); for (const s of sheets) if (s.video) { s.video.pause(); s.video.removeAttribute("src"); s.video.load(); }
    removeEventListener("pointermove", onLook); removeEventListener("resize", resize); document.removeEventListener("visibilitychange", onShow); still.removeEventListener("change", onShow);
    canvas.remove(); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
};
el.append(canvas); resize();
return stage;
};
