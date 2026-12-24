// The Tachara's relief atlas (part 4): every carved face of the palace at true size in one height texture, 16 x 8 m at 256 texels a
// metre (3.9 mm). The figures (apadana-figures.js, tachara-figures.js) are sculpted in the shared relief workers
// when the visitor first comes near and stamped in; rosettes, palmettes and plants are drawn here. R the height (x HS, metres),
// G what is broken away (era 'today'). The faces read it by aUv (ReliefPanel below; tachara-stone.js).
import { DataTexture, RGFormat, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, ClampToEdgeWrapping, DataUtils, BufferGeometry, Float32BufferAttribute } from 'three';
import { sculptHeight } from './apadana-sculpt.js';
import { atlasJob } from './atlas-worker.js';
import { FIG } from './tachara-figures.js';
import { rnd, vn } from './tachara-geo.js';
import { Paint, paintStamps, parasol, BLANK } from './relief-paint.js';

export const MX = 16, MY = 8, PPM = 256, HS = 8, W = MX * PPM, H = MY * PPM;
// the panels, metres: [left, foot line (from the top), width, height]; the figures walk toward +x
export const PANEL = {
  kingOut: [0, 3.1, 1.5, 3.1], kingIn: [1.5, 3.1, 1.5, 3.1], bull: [3, 3.1, 1.5, 3.1], lion: [4.5, 3.1, 1.5, 3.1], monster: [6, 3.1, 1.5, 3.1],
  guards: [7.5, 3.1, 1.5, 3.1], pair: [9, 3.1, 1.5, 3.1], cub: [10.5, 3.1, 0.9, 3.1], bottle: [11.4, 3.1, 0.8, 3.1], censer: [12.2, 3.1, 0.8, 3.1],
  south: [0.3, 5.22, 15.4, 2.06], tri: [0, 7.2, 6.8, 1.9], west: [6.9, 7.2, 3.5, 1.9], servA: [10.5, 6.14, 5.4, 0.86], servB: [10.5, 7.04, 5.4, 0.86],
  palm: [0, 7.98, 2.24, 0.72], ros: [2.4, 7.5, 2.48, 0.155], sph: [5.2, 7.98, 3.4, 0.7], plain: [13.4, 2.9, 2, 2],
};
// who stands where: [figure, x, foot over the foot line, facing, height factor (its height / 0.92), break-ups]
const STAMPS = (() => {
  const T = [], at = (p, f, x, y, d, s, a) => T.push({ f, x: PANEL[p][0] + x, foot: PANEL[p][1] - y, d, s, a, p });
  for (const p of ['kingOut', 'kingIn']) { at(p, p === 'kingIn' ? 'attendant' : 'whisk', 0.2, 0.06, 1, 1.95); at(p, 'attendant', 0.42, 0.03, 1, 2.0); at(p, 'king', 0.86, 0.02, 1, 2.62); }
  for (const p of ['bull', 'lion', 'monster']) { at(p, 'hero', 0.4, 0.02, 1, 2.5); at(p, p, 1.02, 0.02, -1, 2.3); }
  at('guards', 'shieldGuard', 0.82, 0.02, 1, 2.35); at('guards', 'guard', 0.3, 0.02, 1, 2.35);
  at('pair', 'censer', 0.98, 0.02, 1, 2.0); at('pair', 'bottle', 0.32, 0.02, 1, 2.0);
  at('cub', 'heroCub', 0.4, 0.02, 1, 2.45); at('bottle', 'bottle', 0.32, 0.02, 1, 1.95); at('censer', 'censer', 0.32, 0.02, 1, 1.95);
  // the south front: two files of nine guards facing the middle panel
  for (let i = 0; i < 9; i++) { at('south', 'guard' + 'acbdabdca'[i], 6.98 - 0.12 - i * 0.665, 0.08, 1, 1.74); at('south', 'guard' + 'bdacdbcab'[i], 8.42 + 0.12 + i * 0.665, 0.08, -1, 1.74); }
  at('tri', 'lionBull', 4.0, 0.08, 1, 0.62);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 2; i++) { at('west', i % 2 ? 'servM1' : 'servP1', 0.3 + i * 0.5, 0.06 + r * 0.95, 1, 0.9); at('west', i % 2 ? 'servM2' : 'servP2', 3.2 - i * 0.5, 0.06 + r * 0.95, -1, 0.9); }
  // the servants of the stairs, one a step, dress by dress in turn
  const M = ['bowl', 'cub', 'jar', 'cloth'], P = ['jar', 'cloth', 'bowl', 'cub'];
  for (const [p, o] of [['servA', 0], ['servB', 2]]) for (let i = 0; i < 15; i++) at(p, (i % 2 ? 'servM' : 'servP') + (((i >> 1) + o) % 4), 0.2 + i * 0.356, 0.02, 1, 0.76);
  at('sph', 'sphinx', 0.62, 0.02, 1, 1.0); at('sph', 'disc', 1.7, 0.1, 1, 1.0); at('sph', 'sphinx', 2.78, 0.02, -1, 1.0);
  T.hold = { M, P }; return T;
})();
const solids = (f) => { const m = /^serv([MP])(\d)$/.exec(f); return m ? (m[1] === 'M' ? FIG.servantM(STAMPS.hold.M[m[2]], m[2] % 2) : FIG.servantP(STAMPS.hold.P[m[2]], m[2] % 2)) : FIG[f](); };

