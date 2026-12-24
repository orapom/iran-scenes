// The paint on the reliefs as built (the complete state only). Each figure is made of parts (relief-people.js, relief-dress.js, relief-royal.js,
// relief-beasts.js), and each part's operations carry an `ink`: robe, sleeve, skin, beard, shoe... Here a figure is laid out once more, flat, part over part, and
// its inks become pigments in a colour atlas that lies over the height atlas of the same carved faces; the stone's shader mixes it in (PAINT_GLSL).
// What is attested and what is our judgement: places/persepolis-site/NOTES.md "Paint, furniture and people". In short: the ground of the Apadana's and the
// Tachara's stair fronts Egyptian blue, the king's robe red with a blue hem, his shoes and beard blue, his attendants' shoes red (attested); the guards'
// robes yellow and white with bands of triangles (after Susa's glazed bricks); the rest a guess, kept paler.
// Mineral colours in a thin coat: matt, uneven, the stone's grain under them. The ruin of today never sees this file's texture.
import { DataTexture, RGBAFormat, RGFormat, NearestFilter, UnsignedByteType, SRGBColorSpace, LinearFilter, LinearMipmapLinearFilter, ClampToEdgeWrapping, RepeatWrapping } from 'three';

// sRGB; the names are the pigments found on the site or their nearest
export const PIG = {
  blue: [82, 114, 154], deep: [48, 66, 98], red: [152, 64, 50], ochre: [146, 90, 64], yellow: [196, 160, 98], white: [224, 214, 190], cream: [206, 190, 156],
  green: [86, 112, 84], moss: [66, 92, 70], brown: [112, 76, 52], dark: [50, 45, 48], skin: [170, 118, 84], gold: [202, 162, 88], grey: [150, 146, 136], pale: [176, 168, 150],
};
// the dress of the men, picked by the figure's number: [robe or tunic, its border, sleeve lining and fan, trousers, shoes]
const ROBES = [['yellow', 'blue', 'white', 'ochre', 'yellow'], ['white', 'red', 'yellow', 'blue', 'ochre'], ['yellow', 'red', 'cream', 'blue', 'blue'], ['cream', 'blue', 'white', 'red', 'yellow'], ['ochre', 'white', 'cream', 'green', 'yellow']];
const TUNICS = [['red', 'white', 'red', 'yellow', 'blue'], ['yellow', 'red', 'yellow', 'blue', 'brown'], ['green', 'white', 'green', 'cream', 'red'], ['cream', 'blue', 'cream', 'red', 'brown'], ['blue', 'yellow', 'blue', 'cream', 'yellow']];
const HORSES = ['white', 'brown', 'dark', 'cream', 'ochre'];
const mod = (a, n) => ((a % n) + n) % n;

