// Persepolis: procedural textures, drawn into canvases at start-up (no image files). Tileable value noise with a
// chosen period, weathered limestone (albedo, normal, roughness), the terrace ground, cut-stone courses, the stained
// column shafts, and the carved reliefs (processions, rosettes, the lion and bull, the king under his parasol,
// feathered wings) as height fields turned into normal maps.
import { CanvasTexture, RepeatWrapping, ClampToEdgeWrapping, SRGBColorSpace, LinearMipmapLinearFilter } from 'three';
import { rng } from '../../tex.js';

// value noise on a 256² lattice that wraps every p cells: sample at u·f with p = f and the texture tiles
export function tnoise(seed) {
  const r = rng(seed), v = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) v[i] = r();
  return (x, y, p = 256) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const x0 = ((xi % p) + p) % p & 255, x1 = ((x0 + 1) % p) & 255, y0 = ((yi % p) + p) % p & 255, y1 = ((y0 + 1) % p) & 255;
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    const a = v[y0 * 256 + x0], b = v[y0 * 256 + x1], c = v[y1 * 256 + x0], d = v[y1 * 256 + x1];
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
}
// fbm that tiles over [0,1]²: f and fy are whole numbers (cells across and down at the first octave)
export function tfbm(n, u, v, f, oct = 5, gain = 0.5, fy = f) {
  let s = 0, a = 0.5, t = 0;
  for (let i = 0; i < oct; i++) { s += a * n(u * f, v * fy, Math.max(f, fy)); t += a; a *= gain; f *= 2; fy *= 2; }
  return s / t;
}
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function texFrom(px, W, H, { srgb = false, wrap = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0);
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = aniso; t.minFilter = LinearMipmapLinearFilter;
  t.wrapS = t.wrapT = wrap ? RepeatWrapping : ClampToEdgeWrapping;
  return t;
}
// tangent-space normal map (OpenGL convention) from a height field
export function normalPx(h, W, H, strength, wrap = true) {
  const out = new Uint8ClampedArray(W * H * 4);
  const at = wrap ? (x, y) => h[((y + H) % H) * W + (x + W) % W] : (x, y) => h[clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz);
    const i = (y * W + x) * 4;
    out[i] = (nx / l * 0.5 + 0.5) * 255; out[i + 1] = (ny / l * 0.5 + 0.5) * 255; out[i + 2] = (nz / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
function rgbPx(W, H, fn) { // fn(i) -> [r,g,b] 0..1 (linear-ish, written as sRGB)
  const p = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { const c = fn(i); p[i * 4] = c[0] * 255; p[i * 4 + 1] = c[1] * 255; p[i * 4 + 2] = c[2] * 255; p[i * 4 + 3] = 255; }
  return p;
}
function greyPx(W, H, a) { const p = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < W * H; i++) { const g = clamp(a[i]) * 255; p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = g; p[i * 4 + 3] = 255; } return p; }

// pits and crack lines shared by the stone fields
function pits(h, alb, W, H, r, count, maxR, depth, dark) {
  for (let k = 0; k < count; k++) {
    const cx = r() * W, cy = r() * H, rad = 0.6 + Math.pow(r(), 3) * maxR;
    for (let y = Math.floor(cy - rad - 1); y <= cy + rad + 1; y++) for (let x = Math.floor(cx - rad - 1); x <= cx + rad + 1; x++) {
      const d = Math.hypot(x - cx, y - cy) / rad; if (d > 1) continue;
      const i = ((y + H) % H) * W + (x + W) % W, f = 1 - d * d;
      h[i] -= depth * f; alb[i] -= dark * f;
    }
  }
}

// ------------------------------------------------------------------ weathered limestone, tileable
export function limestone(S = 512, seed = 1) {
  const n1 = tnoise(seed), n2 = tnoise(seed + 7), n3 = tnoise(seed + 13), n4 = tnoise(seed + 21), r = rng(seed + 3);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S), rough = new Float32Array(S * S), tint = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const a = tfbm(n1, u, v, 4, 5), b = tfbm(n2, u, v, 32, 3), c = tfbm(n3, u, v, 6, 5);
    const rd = 1 - Math.abs(2 * tfbm(n4, u, v, 5, 5) - 1), crack = sstep(0.975, 0.998, rd) * 0.7;
    h[i] = a * 0.6 + b * 0.3 - crack * 0.6;
    const stain = sstep(0.6, 0.85, c);
    alb[i] = 0.86 + (a - 0.5) * 0.16 + (b - 0.5) * 0.1 - stain * 0.1 - crack * 0.15;
    tint[i] = stain;
    rough[i] = 0.8 + (b - 0.5) * 0.25 + crack * 0.15 - stain * 0.05;
  }
  pits(h, alb, S, S, r, 2200, 2.2, 0.45, 0.025);
  const map = texFrom(rgbPx(S, S, (i) => { const a = clamp(alb[i]), t = tint[i]; return [a * (1 - 0.1 * t), a * (0.965 - 0.08 * t), a * (0.92 - 0.04 * t)]; }), S, S, { srgb: true });
  return { map, normalMap: texFrom(normalPx(h, S, S, 5), S, S), roughnessMap: texFrom(greyPx(S, S, rough), S, S), h, alb, S };
}

