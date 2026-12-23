// The paint on the reliefs as built (the complete state only). Each figure is made of parts (relief-people.js, relief-dress.js, relief-royal.js,
// relief-beasts.js), and each part's operations carry an `ink`: robe, sleeve, skin, beard, shoe... Here a figure is laid out once more, flat, part over part, and
// its inks become pigments in a colour atlas that lies over the height atlas of the same carved faces; the stone's shader mixes it in (PAINT_GLSL).
// What is attested and what is our judgement: places/persepolis-site/NOTES.md "Paint, furniture and people". In short: the ground of the Apadana's and the
// Tachara's stair fronts Egyptian blue, the king's robe red with a blue hem, his shoes and beard blue, his attendants' shoes red (attested); the guards'
// robes yellow and white with bands of triangles (after Susa's glazed bricks); the rest a guess, kept paler.
// Mineral colours in a thin coat: matt, uneven, the stone's grain under them. The ruin of today never sees this file's texture.
import { DataTexture, RGBAFormat, UnsignedByteType, SRGBColorSpace, LinearFilter, LinearMipmapLinearFilter, ClampToEdgeWrapping, RepeatWrapping } from 'three';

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

// ------------------------------------------------------------------ a figure laid flat: an ink number for every cell, 128 added on the rim round it
const INKS = ['', 'robe', 'border', 'fan', 'sleeve', 'skin', 'beard', 'hair', 'hat', 'crown', 'shoe', 'legs', 'tunic', 'belt', 'leather', 'wood', 'metal', 'coat', 'cloth', 'held', 'shield', 'beast', 'mane', 'horn', 'feather', 'leaf', 'eye', 'band', 'ring', 'ox', 'oxmane'];
const NO = Object.fromEntries(INKS.map((n, i) => [n, i]));
// the profile head's fields, in its own millimetres (y down), from apadana-head.js
const HEAD = {
  hair: [[44, 100], [188, 92], [180, 34], [128, 2], [70, 8], [36, 50]], face: [[91, 111], [186, 86], [193, 121], [193, 142], [203, 168], [194, 175], [195, 188], [194, 201], [156, 213], [95, 170]],
  beard: [[108, 163], [122, 138], [141, 168], [174, 175], [189, 188], [193, 196], [197, 236], [150, 226], [118, 208], [107, 180]], lip: [[180, 182], [195, 180], [195, 189], [182, 188]], locks: [[23, 145], [49, 129], [86, 122], [146, 105], [127, 132], [118, 155], [94, 190], [67, 202], [26, 190]],
  brow: [[150, 122], [178, 119], [191, 124], [190, 129], [176, 126], [152, 128]], eye: [[156, 138], [170, 131], [184, 138], [170, 144]], fluted: [[46, 100], [190, 88], [199, -14], [32, -14]], cap: [[28, 150], [40, 60], [80, 6], [140, 0], [186, 40], [192, 90], [120, 104], [60, 126], [50, 170]], band: [[44, 104], [188, 92], [187, 78], [44, 88]],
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
    if (h.v?.hair !== false) go('hair', 'hair'); go('face', 'skin'); if (h.v?.beard !== false) go('beard', 'beard'); go('lip', 'band'); if (h.v?.hair !== false) go('locks', 'hair'); go('brow', 'eye'); go('eye', 'eye'); if (c === 'fluted') go('fluted', 'hat'); else if (c === 'cap') go('cap', 'hat'); else if (c === 'band') go('band', 'metal'); }
  ops(sol.R?.over);
  // the rim: two cells beyond, in the colour next to them, so the blended edge keeps the figure's own
  for (let n = 0; n < 2; n++) { const B = A.slice(); for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = j * nx + i; if (!B[q]) { const v = B[q - 1] || B[q + 1] || B[q - nx] || B[q + nx]; if (v) A[q] = v | 128; } } }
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
    case 'leaf': return mod(y + Math.abs(x) * -0.45, 0.034) < 0.013 ? 'moss' : 'green'; case 'eye': return 'dark'; case 'band': return 'red'; case 'ring': return 'yellow';
  }
  return 'cream';
}
const strong = { robe: 1, sleeve: 1, border: 1, fan: 0.95, hair: 0.95, beard: 1, hat: 0.9, shoe: 1, skin: 0.8, feather: 0.95 };