const ATL = {}, RES = 0.6;   // the figures' height maps at 0.6 of the atlas' texels (6.5 mm), smoothly enlarged: a third of the workers' time
export function taAtlas(era = 'today') {
  if (ATL[era]) return ATL[era];
  const C = era === 'complete', D = new Uint16Array(W * H * 2), tex = new DataTexture(D, W, H, RGFormat, HalfFloatType);
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping; tex.magFilter = LinearFilter; tex.minFilter = LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8;
  const A = ATL[era] = { tex, MX, MY, HS, era, ready: false, started: false, paint: C ? new Paint(MX, MY, { ground: ['blue', 0.92] }) : null };
  const F = new Float32Array(W * H), G = new Uint8Array(W * H);
  const LUT = new Uint16Array(4096); for (let i = 0; i < 4096; i++) LUT[i] = DataUtils.toHalfFloat(i / 4096);
  // texture row 0 is the atlas' bottom (v up)
  const upload = (x0 = 0, x1 = W, y0 = 0, y1 = H) => { for (let y = y0; y < y1; y++) { const r = (H - 1 - y) * W; for (let x = x0; x < x1; x++) { const i = y * W + x, k = (r + x) * 2; D[k] = LUT[Math.min(4095, F[i] * HS * 4096 | 0)]; D[k + 1] = LUT[G[i] << 4]; } } tex.needsUpdate = true; };
  drawn(F, C); upload(0, W, Math.floor(3.1 * PPM), H);
  A.start = async () => {
    if (A.started) return; A.started = true; performance.mark('reliefs-tachara-start'); if (await atlasJob('tachara', [era], A)) { A.ready = true; performance.mark('reliefs-tachara-ready'); return; }
    const maps = new Map(), keys = [...new Set(STAMPS.map((t) => t.f + ':' + t.s))];
    await Promise.all(keys.map(async (k) => { const [f, s] = k.split(':'); maps.set(k, await sculptHeight(solids(f), 1 / (PPM * RES * s), 'tachara')); })); performance.mark('reliefs-tachara-heights');
    for (const t of STAMPS) { stamp(F, maps.get(t.f + ':' + t.s), t); if (t.f === 'sphinx') await 0; }
    if (A.paint) { const O = A.paint.begin(); ornament(O); await paintStamps(O, STAMPS, solids, PANEL); O.done(); }
    // the jambs' panels: the carving dies out at the panel's edge, so the pushed-out face stays closed to the frame
    for (const p of ['kingOut', 'kingIn', 'bull', 'lion', 'monster', 'guards', 'pair', 'cub', 'bottle', 'censer']) { const [x, f, w, h] = PANEL[p], a = Math.round(x * PPM), e = Math.round((x + w) * PPM); for (let y = (f - h) * PPM | 0; y < f * PPM; y++) for (let i = 0; i < 14; i++) { F[y * W + a + i] *= i / 14; F[y * W + e - 1 - i] *= i / 14; } }
    await new Promise((r) => setTimeout(r, 0)); if (!C) losses(F, G);
    for (let y = 0; y < H; y += 256) { upload(0, W, y, y + 256); tex.needsUpdate = false; await new Promise((r) => setTimeout(r, 0)); }
    tex.needsUpdate = true; A.ready = true; performance.mark('reliefs-tachara-ready');
  };
  return A;
}
function stamp(F, m, t) {
  const [px, pf, pw, ph] = PANEL[t.p], xa = Math.round((px + 0.01) * PPM), xb = Math.round((px + pw - 0.01) * PPM), ya = Math.round((pf - ph) * PPM), yb = Math.round(pf * PPM);
  const ox = t.x * PPM + t.d * m.o[0] * t.s * PPM, oy = t.foot * PPM - m.o[1] * t.s * PPM, gain = Math.min(1.9, Math.max(1, t.s * 0.72)) * (t.f === 'lionBull' ? 1.3 : 1);   // larger figures stand prouder, not in full proportion
  const nx = Math.floor((m.nx - 1) / RES), ny = Math.floor((m.ny - 1) / RES), h = m.h, w = m.nx;
  for (let j = 0; j < ny; j++) { const y = Math.floor(oy - j - 0.5); if (y < ya || y >= yb) continue; const b = j * RES, jb = b | 0, fb = b - jb;
    for (let i = 0; i < nx; i++) { const a = i * RES, ia = a | 0, fa = a - ia, k = jb * w + ia, v = ((h[k] * (1 - fa) + h[k + 1] * fa) * (1 - fb) + (h[k + w] * (1 - fa) + h[k + w + 1] * fa) * fb) * gain; if (v < 0.0006) continue; const x = Math.floor(ox + t.d * (i + 0.5)); if (x < xa || x >= xb) continue; const q = y * W + x; F[q] = F[q] > v && t.f !== 'king' ? F[q] : v; } }
}
// ------------------------------------------------------------------ the drawn ornament
function drawn(F, C) {
  const put = (x, y, h) => { const i = Math.round(x * PPM), j = Math.round(y * PPM); if (i >= 0 && j >= 0 && i < W && j < H) { const q = j * W + i; if (h > F[q]) F[q] = h; } };
  const area = (x0, x1, y0, y1, f) => { for (let j = Math.round(y0 * PPM); j < y1 * PPM; j++) for (let i = Math.round(x0 * PPM); i < x1 * PPM; i++) { const h = f((i + 0.5) / PPM, (j + 0.5) / PPM); if (h > 0) { const q = j * W + i; if (h > F[q]) F[q] = h; } } };
  const dome = (d, r, h) => (d < r ? h * Math.sqrt(1 - (d / r) ** 2 * 0.9) : 0);
  // twelve-petalled rosettes in a band, between two fillets
  const rosette = (dx, dy, R) => { const d = Math.hypot(dx, dy); if (d > R) return 0; if (d < R * 0.22) return 0.013; const a = Math.atan2(dy, dx) / (Math.PI / 6), f = Math.abs(a - Math.round(a)); const w = Math.sin(Math.min(1, d / R * 1.08) * Math.PI * 0.62); return f < 0.44 * w ? 0.011 * Math.sqrt(1 - (f / 0.46) ** 2) : 0.002; };
  { const [x, f, w, h] = PANEL.ros; area(x, x + w, f - h, f, (u, v) => { const c = v - (f - h / 2); if (Math.abs(c) > h / 2 - 0.012) return 0.012; const p = h, k = Math.floor((u - x) / p) + 0.5; return rosette(u - x - k * p, c, h * 0.38); }); }
  // palmettes on tall segmented stalks, side by side (the parapet's band)
  { const [x, f, w, h] = PANEL.palm, p = 0.14; area(x, x + w, f - h, f, (u, v) => {
    const k = Math.floor((u - x) / p) + 0.5, dx = u - x - k * p, y = f - v, top = h - 0.125;
    if (y > top) { const dy = y - top, d = Math.hypot(dx * 1.05, dy); if (d < 0.028) return 0.014; if (d > 0.105 || Math.abs(dx) > 0.066) return 0; const a = Math.atan2(dx, dy) / 0.4, q = Math.abs(a - Math.round(a)); return q < 0.4 ? 0.013 * Math.sqrt(1 - (q / 0.42) ** 2) : 0.002; }
    const s = y / 0.045, q = s - Math.floor(s), ww = 0.05 - 0.017 * q; return Math.abs(dx) < ww ? 0.006 + 0.008 * Math.sqrt(1 - (dx / ww) ** 2) * (1 - 0.6 * q) : 0; }); }
  // the triangle's plants: palm stems and bushy heads rising with the slope
  { const [x, f] = PANEL.tri; for (let i = 0; i < 20; i++) { const u = 0.5 + i * 0.168, ht = Math.min(1.7, (u - 0.1) * 0.3 - 0.03); if (ht < 0.12) continue;
    area(x + u - 0.08, x + u + 0.08, f - 0.08 - ht, f - 0.08, (a, b) => { const dx = a - x - u, y = f - 0.08 - b, t = y / ht; if (t > 0.72) { const d = Math.hypot(dx, (y - ht * 0.76)); const an = Math.atan2(dx, y - ht * 0.72) / 0.42, q = Math.abs(an - Math.round(an)); return d < Math.min(0.075, ht * 0.24) && q < 0.41 ? 0.014 * Math.sqrt(1 - (q / 0.43) ** 2) : 0; } const s = y / 0.06, q = s - Math.floor(s), ww = 0.042 - 0.012 * q; return Math.abs(dx) < ww ? 0.005 + 0.009 * (1 - 0.6 * q) : 0; }); } }
  // the framed panels that carry text on the stone: only their raised frames here (the signs are cut apart, cuneiform/)
  const frame = (x0, x1, y0, y1) => { const w = 0.016; area(x0, x1, y0, y1, (u, v) => (Math.min(u - x0, x1 - u, v - y0, y1 - v) < w ? 0.012 : 0)); };
  { const [x, f] = PANEL.south; for (const c of [0.62, 14.78]) frame(x + c - 0.5, x + c + 0.5, f - 1.98, f - 0.1); }
  { const [x, f] = PANEL.west; frame(x + 1.314, x + 2.186, f - 1.876, f - 0.024);   // the text's field 0.84 x 1.82 m, bands of rosettes up both its sides, a ledge between the servants' rows
    for (const a of [1.186, 2.186]) area(x + a, x + a + 0.128, f - 1.88, f - 0.02, (u, v) => { const c = u - x - a - 0.064, p = 0.118, k = Math.floor((f - v) / p) + 0.5; return Math.abs(c) > 0.055 ? 0.011 : rosette(c, f - v - k * p, 0.046); });
    area(x, x + 1.186, f - 0.98, f - 0.94, () => 0.01); area(x + 2.314, x + 3.5, f - 0.98, f - 0.94, () => 0.01); }
  // the parasol over the king (north doorways): its pole and ribbed canopy with the tassels
  { const [x, f] = PANEL.kingIn, cx = x + 0.86, cy = f - 2.72; area(x + 0.3, x + 1.48, f - 3.02, f - 2.6, (u, v) => { const d = (u - cx) / 0.52, y = cy - v; if (Math.abs(d) > 1) return 0; const t = 0.24 * Math.sqrt(1 - d * d) * (1 - 0.35 * Math.abs(d)); if (y > 0 && y < t) { const r = d * 6, q = Math.abs(r - Math.round(r)); return 0.034 - 0.012 * (q > 0.42 ? 1 : 0) - 0.01 * Math.abs(d); } if (y <= 0 && y > -0.045) { const r = u * 45, q = r - Math.floor(r); return q < 0.6 ? 0.026 : 0; } return 0; });
    const a = [x + 0.62, f - 1.22], b = [cx - 0.06, cy]; for (let t = 0; t < 1; t += 0.001) for (let k = -5; k <= 5; k++) put(a[0] + (b[0] - a[0]) * t + k / PPM, a[1] + (b[1] - a[1]) * t, dome(Math.abs(k), 5.5, 0.03)); }
}
// its paint as built: the fronts' ground Egyptian blue (attested here, NOTES.md); the doorways' bare polished stone, the figures alone coloured
function ornament(O) {
  const R = (p) => { const [x, f, w, h] = PANEL[p]; return [x, x + w, Math.max(0, f - h), f]; };
  for (const p of ['kingOut', 'kingIn', 'bull', 'lion', 'monster', 'guards', 'pair', 'cub', 'bottle', 'censer']) O.ground(...R(p), 'blue', 0);
  { const [x, f] = PANEL.south; for (const c of [0.62, 7.7, 14.78]) O.ground(x + c - 0.5, x + c + 0.5, f - 1.98, f - 0.1, 'blue', BLANK); } { const [x, f] = PANEL.west; O.ground(x + 1.314, x + 2.186, f - 1.876, f - 0.024, 'blue', BLANK); }
  O.band(...R('ros'), 16); O.palms(...R('palm'), 16, 0.125);
  { const [x, f] = PANEL.tri; for (let i = 0; i < 20; i++) { const u = 0.5 + i * 0.168, ht = Math.min(1.7, (u - 0.1) * 0.3 - 0.03); if (ht > 0.12) O.area(x + u - 0.08, x + u + 0.08, f - 0.08 - ht, f - 0.08, (a, b) => (f - 0.08 - b > ht * 0.72 ? 'green' : Math.floor((f - b) / 0.06) % 3 ? 'yellow' : 'red')); } }
  { const [x, f] = PANEL.kingIn, cx = x + 0.86, cy = f - 2.72; O.area(x + 0.3, x + 1.48, f - 3.02, f - 1.22, parasol(cx, 0.52, cy)); }
}
// ------------------------------------------------------------------ what time took (today): faces hacked, skins of stone gone
function losses(F, G) {
  const r = rnd(5.31);
  const gone = (cx, cy, rx, ry, floor, jag = 0.5) => {   // a ragged patch broken back to a rough bed
    for (let y = Math.max(0, (cy - ry * 1.6) * PPM | 0); y < Math.min(H, (cy + ry * 1.6) * PPM); y++) for (let x = Math.max(0, (cx - rx * 1.6) * PPM | 0); x < Math.min(W, (cx + rx * 1.6) * PPM); x++) {
      const u = x / PPM, v = y / PPM, d = Math.hypot((u - cx) / rx, (v - cy) / ry) + (vn(u * 9, v * 9, cx * 7) - 0.5) * jag + (vn(u * 34, v * 34, cy) - 0.5) * 0.18; if (d > 1) continue;
      const q = y * W + x, bed = Math.max(0, floor * 0.5 - 0.004 + 0.009 * vn(u * 6, v * 6, 3.3) + 0.005 * vn(u * 19, v * 19, 1.3)); if (F[q] > bed || d < 0.93) { F[q] = Math.min(F[q], bed); G[q] = 255; } } };
  const P = (p, x, y, rx, ry, fl = 0.004, j) => gone(PANEL[p][0] + x, PANEL[p][1] - y, rx, ry, fl, j);
  // the south front (photographs from the court): its right third shattered but for the end panel, a strip along the foot, faces
  P('south', 12.75, 1.0, 1.25, 1.15, 0.006, 0.4); P('south', 11.6, 1.7, 0.5, 0.3); P('south', 10.2, 1.9, 0.6, 0.2); P('south', 13.9, 1.6, 0.35, 0.3); P('south', 3.0, 0.1, 1.2, 0.08); P('south', 9.0, 0.08, 1.0, 0.07);
  P('tri', 4.35, 0.16, 0.8, 0.22, 0.006, 0.6); P('tri', 1.6, 0.3, 0.5, 0.22); P('tri', 6.6, 0.2, 0.3, 0.2);
  // the doorways: heads of kings and heroes chipped, the feet worn, edges bitten
  for (const p of ['kingOut', 'kingIn']) { P(p, 0.98, 2.12, 0.07, 0.09, 0.012); P(p, 1.28, 1.55, 0.1, 0.12); P(p, 0.95, 1.0, 0.09, 0.3, 0.02, 0.9); }
  P('monster', 1.05, 1.9, 0.14, 0.16); P('lion', 0.45, 2.0, 0.09, 0.1, 0.01); P('bull', 1.2, 0.35, 0.2, 0.2); P('guards', 0.9, 2.0, 0.1, 0.1, 0.01); P('cub', 0.4, 0.95, 0.42, 0.1, 0.012, 0.9);
  for (const p of Object.keys(PANEL)) { const [x, f, w, h] = PANEL[p], n = p === 'south' || p.startsWith('serv') || p === 'tri' ? 26 : 9; for (let i = 0; i < n; i++) gone(x + r() * w, f - r() * h, 0.012 + r() * r() * 0.07, 0.012 + r() * r() * 0.06, 0.004 + r() * 0.008); }
  // the weather's rounding: a light blur of everything
  const row = new Float32Array(W); for (let y = 1; y < H - 1; y++) { for (let x = 1; x < W - 1; x++) { const q = y * W + x; row[x] = F[q] ? (F[q] * 4 + F[q - 1] + F[q + 1] + F[q - W] + F[q + W]) / 8 : F[q] + (F[q - 1] + F[q + 1]) * 0.12; } for (let x = 1; x < W - 1; x++) F[y * W + x] = row[x] * 0.94; }
}