// ------------------------------------------------------------------ cut-stone courses (walls, the gate's piers), tileable
// One tile is `m` metres square. Courses of uneven height, blocks of uneven length, recessed joints, worn arrises.
export function masonry(S = 1024, m = 8, seed = 5) {
  const r = rng(seed), lime = limestone(256, seed + 40), n = tnoise(seed + 2), ne = tnoise(seed + 9);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S), rough = new Float32Array(S * S);
  const id = new Float32Array(S * S), edge = new Float32Array(S * S);
  // courses
  const rows = []; let y = 0; while (y < S) { const hh = Math.round(S * (1.05 + r() * 0.85) / m); rows.push([y, Math.min(S, y + hh)]); y += hh; }
  if (rows.length > 1) { rows[rows.length - 1][1] = S; }
  rows.forEach(([y0, y1], ri) => {
    const cuts = []; let x = Math.floor(r() * S);
    const start = x; let acc = 0;
    while (acc < S) { const w = Math.round(S * (1.4 + r() * 2.4) / m); cuts.push((start + acc) % S); acc += w; }
    cuts.sort((a, b) => a - b);
    for (let k = 0; k < cuts.length; k++) {
      const a = cuts[k], b = k + 1 < cuts.length ? cuts[k + 1] : cuts[0] + S, tone = r(), bid = r();
      for (let yy = y0; yy < y1; yy++) for (let xx = a; xx < b; xx++) {
        const X = xx % S, i = yy * S + X;
        const dx = Math.min(xx - a, b - 1 - xx), dy = Math.min(yy - y0, y1 - 1 - yy);
        id[i] = tone + bid * 0.001; edge[i] = Math.min(dx, dy);
      }
    }
  });
  const L = lime.S;
  for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) {
    const i = yy * S + xx, u = xx / S, v = yy / S;
    const wob = tfbm(ne, u, v, 16, 3) * 6; // worn, irregular arrises
    const e = edge[i] - wob * 0.5, j = sstep(-0.5, 3.5, e);
    const li = ((yy * 2) % L) * L + ((xx * 2) % L);
    const big = tfbm(n, u, v, 3, 4);
    h[i] = j * 0.3 + lime.h[li] * 0.45 + (big - 0.5) * 0.3;
    const streak = sstep(0.52, 0.8, tfbm(n, u, v, 24, 4, 0.55, 2)) * sstep(0.2, 0.7, tfbm(ne, u, v, 4, 3)); // rain run-off
    alb[i] = (lime.alb[li] - 0.86) + 0.8 + (id[i] - 0.5) * 0.1 - (1 - j) * 0.1 + (big - 0.5) * 0.14 - streak * 0.26;
    rough[i] = 0.84 + (1 - j) * 0.1;
  }
  const map = texFrom(rgbPx(S, S, (i) => { const a = clamp(alb[i]); return [a, a * 0.955, a * 0.9]; }), S, S, { srgb: true });
  return { map, normalMap: texFrom(normalPx(h, S, S, 2.4), S, S), roughnessMap: texFrom(greyPx(S, S, rough), S, S) };
}