// ------------------------------------------------------------------ a figure laid flat: an ink number for every cell (cells three times finer than the atlas')
const INKS = ['', 'robe', 'border', 'fan', 'sleeve', 'skin', 'beard', 'hair', 'hat', 'crown', 'shoe', 'legs', 'tunic', 'belt', 'leather', 'wood', 'metal', 'coat', 'cloth', 'held', 'shield', 'beast', 'mane', 'horn', 'feather', 'leaf', 'eye', 'band', 'ring', 'ox', 'oxmane', 'white', 'iris'];
const NO = Object.fromEntries(INKS.map((n, i) => [n, i]));
// the profile head's fields, in its own millimetres (y down): the very curves the head is carved by (apadana-head.js), so that paint and carving meet
const run = (...P) => { let [x, y] = P[0]; const o = [[x, y]]; for (const [a, b, c, d] of P.slice(1)) { if (c === undefined) o.push([a, b]); else for (let i = 1; i <= 8; i++) { const t = i / 8, s = 1 - t; o.push([x * s * s + 2 * a * s * t + c * t * t, y * s * s + 2 * b * s * t + d * t * t]); } [x, y] = o[o.length - 1]; } return o; };
const lids = (g) => { const U = [], L = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = 150 + 33 * u, arch = 4 * u * (1 - u), m = 140 - 2.5 * u; U.push([x + (u - 0.5) * g, m - 4.8 * arch - g]); L.unshift([x + (u - 0.5) * g, m + 6.8 * arch + g * 0.45]); } return [...U, ...L]; }, disc = (x, y, r) => Array.from({ length: 16 }, (_, i) => [x + r * Math.cos(i * Math.PI / 8), y + r * Math.sin(i * Math.PI / 8)]);
const HEAD = {
  skull: [[46, 116], [44, 70], [80, 54], [120, 54], [178, 60], [192, 90], [190, 108], [120, 122]], fringe: run([45, 104], [187, 83], [195, 103], [171, 111, 143, 120], [36, 151]), locks: run([21, 145], [49, 127, 86, 121], [146, 105], [135, 127, 120, 151], [91, 203, 67, 205], [23, 207, 21, 145]),
  face: run([91, 111], [186, 86], [196, 99, 196, 121], [198, 126, 196, 132], [195, 136, 196, 142], [205, 166], [207, 171, 203, 174], [197, 173, 196, 175], [195, 178, 198, 181], [200, 183, 197, 184.3], [199, 188, 196, 190], [195, 193, 197, 201], [156, 213], [95, 170]),
  beard: run([108, 163], [122, 138], [141, 167, 174, 175], [189, 188], [196, 196], [200, 239], [169, 236, 142, 225], [105, 211, 105, 180]), lash: run([186, 169], [181, 173, 181, 178], [180, 185, 175, 183], [170, 181, 173, 176], [176, 170, 186, 169]),
  lip: run([183, 183.2], [188, 179.4, 197, 181], [198, 184], [196, 188.6, 191, 188.6], [184, 187, 183, 183.2]), brow: [...run([139, 134.6], [158, 121.4, 178, 121.8], [187, 121.4, 194, 129]), ...run([194, 131], [187, 125, 178, 125.4], [158, 125, 139, 134.6])], lid: lids(2.1), white: lids(-0.2), iris: disc(169.5, 139.6, 4.9), pupil: disc(170, 139.6, 2.3),
  fluted: [[42, 112], [120, 102], [190, 90], [212, -24], [10, -24]], cap: run([36, 114], [38, 58, 80, 34], [120, 16, 164, 31], [202, 52, 198, 88], [194, 97], [120, 105, 36, 114]), band: [[42, 113], [118, 104], [191, 90], [190, 80], [118, 95], [42, 104]],
};
function layFlat(sol, st) {
  const [x0, y0, x1, y1] = sol.box, nx = Math.ceil((x1 - x0) / st), ny = Math.ceil((y1 - y0) / st), A = new Uint8Array(nx * ny);
  const poly = (p, k) => {
    let a = 1e9, b = -1e9; for (const [, y] of p) { a = Math.min(a, y); b = Math.max(b, y); }
    for (let j = Math.max(0, Math.floor((a - y0) / st)); j < Math.min(ny, Math.ceil((b - y0) / st)); j++) { const y = y0 + (j + 0.5) * st, r = []; for (let i = 0, q = p.length - 1; i < p.length; q = i++) if ((p[i][1] > y) !== (p[q][1] > y)) r.push((p[q][0] - p[i][0]) * (y - p[i][1]) / (p[q][1] - p[i][1]) + p[i][0]);
      r.sort((u, v) => u - v); for (let i = 0; i + 1 < r.length; i += 2) A.fill(k, j * nx + Math.min(nx, Math.max(0, Math.round((r[i] - x0) / st))), j * nx + Math.min(nx, Math.max(0, Math.round((r[i + 1] - x0) / st)))); }
  };
  const cap = (a, b, ra, rb, k) => { const R = Math.max(ra, rb), ex = b[0] - a[0], ey = b[1] - a[1], l2 = ex * ex + ey * ey + 1e-12;
    for (let j = Math.max(0, Math.floor((Math.min(a[1], b[1]) - R - y0) / st)); j < Math.min(ny, Math.ceil((Math.max(a[1], b[1]) + R - y0) / st)); j++) for (let i = Math.max(0, Math.floor((Math.min(a[0], b[0]) - R - x0) / st)); i < Math.min(nx, Math.ceil((Math.max(a[0], b[0]) + R - x0) / st)); i++) {
      const u = x0 + (i + 0.5) * st - a[0], v = y0 + (j + 0.5) * st - a[1], t = Math.min(1, Math.max(0, (u * ex + v * ey) / l2)); if (Math.hypot(u - ex * t, v - ey * t) < ra + (rb - ra) * t) A[j * nx + i] = k; } };
  const base = sol.ink || 'held', num = (o) => NO[o.ink] || NO[base];
  const ops = (L) => { for (const o of L || []) { if (o.o === 'm') poly(o.p, num(o)); else if (o.o === 'l') for (let i = 1; i < o.p.length; i++) cap(o.p[i - 1], o.p[i], o.r[i - 1], o.r[i], num(o)); else if (o.o === 's' || o.o === 'u') { const k = o.ink || base; if (k === 'beast') poly(o.p, NO.mane); else if (k === 'ox') poly(o.p, NO.oxmane); } } };
  const solids = (L) => { for (const p of L || []) { const k = p.ink ? NO[p.ink] : sol.inkAt ? NO[sol.inkAt(p)] : NO[base]; if (p.t === 'poly') poly(p.poly, k); else if (p.t === 'cap') cap(p.a, p.b, p.ra, p.rb, k); else if (p.t === 'ell') poly(Array.from({ length: 20 }, (_, i) => [p.c[0] + Math.cos(i * 0.31416) * p.r[0], p.c[1] + Math.sin(i * 0.31416) * p.r[1]]), k); } };
  ops(sol.R?.ops); solids((sol.L || []).filter((p) => p.t !== 'hf'));
  for (const h of (sol.L || []).filter((p) => p.t === 'hf')) { const at = (n) => HEAD[n].map(([x, y]) => [h.ox + x * h.s, h.oy - y * h.s]), c = h.v?.crown, go = (n, k) => poly(at(n), NO[k]);
    const hair = h.v?.hair !== false; if (hair && c !== 'fluted' && c !== 'cap') go('skull', 'hair'); go('face', 'skin'); if (h.v?.beard !== false) { go('beard', 'beard'); go('lash', 'beard'); } go('lip', 'band'); if (hair) { go('fringe', 'hair'); go('locks', 'hair'); }
    go('brow', 'eye'); go('lid', 'eye'); go('white', 'white'); go('iris', 'iris'); go('pupil', 'eye'); if (c === 'fluted') go('fluted', 'hat'); else if (c === 'cap') go('cap', 'hat'); else if (c === 'band') go('band', 'metal'); }
  ops(sol.R?.over);
  return { A, nx, ny, x0, y0 };
}