// ------------------------------------------------------------------ the carved faces
// panel(p, { O, T, N, ... }): a grid on the plane through O (the panel's foot at u = 0) along T (the way +x of the atlas runs), looking along N;
// u0..u1 of the panel's metres, from y(u) lo to hi over the foot line; wraps a repeating band every `rep` metres
export class ReliefPanel {
  constructor(map = (s, y, d) => [s, y, d]) { this.p = []; this.n = []; this.uv = []; this.t = []; this.s = []; this.i = []; this.map = map; this.o = map(0, 0, 0); }
  at(map) { this.map = map; this.o = map(0, 0, 0); return this; }
  add(name, { O, T, N, u0 = 0, u1 = null, lo = 0, hi = null, step = 0.05, id = 0.4, y0 = null, uOff = 0, fin = 0 }) {
    const [ax, af, aw, ah] = PANEL[name], L = typeof lo === 'function' ? lo : () => lo, Hi = typeof hi === 'function' ? hi : () => hi ?? ah, E = u1 ?? aw, base = y0 ?? (() => 0);
    const M = (v) => { const q = this.map(...v); return [q[0] - this.o[0], q[1] - this.o[1], q[2] - this.o[2]]; }, t = M(T), n = M(N);
    const nu = Math.max(1, Math.ceil((E - u0) / step)); let nv = 1; for (let i = 0; i <= 8; i++) { const u = u0 + (E - u0) * i / 8; nv = Math.max(nv, Math.ceil((Hi(u) - L(u)) / step)); }
    const b = this.p.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = u0 + (E - u0) * i / nu, v = L(u) + (Hi(u) - L(u)) * j / nv;
      this.p.push(...this.map(O[0] + T[0] * u, O[1] + base(u) + v, O[2] + T[2] * u)); this.n.push(...n); this.t.push(...t); this.s.push(id, fin); this.uv.push((ax + Math.min(aw - 0.004, Math.max(0.004, u + uOff))) / MX, 1 - (af - Math.min(ah, Math.max(0, v))) / MY); }
    // T x up looks along N or against it: wind to face N
    const f = t[0] * n[2] - t[2] * n[0] > 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + nu + 1; if (f) this.i.push(a, a + 1, c + 1, a, c + 1, c); else this.i.push(a, c + 1, a + 1, a, c, c + 1); }
  }
  build() {
    const g = new BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new Float32BufferAttribute(a, n));
    A('position', this.p, 3); A('normal', this.n, 3); A('aUv', this.uv, 2); A('aT', this.t, 3); A('aS', this.s, 2); g.setIndex(this.i); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