// ------------------------------------------------------------------ the terrace floor: packed earth and grit, worn slabs
// The real terrace is mostly hard, pale, dusty earth strewn with grit and limestone chips; where the old paving
// survives the slabs are uneven, rounded by wear, their joints silted up with soil and broken at the corners.
export function groundTex(S = 1024, seed = 11) {
  const r = rng(seed), n1 = tnoise(seed), n2 = tnoise(seed + 1), n3 = tnoise(seed + 2), n4 = tnoise(seed + 5), n5 = tnoise(seed + 8);
  const h = new Float32Array(S * S), R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), rough = new Float32Array(S * S);
  // slab cells on a jittered grid (about 1.4 m in a 14 m tile), looked up through a warped domain so joints wander
  const GC = 10, cells = []; for (let k = 0; k < GC * GC; k++) cells.push([0.2 + r() * 0.6, 0.2 + r() * 0.6, r()]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u0 = x / S, v0 = y / S, i = y * S + x;
    const wu = (tfbm(n5, u0, v0, 12, 2) - 0.5) * 0.035 + (n5(u0 * 48 + 7, v0 * 48, 48) - 0.5) * 0.005;
    const wv = (tfbm(n5, u0, v0 + 0.5, 12, 2) - 0.5) * 0.035 + (n5(u0 * 48, v0 * 48 + 11, 48) - 0.5) * 0.005;
    const u = u0 + wu, v = v0 + wv;
    let d1 = 9, d2 = 9, ct = 0;
    const ci = Math.floor(u * GC), cj = Math.floor(v * GC);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const I = ci + di, J = cj + dj, c = cells[(((J % GC) + GC) % GC) * GC + ((I % GC) + GC) % GC];
      const dx = u - (I + c[0]) / GC, dy = v - (J + c[1]) / GC, d = Math.sqrt(dx * dx + dy * dy);
      if (d < d1) { d2 = d1; d1 = d; ct = c[2]; } else if (d < d2) d2 = d;
    }
    const grain = tfbm(n2, u0, v0, 96, 2), big = tfbm(n3, u0, v0, 4, 3), mid = tfbm(n1, u0, v0, 16, 3);
    // a slab survives where the mask says so; its edge is worn back unevenly, so joints open and close
    const pave = sstep(0.55, 0.63, tfbm(n1, u0, v0, 3, 4) + (ct - 0.5) * 0.12);
    const wear = 0.004 + 0.012 * n4(u0 * 40, v0 * 40, 40) + (ct > 0.85 ? 0.01 : 0);
    const slab = pave * sstep(wear, wear + 0.004, (d2 - d1) * 0.5);
    // earth: pale warm dust, darker and browner in hollows
    let cr = 0.75 + (big - 0.5) * 0.1 + (mid - 0.5) * 0.07 + (grain - 0.5) * 0.08, cg = cr * 0.915, cb = cr * 0.81;
    const hollow = sstep(0.55, 0.75, mid) * 0.08; cr -= hollow; cg -= hollow * 1.05; cb -= hollow * 1.1;
    // slabs: grey limestone, each its own tone, darkened by lichen and dirt toward the joints
    const edge = sstep(0, 0.02, (d2 - d1) * 0.5 - wear);
    const sl = 0.7 + (ct - 0.5) * 0.08 + (grain - 0.5) * 0.12 + (mid - 0.5) * 0.08 - (1 - edge) * 0.06;
    const joint = pave * (1 - sstep(wear, wear + 0.006, (d2 - d1) * 0.5)) * 0.07; cr -= joint; cg -= joint; cb -= joint * 0.9;
    const sm = slab * 0.35; cr = cr * (1 - sm) + sl * sm; cg = cg * (1 - sm) + sl * 0.95 * sm; cb = cb * (1 - sm) + sl * 0.88 * sm;
    R[i] = cr; G[i] = cg; B[i] = cb;
    h[i] = slab * (0.1 + edge * 0.08) + grain * 0.3 + mid * 0.3;
    rough[i] = 0.96 - slab * 0.14;
  }
  // grit and limestone chips, a few larger stones with a shadow on one side
  for (let k = 0; k < 16000; k++) {
    const cx = r() * S, cy = r() * S, big = r() < 0.015, rad = big ? 1.8 + r() * 2.5 : 0.5 + Math.pow(r(), 3) * 1.2, tone = 0.7 + r() * 0.3, el = 0.6 + r() * 0.8;
    for (let y = Math.floor(cy - rad - 1); y <= cy + rad + 1; y++) for (let x = Math.floor(cx - rad * el - 1); x <= cx + rad * el + 1; x++) {
      const dx = (x - cx) / el, dy = y - cy, d = Math.hypot(dx, dy) / rad, i = ((y + S) % S) * S + (x + S) % S;
      if (d > 1.35) continue;
      if (d > 1) continue;
      const f = Math.sqrt(1 - d * d), m = Math.min(1, f * 2);
      h[i] += f * (big ? 0.35 : 0.12); R[i] = R[i] * (1 - m) + tone * 0.92 * m; G[i] = G[i] * (1 - m) + tone * 0.88 * m; B[i] = B[i] * (1 - m) + tone * 0.8 * m;
    }
  }
  const map = texFrom(rgbPx(S, S, (i) => [clamp(R[i]), clamp(G[i]), clamp(B[i])]), S, S, { srgb: true });
  return { map, normalMap: texFrom(normalPx(h, S, S, 1.6), S, S), roughnessMap: texFrom(greyPx(S, S, rough), S, S) };
}