// ------------------------------------------------------------------ the colour of an ink at a place on the figure
// who: 'king' | 'royal' (his people) | 'guard' | 'mede' | 'man' | 'beast'; n its number; (x, y) in the figure's metres, big: large enough for a pattern
function tint(ink, who, n, x, y, big, hat) {
  const king = who === 'king', med = who === 'mede', S = med ? TUNICS[mod(n * 7 + 1, 5)] : ROBES[who === 'guard' ? mod(n, 3) : mod(n * 3, 5)], T = TUNICS[mod(n * 5 + 2, 5)];
  switch (INKS[ink]) {
    case 'robe': case 'sleeve': case 'border': {
      const main = king ? 'red' : S[0], edge = king ? 'blue' : S[1], hem = 0.084 + 0.044 * Math.max(0, 1 - Math.abs(x - 0.002) / 0.075);
      if (INKS[ink] === 'robe' && y < hem) return y > hem - 0.007 ? 'white' : mod(Math.floor(x / 0.0125 + (y - hem) * 60 * (mod(Math.floor(x / 0.0125), 2) ? 1 : -1)), 2) ? edge : king ? 'red' : main;
      if (big) { const g = 0.05, j = Math.floor(y / g), u = mod(x + (mod(j, 2) ? g / 2 : 0), g) - g / 2, v = mod(y, g) - g / 2, r = Math.hypot(u, v); if (r < 0.0125) return r < 0.0045 ? 'yellow' : r < 0.0095 ? edge : 'white'; }
      return main;
    }
    case 'fan': return king ? 'blue' : S[2];
    case 'skin': return 'skin';
    case 'beard': case 'hair': return king ? 'blue' : who === 'royal' ? 'deep' : 'dark';
    case 'hat': return hat === 'cap' ? ['brown', 'ochre', 'cream'][mod(n, 3)] : king ? 'gold' : who === 'guard' || who === 'royal' ? ['yellow', 'white'][mod(n >> 1, 2)] : ['cream', 'yellow', 'ochre'][mod(n, 3)];
    case 'crown': return 'gold';
    case 'shoe': return king ? 'blue' : who === 'royal' ? 'red' : (med ? T : S)[4];
    case 'legs': return T[3]; case 'tunic': return y < 0.3 && y > 0.285 ? T[1] : T[0]; case 'belt': return T[1] === 'white' ? 'yellow' : 'white';
    case 'leather': return mod(Math.floor(y / 0.03), 5) === 0 ? 'yellow' : 'ochre'; case 'wood': return 'brown'; case 'metal': return 'gold';
    case 'coat': return T[1]; case 'cloth': return mod(Math.floor(y / 0.022), 3) ? 'cream' : 'red'; case 'held': return ['cream', 'yellow'][mod(n, 2)];
    case 'shield': return mod(Math.floor(x / 0.0196 + 0.6), 2) ? 'yellow' : 'cream';
    case 'beast': return who === 'horse' ? HORSES[mod(n, 5)] : who === 'bull' ? 'white' : who === 'ram' ? 'cream' : who === 'camel' ? 'ochre' : who === 'griffin' ? 'cream' : 'yellow';
    case 'mane': return who === 'bull' ? 'blue' : who === 'ram' ? 'white' : who === 'camel' ? 'brown' : who === 'griffin' ? 'green' : 'ochre';
    case 'ox': return 'white'; case 'oxmane': return 'blue'; case 'horn': return 'grey';
    case 'feather': { const Y = who === 'lion' ? y + 0.28 : y < 0.15 ? y * 1.1 + 0.65 : y, row = Y > 0.7 ? 0 : Y > 0.6 ? 1 : 2, f = mod(Math.abs(x), 0.05) / 0.05; return f < 0.14 ? 'white' : f > 0.36 && f < 0.7 && mod(y, 0.1) < 0.045 ? ['deep', 'deep', 'red'][row] : ['blue', 'red', 'green'][row]; }
    case 'leaf': return mod(y + Math.abs(x) * -0.45, 0.034) < 0.013 ? 'moss' : 'green'; case 'eye': return 'dark'; case 'white': return 'white'; case 'iris': return 'brown'; case 'band': return 'red'; case 'ring': return 'yellow';
  }
  return 'cream';
}
// inks whose colour changes from place to place within the part
const FIGURED = new Set(['robe', 'sleeve', 'border', 'tunic', 'leather', 'cloth', 'shield', 'feather', 'leaf'].map((k) => NO[k]));

