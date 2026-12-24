// The relief atlas of the Hall of a Hundred Columns: every carved face at true size in one height texture, 16 x 8.25 m at 256
// texels a metre, made the Tachara's way (tachara-atlas.js): the figures sculpted in the shared relief workers when a visitor first comes
// near and stamped in, the ornament drawn here. R the height (x HS, metres), G what is broken away (era 'today').
//   aud    the northern doorways: the king in audience under his canopy over five rows of ten guards (3.2 x 8.1 m)
//   dais   the southern doorways: the king enthroned over three rows of throne-bearers, the winged symbol above (2.9 x 7.3 m)
//   griffin, monster, lion, bull   the side doorways: the hero and the beast; guards: the guardrooms' two guards
import { DataTexture, RGFormat, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, ClampToEdgeWrapping, DataUtils, BufferGeometry, Float32BufferAttribute } from 'three';
import { sculptHeight } from './apadana-sculpt.js';
import { atlasJob } from './atlas-worker.js';
import { personSolids, beastSolids } from './apadana-figures.js';
import { FIG } from './tachara-figures.js';
import { king, censer, bearer, griffin } from './hundred-figures.js';
import { rnd, vn } from './tachara-geo.js';
import { Paint, paintStamps } from './relief-paint.js';

export const MX = 16, MY = 8.25, PPM = 256, HS = 8;
const W = MX * PPM, H = MY * PPM;
// the panels, metres: [left, foot line (from the top), width, height]; the figures look toward +x
export const PANEL = { aud: [0, 8.2, 3.2, 8.12], dais: [3.24, 8.2, 2.9, 7.3], griffin: [6.2, 4.05, 3.15, 3.95], monster: [9.4, 4.05, 3.15, 3.95], lion: [12.6, 4.05, 3.15, 3.95], bull: [6.2, 8.2, 3.15, 3.95], guards: [9.4, 8.2, 3.15, 3.95] };
const ROW = 1.03, BAND = 0.115;   // the guards' registers, the rosette bands between them
const NATIONS = [['cap', 'tunic'], ['hood', 'tunic'], ['pointed', 'long'], ['hood', 'tunic'], ['fillet', 'tunic'], ['pointed', 'tunic'], ['fillet', 'tunic'], ['bare', 'tunic'], ['cap', 'tunic'], ['fillet', 'dhoti'], ['bare', 'dhoti'], ['phryg', 'short'], ['fillet', 'tunic'], ['curly', 'long']];
const SOL = {
  pers: () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear' }), pers2: () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear', v: 1 }), ...Object.fromEntries([0, 1, 2, 3].map((v) => ['mede' + v, () => personSolids({ hat: 'cap', dress: 'tunic', hold: 'spear', v })])), shield: () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear', shield: true, quiver: false }),
  plainP: () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear', quiver: false }), usher: () => personSolids({ hat: 'cap', dress: 'tunic', hold: 'flower' }), arms: () => personSolids({ hat: 'cap', dress: 'tunic', hold: 'bow' }), pail: () => personSolids({ hat: 'hood', dress: 'robe', hold: 'jar' }), whisk: () => personSolids({ hat: 'hood', dress: 'robe', hold: 'flower' }),
  bullS: () => beastSolids('bull'), king, censer, griffin, disc: () => FIG.disc(),
};
const solids = (f) => (f[0] === '#' ? bearer(...NATIONS[+f.slice(1)], +f.slice(1) % 2) : (SOL[f] || FIG[f])());
const STAMPS = (() => {
  const T = [], at = (p, f, x, y, d, s, g = 1) => T.push({ f, x: PANEL[p][0] + x, foot: PANEL[p][1] - y, d, s, p, g });
  // five rows of guards, two files of five facing each other: Persians and Medes in turn, the uppermost all Persians, the outer six behind shields
  for (let r = 0; r < 5; r++) for (let i = 0; i < 10; i++) { const k = i < 5 ? i : 9 - i, up = r === 4, f = up ? (k > 3 ? 'plainP' : 'shield') : (k + r) % 2 ? 'mede' + (i * 3 + r) % 4 : 'guard' + 'abcd'[(i * 3 + r * 2 + (k >> 1)) % 4]; at('aud', f, i < 5 ? 0.29 + i * 0.283 : 1.78 + (i - 5) * 0.283, 0.02 + BAND + r * ROW, i < 5 ? 1 : -1, 0.89); }
  // the audience: guard, weapon-bearer, whisk-bearer, the king, two censers, the usher bowing, the pail-bearer
  const A = 5 * ROW + BAND + 0.02;
  at('aud', 'plainP', 0.32, A, 1, 1.4); at('aud', 'arms', 0.68, A, 1, 1.42); at('aud', 'whisk', 0.94, A, 1, 1.4); at('aud', 'king', 1.13, A, 1, 1, 1.75); at('aud', 'censer', 2.2, A, 1, 1); at('aud', 'censer', 2.34, A, 1, 1); at('aud', 'usher', 2.62, A, -1, 1.42); at('aud', 'pail', 2.99, A, -1, 1.35);
  // the canopy's rows of beasts toward the ring in the middle
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) for (const d of [-1, 1]) at('aud', 'bullS', 1.6 - d * (0.42 + i * 0.29), A + 2.06 + r * 0.33, d, 0.27, 0.6);
  // the southern doorways: three rows of throne-bearers (5, 5, 4), the dais, the king and his attendant, the canopy and the ring
  for (let r = 0; r < 3; r++) { const n = r === 2 ? 4 : 5; for (let i = 0; i < n; i++) at('dais', '#' + (r === 2 ? i : r === 1 ? 4 + i : 9 + i), n === 5 ? 0.72 + i * 0.365 : 0.8 + i * 0.44, 0.06 + r * 1.2, 1, 1.03); }
  at('dais', 'king', 1.0, 3.78, 1, 0.95, 1.75); at('dais', 'whisk', 0.78, 3.78, 1, 1.35);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) for (const d of [-1, 1]) at('dais', 'bullS', 1.45 - d * (0.42 + i * 0.3), 5.88 + r * 0.27, d, 0.25, 0.6);
  at('dais', 'disc', 1.45, 6.6, 1, 1.35, 1.2);
  for (const p of ['griffin', 'monster', 'lion', 'bull']) { at(p, 'hero', 1.0, 0.1, 1, 3.15, 1.25); at(p, p, 1.92, 0.1, -1, 3.15, 1.25); }
  at('guards', 'shieldGuard', 1.95, 0.06, 1, 3.0, 1.2); at('guards', 'plainP', 1.02, 0.06, 1, 3.0, 1.2);
  return T;
})();
const ATL = {}, RES = 0.6;
export function hallAtlas(era = 'today') {
  if (ATL[era]) return ATL[era];
  const C = era === 'complete', D = new Uint16Array(W * H * 2), tex = new DataTexture(D, W, H, RGFormat, HalfFloatType);
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping; tex.magFilter = LinearFilter; tex.minFilter = LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8;
  const A = ATL[era] = { tex, MX, MY, HS, era, ready: false, started: false, paint: C ? new Paint(MX, MY, { ground: ['blue', 0.84] })   /* Egyptian blue, by analysis, on the ground of one of these doorways' reliefs (Blundell 1892, pp. 556 f.): T there, the other seven after it */ : null };
  A.start = async () => {
    if (A.started) return; A.started = true; performance.mark('reliefs-hundred-start'); if (await atlasJob('hundred', [era], A)) { A.ready = true; performance.mark('reliefs-hundred-ready'); return; }
    const F = new Float32Array(W * H), G = new Uint8Array(W * H), LUT = new Uint16Array(4097); for (let i = 0; i < 4097; i++) LUT[i] = DataUtils.toHalfFloat(i / 4096);
    const rest = () => new Promise((r) => setTimeout(r, 0)), maps = new Map(), keys = [...new Set(STAMPS.map((t) => t.f + ':' + t.s))];
    const O = A.paint?.begin(); drawn(F, O); await rest();   // the doorways' ground stays bare stone: no sure paint was found there (NOTES.md)
    await Promise.all(keys.map(async (k) => { const [f, s] = k.split(':'); maps.set(k, await sculptHeight(solids(f), 1 / (PPM * RES * s), 'hundred')); })); performance.mark('reliefs-hundred-heights');
    let n = 0; for (const t of STAMPS) { stamp(F, maps.get(t.f + ':' + t.s), t); if (++n % 12 === 0) await rest(); }
    for (const p in PANEL) { const [x, f, w, h] = PANEL[p], a = Math.round(x * PPM), e = Math.round((x + w) * PPM); for (let y = Math.max(0, (f - h) * PPM | 0); y < f * PPM; y++) for (let i = 0; i < 10; i++) { F[y * W + a + i] *= i / 10; F[y * W + e - 1 - i] *= i / 10; } }
    if (O) { await paintStamps(O, STAMPS, solids, PANEL); O.done(); } if (!C) losses(F, G); await rest();
    for (let y0 = 0; y0 < H; y0 += 256) { for (let y = y0; y < Math.min(H, y0 + 256); y++) { const r = (H - 1 - y) * W; for (let x = 0; x < W; x++) { const i = y * W + x, k = (r + x) * 2; D[k] = LUT[Math.min(4096, F[i] * HS * 4096 | 0)]; D[k + 1] = LUT[G[i] << 4]; } } await rest(); }
    tex.needsUpdate = true; A.ready = true; performance.mark('reliefs-hundred-ready');
  };
  return A;
}
function stamp(F, m, t) {
  const [px, pf, pw, ph] = PANEL[t.p], xa = Math.round((px + 0.01) * PPM), xb = Math.round((px + pw - 0.01) * PPM), ya = Math.max(0, Math.round((pf - ph) * PPM)), yb = Math.round(pf * PPM);
  const ox = t.x * PPM + t.d * m.o[0] * t.s * PPM, oy = t.foot * PPM - m.o[1] * t.s * PPM, gain = Math.min(1.7, Math.max(1, t.s * 0.62)) * t.g;
  const nx = Math.floor((m.nx - 1) / RES), ny = Math.floor((m.ny - 1) / RES), h = m.h, w = m.nx;
  for (let j = 0; j < ny; j++) { const y = Math.floor(oy - j - 0.5); if (y < ya || y >= yb) continue; const b = j * RES, jb = b | 0, fb = b - jb;
    for (let i = 0; i < nx; i++) { const a = i * RES, ia = a | 0, fa = a - ia, k = jb * w + ia, v = ((h[k] * (1 - fa) + h[k + 1] * fa) * (1 - fb) + (h[k + w] * (1 - fa) + h[k + w + 1] * fa) * fb) * gain; if (v < 0.0006) continue; const x = Math.floor(ox + t.d * (i + 0.5)); if (x < xa || x >= xb) continue; const q = y * W + x; if (F[q] < v) F[q] = v; } }
}
// ------------------------------------------------------------------ the drawn ornament
function drawn(F, O) {
  const area = (x0, x1, y0, y1, f) => { for (let j = Math.max(0, Math.round(y0 * PPM)); j < y1 * PPM; j++) for (let i = Math.round(x0 * PPM); i < x1 * PPM; i++) { const h = f((i + 0.5) / PPM, (j + 0.5) / PPM), q = j * W + i; if (h > F[q]) F[q] = h; } };
  const ros = (dx, dy, R) => { const d = Math.hypot(dx, dy); if (d > R) return 0; if (d < R * 0.24) return 0.012; const a = Math.atan2(dy, dx) / (Math.PI / 6), k = Math.abs(a - Math.round(a)), w = Math.sin(Math.min(1, d / R * 1.08) * Math.PI * 0.62); return k < 0.44 * w ? 0.0105 * Math.sqrt(1 - (k / 0.46) ** 2) : 0.002; };
  // a band of twelve-petalled rosettes between fillets, along x or along y
  const bandH = (x0, x1, yc, h = BAND) => { const n = Math.round((x1 - x0) / (h * 0.98)), p = (x1 - x0) / n; O?.band(x0, x1, yc - h / 2, yc + h / 2, n); area(x0, x1, yc - h / 2, yc + h / 2, (u, v) => { const c = v - yc; if (Math.abs(c) > h / 2 - 0.009) return 0.011; const k = Math.floor((u - x0) / p) + 0.5; return ros(u - x0 - k * p, c, h * 0.37); }); };
  const bandV = (xc, y0, y1, h = BAND) => { const n = Math.round((y1 - y0) / (h * 0.98)), p = (y1 - y0) / n; O?.band(xc - h / 2, xc + h / 2, y0, y1, n, true); area(xc - h / 2, xc + h / 2, y0, y1, (u, v) => { const c = u - xc; if (Math.abs(c) > h / 2 - 0.009) return 0.011; const k = Math.floor((v - y0) / p) + 0.5; return ros(c, v - y0 - k * p, h * 0.37); }); };
  const pole = (x, y0, y1, r = 0.022) => (O?.area(x - r, x + r, y0, y1, (u, v) => (Math.floor(v / 0.09) % 4 ? 'yellow' : 'red')), area)(x - r, x + r, y0, y1, (u) => 0.022 * Math.sqrt(Math.max(0, 1 - ((u - x) / r) ** 2)) + 0.006);
  // the canopy: rows of beasts between rosette bands, the winged ring in each, the net of tassels below
  const canopy = (x0, x1, yb, rows, rh) => {
    let y = yb; O?.area(x0, x1, y - 0.16 - rows * (0.08 + rh), y, (u, v) => (v > yb - 0.16 ? (Math.floor(u * 30) % 2 ? 'red' : 'blue') : 'yellow')); area(x0, x1, y - 0.16, y, (u, v) => { const t = (y - v) / 0.16, a = (u - v) * 26, c = (u + v) * 26, g = Math.min(Math.abs(a - Math.round(a)), Math.abs(c - Math.round(c))); return t > 0.35 ? (g < 0.16 ? 0.011 : 0.004) : ((u * 30) % 1 + 1) % 1 < 0.62 ? 0.012 : 0; }); y -= 0.16;
    for (let r = 0; r < rows; r++) { bandH(x0, x1, y - 0.04, 0.08); y -= 0.08 + rh; const cy = y + rh / 2, cx = (x0 + x1) / 2; area(cx - 0.3, cx + 0.3, cy - rh / 2, cy + rh / 2, (u, v) => { const dx = Math.abs(u - cx), dy = v - cy, d = Math.hypot(dx, dy); if (d < 0.045) return Math.abs(d - 0.033) < 0.008 ? 0.013 : 0.007; return dx < 0.28 && Math.abs(dy) < 0.045 * (1 - dx * 1.6) ? 0.006 + 0.004 * (Math.abs(((dx * 40) % 1) - 0.5) > 0.2 ? 1 : 0) : 0; }); }
    bandH(x0, x1, y - 0.04, 0.08);
  };
  { const [x, f, w] = PANEL.aud; for (let r = 0; r <= 5; r++) bandH(x + 0.01, x + w - 0.01, f - r * ROW - BAND / 2 - 0.01); for (const e of [0.07, w - 0.07]) bandV(x + e, f - 8.08, f - 0.13); bandH(x + 0.01, x + w - 0.01, f - 8.05);
    const A = f - 5 * ROW - BAND; pole(x + 0.5, A - 1.95, A); pole(x + 2.79, A - 1.95, A); canopy(x + 0.42, x + 2.87, A - 1.86, 2, 0.24); }
  { const [x, f, w] = PANEL.dais, cx = x + w / 2;
    // the dais: its rails, the turned legs with the lion's foot on a fluted drum
    // its paint is attested by samples of 1975: the fringe's rings blue and red, the newel blue, the bell-shaped members' ridges red and blue by turns (NOTES.md); the lion's foot and the collar yellow (A)
    const LEG = (h) => (h > 2.95 ? 'blue' : h > 2.05 ? (Math.floor((h - 2.05) / 0.225) % 2 ? 'red' : 'blue') : h > 1.2 ? 'blue' : h > 0.62 ? 'yellow' : h > 0.05 ? (Math.floor((h - 0.05) / 0.19) % 2 ? 'blue' : 'red') : 'yellow');
    O?.area(x + 0.01, x + 0.53, f - 3.54, f, (u, v) => LEG(f - v)).area(x + w - 0.53, x + w - 0.01, f - 3.54, f, (u, v) => LEG(f - v)).area(x + 0.03, x + w - 0.03, f - 3.76, f - 3.52, () => 'red'); for (const h of [1.16, 2.36]) O?.area(x + 0.5, x + w - 0.5, f - h - 0.09, f - h, () => 'red');
    for (const [h, t] of [[1.16, 0.09], [2.36, 0.09]]) area(x + 0.5, x + w - 0.5, f - h - t, f - h, (u, v) => 0.012 + 0.018 * Math.sqrt(Math.max(0, 1 - ((v - (f - h - t / 2)) / (t / 2)) ** 2)));
    area(x + 0.03, x + w - 0.03, f - 3.76, f - 3.52, (u, v) => 0.012 + 0.035 * Math.sqrt(Math.max(0, 1 - ((v - (f - 3.64)) / 0.12) ** 2)));
    const leg = (y) => { if (y > 2.95) return [0.19, 1]; if (y > 2.05) { const q = (y - 2.05) / 0.225, z = q - Math.floor(q); return [0.17 + 0.07 * Math.sqrt(Math.max(0, 1 - (2 * z - 1) ** 2)), 1]; } if (y > 1.2) return [0.13 + 0.09 * Math.abs(Math.cos((y - 1.2) * 3.4)), 1]; if (y > 1.06) return [0.24, 1]; if (y > 0.62) return [0.25 - 0.05 * (1.06 - y), 2]; if (y > 0.05) { const q = (y - 0.05) / 0.19, z = q - Math.floor(q); return [0.12 + 0.08 * Math.sqrt(Math.max(0, 1 - (2 * z - 1) ** 2)), 1]; } return [0.24, 1]; };
    for (const c of [x + 0.27, x + w - 0.27]) area(c - 0.26, c + 0.26, f - 3.54, f, (u, v) => { const [r, k] = leg(f - v), d = (u - c) / r; if (Math.abs(d) > 1) return 0; const q = 0.012 + 0.05 * Math.sqrt(1 - d * d); return k === 2 ? q - 0.012 * (Math.abs(((d * 5) % 1 + 1) % 1 - 0.5) > 0.36 ? 1 : 0) : q; });
    pole(x + 0.45, f - 5.75, f - 3.76); pole(x + w - 0.45, f - 5.75, f - 3.76); canopy(x + 0.3, x + w - 0.3, f - 5.68, 2, 0.19); }
}
// ------------------------------------------------------------------ what time took (today)
function losses(F, G) {
  const r = rnd(7.77);
  const gone = (cx, cy, rx, ry, floor, jag = 0.5) => {
    for (let y = Math.max(0, (cy - ry * 1.6) * PPM | 0); y < Math.min(H, (cy + ry * 1.6) * PPM); y++) for (let x = Math.max(0, (cx - rx * 1.6) * PPM | 0); x < Math.min(W, (cx + rx * 1.6) * PPM); x++) {
      const u = x / PPM, v = y / PPM, d = Math.hypot((u - cx) / rx, (v - cy) / ry) + (vn(u * 9, v * 9, cx * 7) - 0.5) * jag + (vn(u * 34, v * 34, cy) - 0.5) * 0.18; if (d > 1) continue;
      const q = y * W + x, bed = Math.max(0, floor * 0.5 - 0.004 + 0.009 * vn(u * 6, v * 6, 3.3) + 0.005 * vn(u * 19, v * 19, 1.3)); if (F[q] > bed || d < 0.93) { F[q] = Math.min(F[q], bed); G[q] = 255; } } };
  const Q = (p, x, y, rx, ry, fl = 0.005, j) => gone(PANEL[p][0] + x, PANEL[p][1] - y, rx, ry, fl, j);
  // the plates: the audience's lower half eaten away along the foot, the second row of guards shattered in its middle; the king's face hacked in the south
  Q('aud', 0.5, 5.35, 0.5, 0.2, 0.006, 0.8); Q('aud', 2.6, 5.4, 0.55, 0.28, 0.006, 0.8); Q('aud', 1.5, 1.6, 0.35, 0.42, 0.008, 0.8); Q('aud', 2.7, 1.35, 0.3, 0.4, 0.008, 0.8); Q('aud', 1.0, 0.2, 0.7, 0.14); Q('aud', 0.15, 2.9, 0.16, 0.5); Q('aud', 3.1, 4.6, 0.14, 0.4);
  Q('dais', 1.35, 5.22, 0.13, 0.16, 0.012); Q('dais', 1.62, 4.7, 0.2, 0.5, 0.01, 0.8); for (let i = 0; i < 4; i++) Q('dais', 0.84 + i * 0.44, 3.22, 0.06, 0.06, 0.01); Q('dais', 0.5, 2.1, 0.3, 0.3, 0.01, 0.8); Q('dais', 1.6, 0.25, 0.5, 0.25, 0.008, 0.9);
  for (const p of ['griffin', 'monster', 'lion', 'bull']) { Q(p, 1.45, 2.75, 0.2, 0.2, 0.012); Q(p, 1.1 + r() * 0.1, 2.75, 0.1, 0.13, 0.014); Q(p, 1.9, 0.4, 0.3, 0.2, 0.012); } Q('monster', 1.7, 2.6, 0.35, 0.35, 0.01, 0.9); Q('bull', 0.95, 0.75, 0.3, 0.14, 0.012); Q('guards', 1.98, 2.55, 0.14, 0.13, 0.012); Q('guards', 1.0, 0.3, 0.4, 0.2, 0.01);
  for (const p of Object.keys(PANEL)) { const [x, f, w, h] = PANEL[p], n = p === 'aud' ? 60 : p === 'dais' ? 36 : 16; for (let i = 0; i < n; i++) gone(x + r() * w, f - r() * h, 0.012 + r() * r() * 0.08, 0.012 + r() * r() * 0.07, 0.004 + r() * 0.01); }
  const row = new Float32Array(W); for (let y = 1; y < H - 1; y++) { for (let x = 1; x < W - 1; x++) { const q = y * W + x; row[x] = F[q] ? (F[q] * 4 + F[q - 1] + F[q + 1] + F[q - W] + F[q + W]) / 8 : (F[q - 1] + F[q + 1]) * 0.12; } for (let x = 1; x < W - 1; x++) F[y * W + x] = row[x] * 0.95; }
}
// ------------------------------------------------------------------ the carved faces: a grid on the plane through O along T (the atlas' +x), looking along N
export class CarvedFaces {
  constructor() { this.p = []; this.n = []; this.uv = []; this.t = []; this.s = []; this.i = []; }
  add(map, name, { O, T, N, u0 = 0, u1 = null, hi = null, step = 0.05, id = 0.4 }) {
    const [ax, af, aw, ah] = PANEL[name], o = map(0, 0, 0), M = (v) => { const q = map(...v); return [q[0] - o[0], q[1] - o[1], q[2] - o[2]]; }, t = M(T), n = M(N), E = u1 ?? aw, Hh = hi ?? ah;
    const nu = Math.max(1, Math.ceil((E - u0) / step)), nv = Math.max(1, Math.ceil(Hh / step)), b = this.p.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = u0 + (E - u0) * i / nu, v = Hh * j / nv;
      this.p.push(...map(O[0] + T[0] * u, O[1] + v, O[2] + T[2] * u)); this.n.push(...n); this.t.push(...t); this.s.push(id, 0); this.uv.push((ax + Math.min(aw - 0.004, Math.max(0.004, u))) / MX, 1 - (af - v) / MY); }
    const f = t[0] * n[2] - t[2] * n[0] > 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + nu + 1; if (f) this.i.push(a, a + 1, c + 1, a, c + 1, c); else this.i.push(a, c + 1, a + 1, a, c, c + 1); }
  }
  build() { const g = new BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new Float32BufferAttribute(a, n)); A('position', this.p, 3); A('normal', this.n, 3); A('aUv', this.uv, 2); A('aT', this.t, 3); A('aS', this.s, 2); g.setIndex(this.i); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
}