// ------------------------------------------------------------------ a column shaft's skin: drums, run-off streaks, chips
// u goes round the shaft, v up it (0 at the foot, 1 at the top). joints: drum joints as fractions of the height.
export function shaftTex(joints, W = 512, H = 1024, seed = 17) {
  const r = rng(seed), n1 = tnoise(seed), n2 = tnoise(seed + 4), n3 = tnoise(seed + 8);
  const alb = new Float32Array(W * H), rough = new Float32Array(W * H);
  const drumTone = [0, ...joints].map(() => (r() - 0.5) * 0.12);
  for (let y = 0; y < H; y++) {
    const v = 1 - y / H; let d = 0; while (d < joints.length && joints[d] < v) d++; // canvas rows run down, v up
    for (let x = 0; x < W; x++) {
      const u = x / W, i = y * W + x;
      const streak = tfbm(n1, u, v, 24, 4, 0.55, 2);      // long vertical run-off streaks
      const blot = tfbm(n2, u, v, 6, 4, 0.5, 12);
      const fine = tfbm(n3, u, v, 64, 2, 0.5, 128);
      const s = sstep(0.55, 0.8, streak) * (0.4 + 0.6 * v); // darker toward the top, where water runs from
      let a = 0.9 + drumTone[d] + (fine - 0.5) * 0.1 - s * 0.22 - sstep(0.62, 0.8, blot) * 0.1 + (1 - v) * 0.02;
      // joints: a thin dark line, chipped here and there
      for (const j of joints) { const dj = Math.abs(v - j) * H; if (dj < 4) { const chip = sstep(0.55, 0.7, n2(u * 40, j * 50, 256)); a -= (1 - dj / 4) * (0.12 + chip * 0.3); } }
      alb[i] = a; rough[i] = 0.78 + s * 0.12 + (fine - 0.5) * 0.15;
    }
  }
  const map = texFrom(rgbPx(W, H, (i) => { const a = clamp(alb[i]); return [a, a * 0.955, a * 0.895]; }), W, H, { srgb: true });
  map.wrapT = ClampToEdgeWrapping;
  return { map, roughnessMap: texFrom(greyPx(W, H, rough), W, H) };
}

// ------------------------------------------------------------------ reliefs
// A height-field canvas: draw with white on black, blur to round the carving, read back, add erosion.
function reliefCanvas(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  return { c, g };
}
function readHeight(c, W, H, blur, seed, erosion = 0.12) {
  const c2 = document.createElement('canvas'); c2.width = W; c2.height = H;
  const g2 = c2.getContext('2d'); g2.filter = `blur(${blur}px)`; g2.drawImage(c, 0, 0);
  const a = g2.getImageData(0, 0, W, H).data, b = c.getContext('2d').getImageData(0, 0, W, H).data;
  const h = new Float32Array(W * H), n = tnoise(seed), n2 = tnoise(seed + 1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, sharp = b[i * 4] / 255, soft = a[i * 4] / 255;
    const ero = n(x / 23, y / 23, 256) * 0.6 + n2(x / 6, y / 6, 256) * 0.4;
    h[i] = soft * 0.55 + sharp * 0.45 - Math.max(0, ero - 0.62) * erosion * 4 * sharp;
  }
  return h;
}