// ------------------------------------------------------------------ the atlas: MX x MY metres, y from the top as the height atlases have it
const blank = (() => { const t = new DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; })();
const small = () => typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 600;
export class Paint {
  // ground: [pigment, how much of it covers the stone] where nothing else is said
  constructor(MX, MY, { ground = ['blue', 0.9], wrap = false } = {}) { Object.assign(this, { MX, MY, wrap, base: ground, on: false }); this.u = { pTex: { value: blank }, pGnd: { value: blank } }; this.flat = new Map(); }
  begin() {
    if (this.on) return this; this.on = true; const P = this.P = small() ? 80 : 144, W = this.W = Math.round(this.MX * P), H = this.H = Math.round(this.MY * P); this.D = new Uint8Array(W * H * 4); const c = PIG.pale; for (let i = 0; i < this.D.length; i += 4) { this.D[i] = c[0]; this.D[i + 1] = c[1]; this.D[i + 2] = c[2]; }
    this.gw = this.MX * 32 | 0; this.gh = Math.round(this.MY * 32); this.G = new Uint8Array(this.gw * this.gh * 4); this.ground(0, this.MX, 0, this.MY, ...this.base); return this;
  }
  // the colour of the ground between the figures, over a rectangle
  ground(x0, x1, y0, y1, pig, k) { const c = PIG[pig], q = 32; for (let j = Math.max(0, Math.round(y0 * q)); j < Math.min(this.gh, Math.round(y1 * q)); j++) for (let i = Math.max(0, Math.round(x0 * q)); i < Math.min(this.gw, Math.round(x1 * q)); i++) { const o = ((this.gh - 1 - j) * this.gw + i) * 4; this.G[o] = c[0]; this.G[o + 1] = c[1]; this.G[o + 2] = c[2]; this.G[o + 3] = k * 255; } return this; }
  put(i, j, pig, k) { if (j < 0 || j >= this.H) return; if (this.wrap) i = mod(i, this.W); else if (i < 0 || i >= this.W) return; const o = ((this.H - 1 - j) * this.W + i) * 4, c = PIG[pig], D = this.D; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = k * 255; }
  // what stands proud over a rectangle: f(x, y) -> pigment or [pigment, k] or null
  area(x0, x1, y0, y1, f) { const P = this.P; for (let j = Math.round(y0 * P); j < y1 * P; j++) for (let i = Math.round(x0 * P); i < x1 * P; i++) { const v = f((i + 0.5) / P, (j + 0.5) / P); if (v) Array.isArray(v) ? this.put(i, j, v[0], v[1]) : this.put(i, j, v, 0.92); } return this; }
  // a band of rosettes, n of them between two fillets, along x or (up) along y: white petals round a yellow heart on blue, the fillets red (after the Treasury's painted frames)
  band(x0, x1, y0, y1, n, up = false) { const L = up ? y1 - y0 : x1 - x0, h = up ? x1 - x0 : y1 - y0, p = L / n; this.ground(x0, x1, y0, y1, 'blue', 0.92); return this.area(x0, x1, y0, y1, (u, v) => { const a = up ? v - y0 : u - x0, c = Math.abs((up ? u - x0 : v - y0) - h / 2); if (c > h / 2 - h * 0.1) return 'red'; return Math.hypot(mod(a, p) - p / 2, c) < h * 0.115 ? 'yellow' : 'white'; }); }
  // palms side by side: trunks in scales of three colours, green heads with a red heart; n of them over x0..x1, the head hh high
  palms(x0, x1, y0, y1, n, hh) { const p = (x1 - x0) / n; return this.area(x0, x1, y0, y1, (u, v) => { const y = y1 - v, d = Math.hypot(mod(u - x0, p) - p / 2, y - (y1 - y0 - hh)); if (y > y1 - y0 - hh - p * 0.1) return d < p * 0.2 ? 'red' : 'green'; return ['yellow', 'red', 'yellow', 'blue'][mod(Math.floor(y / (p * 0.55)), 4)]; }); }
  // a figure: sol its parts, at { x, foot, d (the way it faces), s, n (its number), who } kept inside clip [x0, x1, y0, y1]
  fig(key, sol, { x, foot, d, s, n = 0, who = 'man', hat = null }, clip) {
    const P = this.P, k = key + ':' + s; let F = this.flat.get(k); if (!F) { F = layFlat(sol, 1 / (P * s)); this.flat.set(k, F); }
    const st = 1 / (P * s), ox = x * P + d * F.x0 * s * P, oy = foot * P - F.y0 * s * P, big = s > 1.5 || key === 'throned', a = clip.map((v) => v * P), who2 = who;
    for (let j = 0; j < F.ny; j++) { const Y = Math.floor(oy - j - 0.5); if (Y < a[2] || Y >= a[3]) continue;
      for (let i = 0; i < F.nx; i++) { const q = F.A[j * F.nx + i]; if (!q) continue; const X = Math.floor(ox + d * (i + 0.5)); if (X < a[0] || X >= a[1]) continue; const id = q & 127;
        if (q & 128) { if (Y < 0 || Y >= this.H || this.D[((this.H - 1 - Y) * this.W + mod(X, this.W)) * 4 + 3]) continue; }
        this.put(X, Y, tint(id, who2, n, F.x0 + (i + 0.5) * st, F.y0 + (j + 0.5) * st, big, hat), (strong[INKS[id]] || 0.85) * 0.94); } }
    return this;
  }
  done() {
    const mk = (D, w, h, mip) => { const t = new DataTexture(D, w, h, RGBAFormat, UnsignedByteType); t.colorSpace = SRGBColorSpace; t.wrapS = this.wrap ? RepeatWrapping : ClampToEdgeWrapping; t.wrapT = ClampToEdgeWrapping; t.magFilter = LinearFilter; t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter; t.generateMipmaps = mip; t.anisotropy = mip ? 8 : 1; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; return t; };
    this.u.pTex.value = mk(this.D, this.W, this.H, true); this.u.pGnd.value = mk(this.G, this.gw, this.gh, false); this.D = this.G = null; this.flat.clear(); return this;
  }
}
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
export const PAINT_GLSL = /* glsl */`
  uniform sampler2D pTex; uniform sampler2D pGnd;
  vec4 reliefPaint(vec2 uv, float h, float g, float fw, float up) {
    vec4 f = texture2D(pTex, uv), b = texture2D(pGnd, uv); float on = max(up, smoothstep(0.0012, 0.0034, h) * max(smoothstep(0.1, 0.5, f.a), smoothstep(0.006, 0.009, h)));
    vec4 p = mix(b, f, on);
    // a hand-laid coat: thicker here, thinner there, the grain of the stone through it, a little rubbed on the ridges
    float q = clamp(g, 0.0, 1.0); p.rgb *= 0.74 + 0.5 * q; p.rgb = mix(p.rgb, vec3(0.42, 0.4, 0.36), 0.16 * smoothstep(0.55, 0.85, q)); p.a *= 0.82 + 0.18 * smoothstep(0.15, 0.5, q); p.rgb = mix(p.rgb, vec3(dot(p.rgb, vec3(0.33))) * vec3(1.06, 1.0, 0.92), 0.12);
    return p;
  }`;
export const meta = {
  id: 'persepolis-site/relief-paint', name: { fa: 'رنگ نقش‌برجسته‌ها', en: 'The paint of the reliefs' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'],
};
// for the part viewer: a sheet of figures as painted
export async function build() {
  const [{ Mesh, PlaneGeometry, MeshStandardMaterial }, { FIG }] = await Promise.all([import('three'), import('./tachara-figures.js')]), P = new Paint(4, 2).begin(), names = ['king', 'attendant', 'guard', 'servantM', 'lion'];
  names.forEach((k, i) => P.fig(k, FIG[k]('bowl', 0), { x: 0.4 + i * 0.75, foot: 1.9, d: 1, s: 1.7, n: i, ...whoIs(k) }, [0, 4, 0, 2])); P.done(); return new Mesh(new PlaneGeometry(4, 2), new MeshStandardMaterial({ map: P.u.pTex.value, roughness: 1 }));
}