// ------------------------------------------------------------------ the atlas: MX x MY metres, y from the top as the height atlases have it.
// Close by, a cell holds not a colour but the two pigments that share it and how much is the first one's (16 bits: 5 + 5 + 6); the shader finds the line between two pigments inside the cell, so an edge stays
// a clean line at arm's length. Farther off a plain picture of half the fineness, with its smaller copies.
const NAMES = [...Object.keys(PIG), 'cream5', 'red7'], IDX = Object.fromEntries(NAMES.map((n, i) => [n, i])), NONE = 31, PAL = (() => { const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, A = new Float32Array(128); NAMES.forEach((n, i) => { const c = PIG[n.replace(/\d/, '')]; for (let q = 0; q < 3; q++) A[i * 4 + q] = lin(c[q]); A[i * 4 + 3] = n === 'cream5' ? 0.5 : n === 'red7' ? 0.7 : n === 'skin' ? 0.8 : 0.9; }); return A; })();
const blank = (() => { const t = new DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; })(), blank2 = (() => { const t = new DataTexture(new Uint8Array([255, 3]), 1, 1, RGFormat); t.needsUpdate = true; return t; })();
export const paper = { small: typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 600 };   // a phone: a coarser picture (a worker is told, it has no window)
// the cell of up to nine pigments (indices, n of them): the two commonest
const CNT = new Uint8Array(32), SUB = new Uint8Array(9);
const pack = (n) => { if (!n) return 0xffff; let a = SUB[0], b = NONE; for (let i = 0; i < n; i++) CNT[SUB[i]]++; for (let i = 0; i < n; i++) if (CNT[SUB[i]] > CNT[a]) a = SUB[i]; for (let i = 0; i < n; i++) if (SUB[i] !== a && (b === NONE || CNT[SUB[i]] > CNT[b])) b = SUB[i]; const w = b === NONE ? 63 : Math.round(63 * CNT[a] / (CNT[a] + CNT[b])); for (let i = 0; i < n; i++) CNT[SUB[i]] = 0; return a | b << 5 | w << 10; };
export class Paint {
  // ground: [pigment, how much of it covers the stone] where nothing else is said
  constructor(MX, MY, { ground = ['blue', 0.9], wrap = false } = {}) { Object.assign(this, { MX, MY, wrap, base: ground, on: false }); this.u = { pTex: { value: blank }, pGnd: { value: blank }, pInk: { value: blank2 }, pPal: { value: PAL } }; this.flat = new Map(); }
  begin() {
    if (this.on) return this; this.on = true; const P = this.P = paper.small ? 120 : 256; this.W = Math.round(this.MX * P); this.H = Math.round(this.MY * P); this.D = new Uint16Array(this.W * this.H).fill(0xffff);
    this.gw = this.MX * 32 | 0; this.gh = Math.round(this.MY * 32); this.G = new Uint8Array(this.gw * this.gh * 4); this.ground(0, this.MX, 0, this.MY, ...this.base); return this;
  }
  // the colour of the ground between the figures, over a rectangle
  ground(x0, x1, y0, y1, pig, k) { const c = PIG[pig], q = 32; for (let j = Math.max(0, Math.round(y0 * q)); j < Math.min(this.gh, Math.round(y1 * q)); j++) for (let i = Math.max(0, Math.round(x0 * q)); i < Math.min(this.gw, Math.round(x1 * q)); i++) { const o = ((this.gh - 1 - j) * this.gw + i) * 4; this.G[o] = c[0]; this.G[o + 1] = c[1]; this.G[o + 2] = c[2]; this.G[o + 3] = k * 255; } return this; }
  at(i, j) { if (j < 0 || j >= this.H) return -1; if (this.wrap) i = mod(i, this.W); else if (i < 0 || i >= this.W) return -1; return (this.H - 1 - j) * this.W + i; }
  // what stands proud over a rectangle: f(x, y) -> pigment or [pigment, k] or null
  area(x0, x1, y0, y1, f) { const P = this.P; for (let j = Math.round(y0 * P); j < y1 * P; j++) for (let i = Math.round(x0 * P); i < x1 * P; i++) { let n = 0; for (let q = 0; q < 4; q++) { let v = f((i + 0.25 + 0.5 * (q & 1)) / P, (j + 0.25 + 0.5 * (q >> 1)) / P); if (!v) continue; if (Array.isArray(v)) v = v[1] < 0.6 ? 'cream5' : v[1] < 0.8 ? 'red7' : v[0]; SUB[n++] = IDX[v]; } if (!n) continue; const o = this.at(i, j); if (o >= 0) this.D[o] = pack(n); } return this; }
  // a band of rosettes, n of them between two fillets, along x or (up) along y: white petals round a yellow heart on blue, the fillets red (after the Treasury's painted frames)
  band(x0, x1, y0, y1, n, up = false) { const L = up ? y1 - y0 : x1 - x0, h = up ? x1 - x0 : y1 - y0, p = L / n; this.ground(x0, x1, y0, y1, 'blue', 0.92); return this.area(x0, x1, y0, y1, (u, v) => { const a = up ? v - y0 : u - x0, c = Math.abs((up ? u - x0 : v - y0) - h / 2); if (c > h / 2 - h * 0.1) return 'red'; return Math.hypot(mod(a, p) - p / 2, c) < h * 0.115 ? 'yellow' : 'white'; }); }
  // palms side by side: trunks in scales of three colours, green heads with a red heart; n of them over x0..x1, the head hh high
  palms(x0, x1, y0, y1, n, hh) { const p = (x1 - x0) / n; return this.area(x0, x1, y0, y1, (u, v) => { const y = y1 - v, d = Math.hypot(mod(u - x0, p) - p / 2, y - (y1 - y0 - hh)); if (y > y1 - y0 - hh - p * 0.1) return d < p * 0.2 ? 'red' : 'green'; return ['yellow', 'red', 'yellow', 'blue'][mod(Math.floor(y / (p * 0.55)), 4)]; }); }
  // a figure: sol its parts, at { x, foot, d (the way it faces), s, n (its number), who } kept inside clip [x0, x1, y0, y1]
  fig(key, sol, { x, foot, d, s, n = 0, who = 'man', hat = null }, clip) {
    const P = this.P, st = 1 / (P * s), k = key + ':' + s; let F = this.flat.get(k); if (!F) { F = layFlat(sol, st / 3); this.flat.set(k, F); }
    const nx = Math.floor(F.nx / 3), ny = Math.floor(F.ny / 3), V = new Uint16Array(nx * ny).fill(0xffff), ox = x * P + d * F.x0 * s * P, oy = foot * P - F.y0 * s * P, big = s > 1.5 || key === 'throned', a = clip.map((v) => v * P), A = F.A, one = new Int8Array(64).fill(-1), t = (id, i, j) => { if (!FIGURED.has(id)) { if (one[id] < 0) one[id] = IDX[tint(id, who, n, 0, 0.5, big, hat)]; return one[id]; } return IDX[tint(id, who, n, F.x0 + (i + 0.5) * st / 3, F.y0 + (j + 0.5) * st / 3, big, hat)]; };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0; for (let q = 0; q < 3; q++) { const o = (j * 3 + q) * F.nx + i * 3; for (let p = 0; p < 3; p++) { const id = A[o + p]; if (id) SUB[m++] = t(id, i * 3 + p, j * 3 + q); } } if (m) V[j * nx + i] = pack(m); }
    // the rim: two cells beyond, in the colour next to them, so the blended edge keeps the figure's own
    let E = V; for (let r = 0; r < 2; r++) { const B = E; E = B.slice(); for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = j * nx + i; if (B[q] === 0xffff) { for (const e of [1, -1, nx, -nx]) if (B[q + e] !== 0xffff) { E[q] = B[q + e]; break; } } } }
    for (let j = 0; j < ny; j++) { const Y = Math.floor(oy - j - 0.5); if (Y < a[2] || Y >= a[3]) continue; for (let i = 0; i < nx; i++) { const q = j * nx + i, v = E[q]; if (v === 0xffff) continue; const X = Math.floor(ox + d * (i + 0.5)); if (X < a[0] || X >= a[1]) continue; const o = this.at(X, Y); if (o < 0 || (V[q] === 0xffff && this.D[o] !== 0xffff)) continue; this.D[o] = v; } }
    return this;
  }
  done() {
    const { D, W, H } = this, w = W >> 1, h = H >> 1, C = new Uint8Array(w * h * 4), pale = PIG.pale, rgb = NAMES.map((n) => PIG[n.replace(/\d/, '')]);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0, a = 0, z = 0; for (let q = 0; q < 4; q++) { const v = D[(j * 2 + (q >> 1)) * W + i * 2 + (q & 1)]; if (v === 0xffff) continue; const A = v & 31, B = v >> 5 & 31, k = (v >> 10) / 63; for (const [e, f] of B === NONE ? [[A, 1]] : [[A, k], [B, 1 - k]]) { const c = rgb[e]; r += c[0] * f; g += c[1] * f; b += c[2] * f; a += PAL[e * 4 + 3] * f; z += f; } } const o = (j * w + i) * 4; if (z) { C[o] = r / z; C[o + 1] = g / z; C[o + 2] = b / z; C[o + 3] = a / 4 * 255; } else { C[o] = pale[0]; C[o + 1] = pale[1]; C[o + 2] = pale[2]; } }
    const P = { C, w, h, D, W, H, G: this.G, gw: this.gw, gh: this.gh }; this.D = this.G = null; this.flat.clear();
    if (typeof window === 'undefined') this.parts = P; else this.take(P, this.by);   // (in the worker: the page makes the textures)
    return this;
  }
  blank() { this.u.pTex.value = this.u.pGnd.value = blank; this.u.pInk.value = blank2; }
  // the painted picture's numbers -> its textures; by(texture): a promise, kept when the card has it (the picture shows then); zip: the same numbers packed (pack3), where they are already
  take({ C, w, h, D, W, H, G, gw, gh }, by = null, zip = undefined) {
    this.by = by; PAINTED.add(this); const P = this.nums = { C, w, h, D, W, H, G, gw, gh };
    const mk = (D, w, h, o = {}) => { const t = new DataTexture(D, w, h, o.f ?? RGBAFormat, UnsignedByteType); if (!o.f) t.colorSpace = SRGBColorSpace; t.wrapS = this.wrap ? RepeatWrapping : ClampToEdgeWrapping; t.wrapT = ClampToEdgeWrapping; t.magFilter = o.f ? NearestFilter : LinearFilter; t.minFilter = o.f ? NearestFilter : o.mip ? LinearMipmapLinearFilter : LinearFilter; t.generateMipmaps = !!o.mip; t.anisotropy = o.mip ? 8 : 1; return t; };
    const T = [mk(C, w, h, { mip: true }), mk(new Uint8Array(D.buffer), W, H, { f: RGFormat }), mk(G, gw, gh)], n = this.turn = (this.turn || 0) + 1;
    const put = () => { if (n === this.turn) [this.u.pTex.value, this.u.pInk.value, this.u.pGnd.value] = T; };
    const shown = by ? Promise.all(T.map(by)).then(put) : (T.forEach((t) => { t.needsUpdate = true; }), put(), null);
    const packed = zip !== undefined ? Promise.resolve(zip) : pack3(P).catch(() => null);
    packed.then((z) => { this.zip = z; if (z && this.nums === P) this.nums = null; if (z && shown) shown.then(() => { for (const t of T) t.image.data = null; }); });   // (no packing here: the numbers stay)
    return this;
  }
}
// The painted numbers are some 150 MB in all and are wanted once more only: when the state was left for so long that its view was taken down, and is made anew. So they are kept packed (a tenth to a thirtieth of the size), and thrown away once the card has them
const PAINTED = new Set(), KEYS = ['C', 'D', 'G'], through = (a, S) => new Response(new Blob([a]).stream().pipeThrough(S)).arrayBuffer();
export const pack3 = async (P) => { if (typeof CompressionStream === 'undefined') return null; const Z = { ...P }; for (const k of KEYS) Z[k] = await through(P[k], new CompressionStream('deflate-raw')); return Z; };
const unpack3 = async (Z) => { const P = { ...Z }; for (const k of KEYS) { const b = await through(Z[k], new DecompressionStream('deflate-raw')); P[k] = k === 'D' ? new Uint16Array(b) : new Uint8Array(b); } return P; };
// the painted state is being built anew: every picture painted before is given to its new view
export function repaint() { for (const p of PAINTED) { p.blank(); if (p.nums) p.take(p.nums, p.by, p.zip); else unpack3(p.zip).then((P) => p.take(P, p.by, p.zip)).catch((e) => console.warn('persepolis-site: a painted relief is lost', e)); } }
// who a figure is, from its name in the atlases or its person's description
export function whoIs(name, o = null) {
  if (/^(king|throned|prince|winged|disc)/.test(name)) return { who: 'king' };
  if (/^(attendant|whisk|bottle|censer|pail|sP)/.test(name)) return { who: 'royal' };
  if (/^(hero)/.test(name)) return { who: 'royal' };
  if (/horse/.test(name)) return { who: 'horse' }; if (/bull(?!.*lion)/i.test(name) && !/lionBull/.test(name) || /zebu/.test(name)) return { who: 'bull' }; if (/ram|ibex|donkey|okapi/.test(name)) return { who: 'ram' }; if (/camel|dromedary/.test(name)) return { who: 'camel' }; if (/griffin/.test(name)) return { who: 'griffin' };
  if (/lion|monster|sphinx/i.test(name)) return { who: 'lion' };
  if (o) return { who: o.dress === 'robe' ? (o.hold === 'spear' ? 'guard' : 'man') : 'mede', hat: o.hat === 'fluted' ? null : 'cap' };
  if (/^(mede|gMede|M\d|sM|#|usher|arms)/.test(name)) return { who: 'mede', hat: 'cap' }; if (/^(guard|pers|gPers|plainP|shield)/.test(name)) return { who: 'guard' };
  return { who: 'man' };
}
// the ink of a winged symbol's solids by where they lie: the bearded man in the middle, the ring round him, the feathers
export const wingedInk = (top, k = 1) => (p) => { const at = p.poly ? p.poly.reduce((a, q) => [a[0] + q[0] / p.poly.length, a[1] + q[1] / p.poly.length], [0, 0]) : p.c || p.a, y = (at[1] - 0.62) / k; if (Math.abs(at[0]) > 0.26 * k || y < 0.0 && !(Math.abs(at[0]) < 0.16 && y > -0.08)) return 'feather'; if (Math.abs(at[0]) > 0.13 * k) return y > 0.12 ? 'skin' : 'ring'; if (y < 0.03) return 'ring'; return y > top ? 'hat' : y > top - 0.1 ? (at[0] < -0.03 ? 'hair' : 'skin') : y > top - 0.17 && at[0] > 0.02 ? 'beard' : 'robe'; };
// the parasol over the king: red and white gores, a blue fringe, a yellow pole (our judgement); cx its middle, r its half width, cy its rim
export const parasol = (cx, r, cy) => (u, v) => (v > cy + 0.31 ? (Math.abs(u - cx) < 0.3 ? 'yellow' : null) : v > cy ? (Math.abs(u - cx) < 0.05 ? 'yellow' : 'blue') : Math.floor((u - cx) / r * 6 + 20.5) % 2 ? 'white' : 'red');
// a palace's placements ([figure, x, foot, facing, size, panel], tachara-atlas.js and its kin) painted in one go, a few at a time
export async function paintStamps(P, STAMPS, solids, PANEL) {
  let n = 0; const sol = new Map();
  for (const t of STAMPS) { if (!sol.has(t.f)) sol.set(t.f, solids(t.f)); const [px, pf, pw, ph] = PANEL[t.p]; P.fig(t.f, sol.get(t.f), { x: t.x, foot: t.foot, d: t.d, s: t.s, n: ((n * 2654435761) >>> 7) % 97, ...whoIs(t.f) }, [px, px + pw, Math.max(0, pf - ph), pf]); if (++n % 8 === 0) await new Promise((r) => setTimeout(r, 0)); }
}

// ------------------------------------------------------------------ in the shaders: uniforms pTex, pGnd (from Paint.u); reliefPaint() gives the coat's colour and how much of it covers
// uv the atlas place, h the carving's height there (m), g a grain 0..1 of the stone, fw metres a pixel, up 1 where the mesh itself is the figure
export const BLANK = 0.5;   // how much of the ground's colour the panels left without text carry (A)
export const PAINT_GLSL = /* glsl */`
  uniform sampler2D pTex; uniform sampler2D pGnd; uniform highp sampler2D pInk; uniform vec4 pPal[32];
  float pVn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec4 a = fract(vec4(i.x, i.x + 1.0, i.y, i.y + 1.0) * vec4(0.1031, 0.1031, 0.1137, 0.1137)), h = vec4(a.xy, a.xy) * vec4(a.zz, a.ww) + vec4(a.xy, a.xy); h = fract((h + 0.37) * (vec4(a.zz, a.ww) + 33.33) * 17.13); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
  // the pigment at a place close by: of the four cells round it the two commonest pigments, the line between them drawn where their shares are even; px: a pixel in cells
  vec4 inkAt(vec2 uv, float px) {
    ivec2 S = textureSize(pInk, 0); vec2 q = uv * vec2(S) - 0.5, f = fract(q); ivec2 c = ivec2(floor(q)); int I[8]; float W[8];
    for (int k = 0; k < 4; k++) { ivec2 o = ivec2(k & 1, k >> 1), t = c + o; t.x = (t.x + S.x) % S.x; t.y = clamp(t.y, 0, S.y - 1); ivec2 v = ivec2(texelFetch(pInk, t, 0).rg * 255.0 + 0.5); int a = v.x & 31, b = (v.x >> 5) | ((v.y & 3) << 3); float w = float(v.y >> 2) / 63.0, g = (o.x == 1 ? f.x : 1.0 - f.x) * (o.y == 1 ? f.y : 1.0 - f.y); I[k * 2] = a; W[k * 2] = a == 31 ? 0.0 : g * (b == 31 ? 1.0 : w); I[k * 2 + 1] = b; W[k * 2 + 1] = b == 31 || a == 31 ? 0.0 : g * (1.0 - w); }
    float x = 0.0, y = 0.0, all = 0.0; int ix = 31, iy = 31;
    for (int i = 0; i < 8; i++) { if (W[i] <= 0.0) continue; all += W[i]; float s = 0.0; bool seen = false; for (int j = 0; j < 8; j++) if (I[j] == I[i]) { if (j < i && W[j] > 0.0) seen = true; s += W[j]; } if (seen) continue; if (s > x) { y = x; iy = ix; x = s; ix = I[i]; } else if (s > y) { y = s; iy = I[i]; } }
    if (ix == 31) return vec4(0.0); vec4 A = pPal[ix]; if (iy != 31) A = mix(pPal[iy], A, clamp(0.5 + 0.5 * (x - y) / max((x + y) * clamp(px * 0.9, 0.16, 1.0), 1e-3), 0.0, 1.0)); return vec4(A.rgb, A.a * smoothstep(0.05, 0.4, all));
  }
  vec4 reliefPaint(vec2 uv, float h, float g, float fw, float up) {
    vec4 f = texture2D(pTex, uv), b = texture2D(pGnd, uv); vec2 m = uv * vec2(textureSize(pInk, 0)) / ${'${Q}'}; float near = 1.0 - smoothstep(0.0035, 0.0075, fw);
    if (near > 0.0) { vec4 e = inkAt(uv, fw * ${'${Q}'}); f = mix(f, e, near * step(0.01, e.a)); }
    float on = max(up, smoothstep(0.0012, 0.0034, h) * max(smoothstep(0.1, 0.5, f.a), smoothstep(0.006, 0.009, h)));
    vec4 p = mix(b, f, on);
    // a hand-laid coat, thin: thicker here, thinner there, the grain of the stone through it; rubbed off in places, most where a figure stands proudest
    float q = clamp(g, 0.0, 1.0), w; { mat2 R1 = mat2(0.8, 0.6, -0.6, 0.8), R2 = mat2(0.39, 0.92, -0.92, 0.39); vec2 e = m + 0.13 * vec2(pVn(R2 * m * 5.3), pVn(R1 * m * 5.9 + 19.0)); float fine = 1.0 - smoothstep(0.003, 0.015, fw), d = 0.5;
      if (fine > 0.0) { e += 0.02 * fine * (vec2(pVn(R1 * m * 31.0), pVn(R2 * m * 29.0 + 5.0)) - 0.5); d = mix(0.5, 0.55 * pVn(R1 * e * 33.0 + 7.7) + 0.45 * pVn(R2 * e * 88.0), fine); }
      w = 0.24 * pVn(R1 * e * 2.9) + 0.4 * pVn(R2 * e * 11.7 + 3.1) + 0.36 * d; }
    p.rgb *= 0.8 + 0.4 * q; p.a *= 0.74 + 0.2 * smoothstep(0.25, 0.65, w) + 0.06 * q; p.a *= 1.0 - 0.34 * smoothstep(0.66, 0.78, w + 0.12 * (q - 0.5) + 2.0 * min(h, 0.03) - 0.02); p.rgb = mix(p.rgb, vec3(dot(p.rgb, vec3(0.33))) * vec3(1.06, 1.0, 0.92), 0.14);
    return p;
  }`.replaceAll('${Q}', () => (paper.small ? '120.0' : '256.0'));
export const meta = {
  id: 'persepolis-site/relief-paint', name: { fa: 'رنگ نقش‌برجسته‌ها', en: 'The paint of the reliefs' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'],
};
// for the part viewer: a sheet of figures as painted
export async function build() {
  const [{ Mesh, PlaneGeometry, MeshStandardMaterial }, { FIG }] = await Promise.all([import('three'), import('./tachara-figures.js')]), P = new Paint(4, 2).begin(), names = ['king', 'attendant', 'guard', 'servantM', 'lion'];
  names.forEach((k, i) => P.fig(k, FIG[k]('bowl', 0), { x: 0.4 + i * 0.75, foot: 1.9, d: 1, s: 1.7, n: i, ...whoIs(k) }, [0, 4, 0, 2])); P.done(); return new Mesh(new PlaneGeometry(4, 2), new MeshStandardMaterial({ map: P.u.pTex.value, roughness: 1 }));
}