// a figure in profile walking right, feet at (x, base), height hh. kind: guard, mede, bearer, susian
function figure(g, x, base, hh, kind, r) {
  const s = hh / 100; // drawn on a 100-unit-tall figure
  g.save(); g.translate(x, base); g.scale(s, s);
  const L = (v) => `rgb(${v},${v},${v})`;
  // robe or tunic
  g.fillStyle = L(170);
  g.beginPath();
  if (kind === 'mede') { g.moveTo(-9, -62); g.lineTo(10, -62); g.lineTo(13, -36); g.lineTo(-12, -36); g.closePath(); g.fill(); // tunic, then legs
    g.fillRect(-8, -36, 6, 34); g.fillRect(3, -36, 6, 34); }
  else { g.moveTo(-10, -64); g.lineTo(10, -64); g.lineTo(17, -2); g.lineTo(-15, -2); g.closePath(); g.fill(); }
  // feet
  g.fillStyle = L(160); g.fillRect(-12, -4, 12, 4); g.fillRect(4, -4, 14, 4);
  // pleats (raised lines)
  g.strokeStyle = L(215); g.lineWidth = 1.6;
  if (kind !== 'mede') for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-4 + k * 4, -40); g.lineTo(-10 + k * 7, -4); g.stroke(); }
  // head, beard, headgear
  g.fillStyle = L(200); g.beginPath(); g.ellipse(1, -72, 7, 8, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = L(185); g.beginPath(); g.moveTo(2, -70); g.lineTo(9, -66); g.lineTo(6, -58); g.lineTo(-1, -60); g.closePath(); g.fill();
  g.fillStyle = L(225);
  if (kind === 'guard') { g.fillRect(-7, -92, 15, 14); for (let k = 0; k < 4; k++) g.fillRect(-7 + k * 4, -94, 2, 3); }
  else if (kind === 'mede') { g.beginPath(); g.ellipse(0, -79, 9, 6, 0, Math.PI, 0); g.fill(); }
  else { g.beginPath(); g.ellipse(0, -79, 8, 5, 0, Math.PI, 0); g.fill(); g.fillRect(-8, -80, 16, 3); }
  // arms and what they carry
  g.strokeStyle = L(195); g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(2, -60); g.lineTo(12, -46); g.lineTo(20, -50); g.stroke();
  if (kind === 'guard') { g.lineWidth = 2.4; g.strokeStyle = L(230); g.beginPath(); g.moveTo(20, -96); g.lineTo(20, -2); g.stroke(); // spear
    g.fillStyle = L(150); g.beginPath(); g.ellipse(-12, -50, 6, 15, 0, 0, Math.PI * 2); g.fill(); } // shield / quiver on the back
  else if (kind === 'bearer') { g.fillStyle = L(240); g.beginPath(); g.ellipse(22, -55, 7, 9, 0, 0, Math.PI * 2); g.fill(); g.fillRect(19, -66, 6, 4); }
  else if (kind === 'susian') { g.fillStyle = L(230); g.fillRect(18, -64, 6, 20); }
  else { g.lineWidth = 3; g.strokeStyle = L(230); g.beginPath(); g.moveTo(20, -50); g.lineTo(28, -20); g.stroke(); }
  g.restore();
}
function rosettes(g, x0, x1, y, size, step) {
  for (let x = x0 + step / 2; x < x1; x += step) {
    g.fillStyle = 'rgb(150,150,150)'; g.beginPath(); g.arc(x, y, size, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgb(220,220,220)';
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * size * 0.55, y + Math.sin(a) * size * 0.55, size * 0.38, size * 0.14, a, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = 'rgb(240,240,240)'; g.beginPath(); g.arc(x, y, size * 0.2, 0, Math.PI * 2); g.fill();
  }
}
function cypressRelief(g, x, base, hh) {
  g.fillStyle = 'rgb(175,175,175)'; g.beginPath(); g.moveTo(x, base - hh); g.quadraticCurveTo(x + hh * 0.16, base - hh * 0.45, x + hh * 0.06, base); g.lineTo(x - hh * 0.06, base); g.quadraticCurveTo(x - hh * 0.16, base - hh * 0.45, x, base - hh); g.fill();
  g.strokeStyle = 'rgb(215,215,215)'; g.lineWidth = 1.5;
  for (let k = 1; k < 9; k++) { const yy = base - hh * k / 10, w = hh * 0.1 * Math.sin(Math.PI * (1 - k / 10)); g.beginPath(); g.moveTo(x - w, yy + 4); g.lineTo(x, yy); g.lineTo(x + w, yy + 4); g.stroke(); }
}
function lionBull(g, x, y, s, flip) { // the lion leaping on the bull's back, in a box of size s (bull facing away from the lion)
  g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.scale(s / 100, s / 100);
  g.fillStyle = 'rgb(175,175,175)';
  // bull: rearing, body to the right, head turned back
  g.beginPath(); g.ellipse(20, -30, 34, 16, -0.35, 0, Math.PI * 2); g.fill();
  g.fillRect(36, -40, 7, 38); g.fillRect(46, -46, 7, 30); // hind legs
  g.save(); g.translate(-8, -24); g.rotate(0.6); g.fillRect(0, 0, 7, 26); g.restore(); // front leg buckling
  g.beginPath(); g.ellipse(-12, -48, 10, 7, -0.9, 0, Math.PI * 2); g.fill(); // head
  g.fillStyle = 'rgb(215,215,215)'; g.fillRect(-20, -62, 3, 10); // horn
  // lion: on the bull's haunch, claws in
  g.fillStyle = 'rgb(205,205,205)';
  g.beginPath(); g.ellipse(48, -60, 26, 11, 0.6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(30, -50, 12, 12, 0, 0, Math.PI * 2); g.fill(); // mane
  g.fillStyle = 'rgb(235,235,235)'; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; g.beginPath(); g.arc(30 + Math.cos(a) * 9, -50 + Math.sin(a) * 9, 3, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = 'rgb(205,205,205)'; g.fillRect(62, -60, 6, 28); g.fillRect(70, -74, 6, 22); // lion legs
  g.restore();
}

// The long facade of the Apadana: three registers of processions between bands of rosettes, cypresses between the
// delegations. One texture spans `metres` of wall, 2.6 m tall.
export function processionTex(W = 4096, H = 512, metres = 26, seed = 31) {
  const r = rng(seed), { c, g } = reliefCanvas(W, H);
  const pxm = W / metres;
  // frame bands
  g.fillStyle = 'rgb(90,90,90)'; g.fillRect(0, 0, W, H * 0.05); g.fillRect(0, H * 0.95, W, H * 0.05);
  const regs = 3, top = H * 0.07, regH = (H * 0.86) / regs;
  const kinds = ['guard', 'mede', 'bearer', 'susian'];
  for (let k = 0; k < regs; k++) {
    const y0 = top + k * regH, base = y0 + regH - H * 0.045;
    rosettes(g, 0, W, y0 + regH - H * 0.02, H * 0.016, H * 0.045);
    let x = r() * 40;
    while (x < W - 30) {
      // a delegation: 4-7 figures, then a cypress
      const kind = kinds[Math.floor(r() * kinds.length)], n = 4 + Math.floor(r() * 4);
      for (let f = 0; f < n && x < W - 30; f++) { figure(g, x, base, regH * 0.8, kind, r); x += pxm * (0.62 + r() * 0.12); }
      if (x < W - 40) { cypressRelief(g, x + pxm * 0.1, base, regH * 0.82); x += pxm * 0.7; }
    }
  }
  const h = readHeight(c, W, H, 2.2, seed + 3, 0.18);
  // fine stone grain in the field
  const n = tnoise(seed + 9);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) h[y * W + x] += (n(x / 3, y / 3, 256) - 0.5) * 0.05;
  return { normalMap: texFrom(normalPx(h, W, H, 9, false), W, H), ao: h };
}

// The sloping parapet of a flight: soldiers climbing, one step up per figure, and the lion-and-bull triangle.
export function stairTex(W = 2048, H = 512, seed = 47) {
  const r = rng(seed), { c, g } = reliefCanvas(W, H);
  // guards climbing up to the right, on a sloping ground line from (0, H) to (W*0.62, H*0.35)
  const slope = (H * 0.62) / (W * 0.62);
  for (let x = 30; x < W * 0.6; x += 70) figure(g, x, H * 0.98 - x * slope, H * 0.24, 'guard', r);
  lionBull(g, W * 0.78, H * 0.86, H * 0.55, false);
  rosettes(g, 0, W, H * 0.97, H * 0.02, H * 0.06);
  const h = readHeight(c, W, H, 2.2, seed + 1, 0.2);
  return { normalMap: texFrom(normalPx(h, W, H, 9, false), W, H) };
}

// A doorway jamb's inner face: the king walking out, an attendant holding the parasol over him behind.
export function jambTex(W = 256, H = 1024, seed = 53) {
  const r = rng(seed), { c, g } = reliefCanvas(W, H);
  g.fillStyle = 'rgb(60,60,60)'; g.fillRect(0, 0, W, H * 0.03); g.fillRect(0, H * 0.97, W, H * 0.03);
  figure(g, W * 0.52, H * 0.95, H * 0.55, 'bearer', r);          // the king, larger
  figure(g, W * 0.2, H * 0.95, H * 0.38, 'mede', r);             // the attendant behind
  g.strokeStyle = 'rgb(210,210,210)'; g.lineWidth = 5; g.beginPath(); g.moveTo(W * 0.3, H * 0.62); g.lineTo(W * 0.4, H * 0.3); g.stroke(); // parasol pole
  g.fillStyle = 'rgb(200,200,200)'; g.beginPath(); g.ellipse(W * 0.48, H * 0.3, W * 0.34, H * 0.035, 0, Math.PI, 0); g.fill(); // parasol
  // winged disc above
  g.fillStyle = 'rgb(190,190,190)'; g.beginPath(); g.ellipse(W * 0.5, H * 0.12, W * 0.42, H * 0.022, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(W * 0.5, H * 0.12, W * 0.07, 0, Math.PI * 2); g.fill();
  const h = readHeight(c, W, H, 1.6, seed + 1, 0.2);
  return { normalMap: texFrom(normalPx(h, W, H, 7, false), W, H) };
}

// Feathers for the lamassu's wings and curls for its beard and the bulls' chests.
export function featherTex(W = 512, H = 512, seed = 61) {
  const { c, g } = reliefCanvas(W, H);
  const rowsN = 9;
  for (let k = 0; k < rowsN; k++) {
    const y = H * (k + 0.5) / rowsN, len = k < 3 ? W * 0.08 : W * 0.5 / (1 + (rowsN - k) * 0.12);
    for (let x = (k % 2) * 8; x < W; x += k < 3 ? 22 : 16) {
      g.fillStyle = `rgb(${150 + (k % 2) * 40},${150 + (k % 2) * 40},${150 + (k % 2) * 40})`;
      g.beginPath(); g.ellipse(x, y, 7, k < 3 ? 12 : H / rowsN * 0.55, 0, 0, Math.PI * 2); g.fill();
    }
  }
  const h = readHeight(c, W, H, 1.5, seed, 0.25);
  const t = texFrom(normalPx(h, W, H, 6, true), W, H); return { normalMap: t };
}

// ------------------------------------------------------------------ mountain rock: bedded limestone, tileable; v runs up the strata
// Thick beds that weather back into ledges and steps, thin shaly partings between them, a few joints, a crust of
// darker weathering on the faces, pale dust on the treads, and a sprinkle of dark shrubs (Astragalus, almond scrub).
export function rockTex(S = 512, seed = 71) {
  const r = rng(seed), n1 = tnoise(seed), n2 = tnoise(seed + 1), n3 = tnoise(seed + 2), n4 = tnoise(seed + 3);
  const h = new Float32Array(S * S), R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const warp = (tfbm(n1, u, v, 3, 3) - 0.5) * 0.06;
    const bedV = (v + warp) * 7, bi = Math.floor(bedV), bed = bedV - bi;     // 7 beds per tile
    const thick = 0.55 + 0.35 * n1(bi * 3.7, 5.5, 256);                      // the cliff part of each bed; the rest a sloping tread
    const face = bed < thick ? 1 : 0, tread = face ? 0 : (bed - thick) / (1 - thick);
    const joints = 1 - Math.abs(2 * tfbm(n2, u, v, 10, 2, 0.5, 2) - 1), jc = sstep(0.95, 0.99, joints) * face;
    const grain = tfbm(n3, u, v, 32, 2), blot = tfbm(n4, u, v, 5, 3);
    h[i] = face ? bed / thick * 0.15 + (grain - 0.5) * 0.12 - jc * 0.25 : 0.15 + tread * 0.6 + (grain - 0.5) * 0.06;
    const bedTone = n1(bi * 3.7 + 11, 1.5, 256);
    let a = 0.66 + (bedTone - 0.5) * 0.16 + (grain - 0.5) * 0.08 - jc * 0.12;
    a += face ? -0.05 - 0.07 * sstep(0.45, 0.8, blot) : 0.06;                   // darker crusted faces, paler dusty treads
    R[i] = a; G[i] = a * 0.93; B[i] = a * 0.85;
  }
  // scrub: small dark rounded bushes, mostly on the treads
  for (let k = 0; k < 0; k++) {
    const cx = r() * S, cy = r() * S, rad = 1.2 + r() * 2.6, t = 0.25 + r() * 0.12;
    for (let y = Math.floor(cy - rad); y <= cy + rad; y++) for (let x = Math.floor(cx - rad); x <= cx + rad; x++) {
      const d = Math.hypot(x - cx, y - cy) / rad; if (d > 1) continue;
      const i = ((y + S) % S) * S + (x + S) % S, m = (1 - d * d) * 0.85;
      R[i] = R[i] * (1 - m) + t * 0.95 * m; G[i] = G[i] * (1 - m) + t * 0.95 * m; B[i] = B[i] * (1 - m) + t * 0.75 * m; h[i] += m * 0.25;
    }
  }
  const map = texFrom(rgbPx(S, S, (i) => [clamp(R[i]), clamp(G[i]), clamp(B[i])]), S, S, { srgb: true });
  return { map, normalMap: texFrom(normalPx(h, S, S, 3), S, S) };
}

// ------------------------------------------------------------------ plant cards: a dry grass tuft (left) and a grey
// wormwood shrub (right), drawn as many fine strokes with alpha. The cards are crossed in 3D by the scene.
export function plantTex(seed = 81) {
  const W = 1024, H = 512, r = rng(seed), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.lineCap = 'round';
  // the grass: fine blades fanning from one root, bleached straw with greyer bases, a few seed stalks with heads
  const cx = 256, by = H - 6;
  for (let k = 0; k < 260; k++) { // a low fountain of fine blades, the outer ones arching over toward the ground
    const a = (r() - 0.5) * 2.6 * (0.3 + r() * 0.7), len = H * (0.3 + Math.pow(r(), 1.2) * 0.5), bend = a * (0.9 + r() * 0.6);
    const x0 = cx + (r() - 0.5) * 50, tone = 165 + r() * 70, w = 0.9 + r() * 1.6;
    const gr = g.createLinearGradient(0, by, 0, by - len);
    gr.addColorStop(0, `rgb(${tone * 0.7 | 0},${tone * 0.66 | 0},${tone * 0.52 | 0})`);
    gr.addColorStop(0.35, `rgb(${tone * 0.95 | 0},${tone * 0.86 | 0},${tone * 0.62 | 0})`);
    gr.addColorStop(1, `rgb(${tone | 0},${tone * 0.93 | 0},${tone * 0.74 | 0})`);
    g.strokeStyle = gr; g.lineWidth = w;
    const ex = x0 + Math.sin(a) * len, ey = by - Math.cos(a) * len * (1 - Math.abs(bend) * 0.25);
    g.beginPath(); g.moveTo(x0, by); g.quadraticCurveTo(x0 + Math.sin(a * 0.5) * len * 0.5, by - len * 0.55, ex + bend * len * 0.25, ey + Math.abs(bend) * len * 0.2); g.stroke();
  }
  for (let k = 0; k < 5; k++) { // seed stalks: thin, taller, a loose pale head
    const a = (r() - 0.5) * 0.7, len = H * (0.75 + r() * 0.2), x0 = cx + (r() - 0.5) * 20, ex = x0 + Math.sin(a) * len, ey = by - Math.cos(a) * len;
    g.strokeStyle = 'rgb(205,190,150)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x0, by); g.quadraticCurveTo(x0 + Math.sin(a) * len * 0.3, by - len * 0.6, ex, ey); g.stroke();
    for (let q = 0; q < 14; q++) { const t = q / 14, px = ex - Math.sin(a) * t * 60, py = ey + Math.cos(a) * t * 60; g.fillStyle = `rgba(220,205,165,0.9)`; g.beginPath(); g.ellipse(px + (r() - 0.5) * 8, py, 2, 5, a + (r() - 0.5), 0, 6.3); g.fill(); }
  }
  // the shrub: a dome of grey-green twigs with dry tips, a dark woody base
  const sx = 768;
  for (let k = 0; k < 60; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.2, len = H * 0.45 * (0.4 + r() * 0.6); g.strokeStyle = 'rgb(70,58,44)'; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(sx + (r() - 0.5) * 30, by); g.lineTo(sx + Math.cos(a) * len * 0.7, by + Math.sin(a) * len); g.stroke(); }
  for (let k = 0; k < 900; k++) {
    const t = Math.pow(r(), 0.6), ang = -Math.PI / 2 + (r() - 0.5) * 2.6 * (0.6 + t * 0.4), len = H * 0.85 * t;
    const x0 = sx + (r() - 0.5) * 60, ex = x0 + Math.cos(ang) * len * 0.75, ey = by + Math.sin(ang) * len * (0.75 - 0.15 * Math.abs(Math.cos(ang)));
    const leaf = r() < 0.75, tone = 120 + r() * 70;
    g.strokeStyle = leaf ? `rgb(${tone * 0.8 | 0},${tone * 0.86 | 0},${tone * 0.72 | 0})` : `rgb(${tone * 0.9 | 0},${tone * 0.8 | 0},${tone * 0.6 | 0})`;
    g.lineWidth = leaf ? 2.4 + r() * 2.5 : 1.2;
    g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + (r() - 0.5) * 14, ey - 6 - r() * 12); g.stroke();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.minFilter = LinearMipmapLinearFilter;
  return t;
}
