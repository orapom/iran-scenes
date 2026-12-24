// The Tripylon's relief atlas (part 7): its carved faces at true size in one height texture, 16 x 10.25 m at 256 texels a metre, made the Tachara's way (tachara-atlas.js): figures sculpted
// in the shared relief workers when a visitor first comes near and stamped in, ornament drawn here. Rosette bands and the southern stair's food-bearers come from the Tachara's atlas.
//   dK      the northern and southern doorways: the king with staff and flower under the parasol, two attendants behind, the winged symbol above (2.4 x 6.3 m)
//   dE      the eastern doorway: the king enthroned, the prince behind him, on a dais carried by twenty-eight throne-bearers in three rows; canopy, winged symbol
//   nC      the northern stair's middle: a blank panel between two frames of four guards, over it sphinxes and palmettes; nF, nS the outer front: three guards, the lion on the bull and palmettes
//   nT      the lion on the bull lying along the inner front's slope; nE two of the ends' guards; ush two ushers with staffs
//   persS, persF, medeS, medeF   the Persian and the Median nobles, climbing (stage by stage, two steps each) and on the level; guardP the portico's forty guards, the first twenty with shields; sG the southern stair's guards
// The panels the masons left without text stay blank, as they are.
import { DataTexture, RGFormat, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, ClampToEdgeWrapping, DataUtils } from 'three';
import { sculptHeight } from './apadana-sculpt.js';
import { atlasJob } from './atlas-worker.js';
import { personSolids } from './apadana-figures.js';
import { FIG } from './tachara-figures.js';
import { king, bearer } from './hundred-figures.js';
import { winged, prince, noble, lionS, draped, jamb } from './tripylon-figures.js';
import { standingFight, lyingFight, sphinxSeated } from './tripylon-beasts.js';
import { rnd, vn } from './tachara-geo.js';
import { Paint, paintStamps, parasol, BLANK } from './relief-paint.js';
import { ReliefPanel, PANEL as TAP, MY as TMY } from './tachara-atlas.js';
import { NS } from './tripylon-plan.js';

export const MX = 16, MY = 10.25, PPM = 256, HS = 8, CELL = NS.T * 2;
const W = MX * PPM, H = MY * PPM;
export const PANEL = {   // metres: [left, foot line (from the top), width, height]; the figures look toward +x
  dK: [0.02, 6.34, 2.4, 6.3], dE: [2.46, 6.34, 2.4, 6.3], nC: [4.9, 3.42, 7.3, 3.36], nF: [12.3, 2.64, 3.35, 2.6], nE: [12.3, 5.32, 1.74, 2.6], ush: [14.1, 3.75, 0.36, 0.98], nS: [4.9, 6.02, 6.9, 2.55], nT: [0.02, 7.64, 4.9, 1.26], sG: [5.0, 7.3, 2.42, 0.9],
  persS: [0.02, 8.5, 7.3, 0.82], persF: [7.4, 8.5, 8.5, 0.82], medeS: [0.02, 9.36, 7.3, 0.82], medeF: [7.4, 9.36, 8.5, 0.82], guardP: [0.02, 10.2, 7.94, 0.8],
};
const NATIONS = [['cap', 'tunic'], ['hood', 'tunic'], ['pointed', 'long'], ['hood', 'tunic'], ['fillet', 'tunic'], ['pointed', 'tunic'], ['fillet', 'tunic'], ['bare', 'tunic'], ['cap', 'tunic'], ['fillet', 'dhoti'], ['bare', 'dhoti'], ['phryg', 'short'], ['fillet', 'tunic'], ['curly', 'long']];
const SOL = {
  winged, prince, throned: king, lionS, standingFight, lyingFight, sphinxSeated,
  // the great guards (g...) and the small ones of the portico and the southern stair
  gPers: () => draped({ hat: 'fluted', dress: 'robe', hold: 'spear', quiver: false }, true), gPersQ: () => draped({ hat: 'fluted', dress: 'robe', hold: 'spear' }, true), gMede: () => draped({ hat: 'cap', dress: 'tunic', hold: 'spear' }, true),
  pers: () => draped({ hat: 'fluted', dress: 'robe', hold: 'spear', quiver: false }), persQ: () => draped({ hat: 'fluted', dress: 'robe', hold: 'spear' }), persV: () => draped({ hat: 'fluted', dress: 'robe', hold: 'spear', v: 1 }),
  ...Object.fromEntries([...'abcd'].map((k, v) => ['gPers' + k, () => draped({ hat: 'fluted', dress: 'robe', hold: 'spear', quiver: false, v })])),
  king: () => jamb('king'), attendant: () => jamb('attendant'), whisk: () => jamb('whisk'),
  usher: () => draped({ hat: 'fluted', dress: 'robe', hold: 'staff', quiver: false }),
};
const solids = (f) => (f[0] === '#' ? bearer(...NATIONS[+f.slice(1)], +f.slice(1) % 2) : /^[PM]\d$/.test(f) ? noble(f[0], +f[1]) : (SOL[f] || FIG[f])());
const STAMPS = (() => {
  const T = [], at = (p, f, x, y, d, s, g = 1) => T.push({ f, x: PANEL[p][0] + x, foot: PANEL[p][1] - y, d, s, p, g }), r = rnd(4.4), pick = (k) => k + Math.floor(r() * 5.99);
  at('dK', 'whisk', 0.4, 0.02, 1, 3.2); at('dK', 'attendant', 0.74, 0.0, 1, 3.3); at('dK', 'king', 1.5, 0.0, 1, 3.8); at('dK', 'winged', 1.2, 4.7, 1, 1.0, 2.0);
  for (let t = 0; t < 3; t++) { const n = t === 1 ? 10 : 9; for (let i = 0; i < n; i++) at('dE', '#' + ((t * 9 + i * 5) % 14), 0.27 + (i + 0.5) * 1.86 / n, 0.03 + t * 0.465, 1, 0.44, 1.35); }
  at('dE', 'prince', 0.44, 1.52, 1, 2.4); at('dE', 'throned', 0.86, 1.52, 1, 1.26, 1.5); at('dE', 'winged', 1.2, 4.84, 1, 0.98, 2.0);
  for (let t = 0; t < 2; t++) for (let i = 0; i < 5; i++) for (const d of [-1, 1]) at('dE', 'lionS', 1.2 - d * (0.27 + i * 0.165), 4.33 + t * 0.235, d, 0.27, 0.7);
  for (let i = 0; i < 4; i++) { at('nC', 'gPers' + 'acbd'[i], 0.58 + i * 0.615, 0.2, 1, 1.94, 1.35); at('nC', 'gPers' + 'bdca'[i], 6.72 - i * 0.615, 0.2, -1, 1.94, 1.35); } at('nC', 'sphinxSeated', 2.24, 2.52, 1, 1.06, 1.35); at('nC', 'sphinxSeated', 5.06, 2.52, -1, 1.06, 1.35);
  at('nF', 'gPersQ', 1.62, 0.17, -1, 1.94, 1.35); at('nF', 'gMede', 2.24, 0.17, -1, 1.94, 1.35); at('nF', 'gPersQ', 2.86, 0.17, -1, 1.94, 1.35); at('nE', 'gPersQ', 0.46, 0.17, 1, 1.94, 1.35); at('nE', 'gMede', 1.32, 0.17, 1, 1.94, 1.35);
  at('nS', 'standingFight', 2.93, 0.15, 1, 1, 1.75); at('nT', 'lyingFight', 2.78, 0.07, 1, 1, 1.5); at('ush', 'usher', 0.11, 0.03, 1, 0.94); at('ush', 'usher', 0.21, 0.03, 1, 0.94);
  for (let k = 0; k < 10; k++) for (const [p, c] of [['persS', 'P'], ['medeS', 'M']]) { at(p, pick(c), k * CELL + 0.1, 0.012, r() < 0.16 ? -1 : 1, 0.785); at(p, pick(c), k * CELL + 0.32, 0.012, r() < 0.12 ? -1 : 1, 0.785); at(p, pick(c), k * CELL + 0.55, NS.R + 0.008, r() < 0.16 ? -1 : 1, 0.69); }
  for (let i = 0; i < 33; i++) for (const [p, c] of [['persF', 'P'], ['medeF', 'M']]) at(p, pick(c), 0.14 + i * 0.2535, 0.012, r() < 0.16 ? -1 : 1, 0.75);
  for (let i = 0; i < 40; i++) at('guardP', i % 2 ? 'persV' : 'pers', 0.1 + i * 0.1975, 0.01, 1, 0.68); for (let i = 0; i < 9; i++) at('sG', i % 2 ? 'persV' : 'persQ', 0.13 + i * 0.262, 0.02, 1, 0.83);
  return T;
})();
const ATL = {}, RES = 0.6;
export function tripylonAtlas(era = 'today') {
  if (ATL[era]) return ATL[era];
  const C = era === 'complete', D = new Uint16Array(W * H * 2), tex = new DataTexture(D, W, H, RGFormat, HalfFloatType);
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping; tex.magFilter = LinearFilter; tex.minFilter = LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8;
  const A = ATL[era] = { tex, MX, MY, HS, era, ready: false, started: false, paint: C ? new Paint(MX, MY, { ground: ['blue', 0.8] }) : null };
  A.start = async () => {
    if (A.started) return; A.started = true; performance.mark('reliefs-tripylon-start'); if (await atlasJob('tripylon', [era], A)) { A.ready = true; performance.mark('reliefs-tripylon-ready'); return; }
    const F = new Float32Array(W * H), Q = new Uint8Array(W * H), LUT = new Uint16Array(4097); for (let i = 0; i < 4097; i++) LUT[i] = DataUtils.toHalfFloat(i / 4096);
    const rest = () => new Promise((r) => setTimeout(r, 0)), maps = new Map(), keys = [...new Set(STAMPS.map((t) => t.f + ':' + t.s))];
    // the stair's ground blue, thinner than the Apadana's (nothing is reported here); the great doorways' bare stone, where only the figures' paint was found (NOTES.md)
    const O = A.paint?.begin(); if (O) for (const p of ['dK', 'dE']) { const [x, f, w, h] = PANEL[p]; O.ground(x, x + w, Math.max(0, f - h), f, 'blue', 0); }
    for (const _ of drawn(F, O)) await rest();
    await Promise.all(keys.map(async (k) => { const [f, s] = k.split(':'); maps.set(k, await sculptHeight(solids(f), 1 / (PPM * RES * s), 'tripylon')); })); performance.mark('reliefs-tripylon-heights');
    let n = 0; for (const t of STAMPS) { stamp(F, maps.get(t.f + ':' + t.s), t); if (++n % 10 === 0) await rest(); }
    for (const p of ['dK', 'dE']) { const [x, f, w, h] = PANEL[p], a = Math.round(x * PPM), e = Math.round((x + w) * PPM); for (let y = Math.max(0, (f - h) * PPM | 0); y < f * PPM; y++) for (let i = 0; i < 12; i++) { F[y * W + a + i] *= i / 12; F[y * W + e - 1 - i] *= i / 12; } }
    if (O) { await paintStamps(O, STAMPS, solids, PANEL); O.done(); } if (!C) for (const _ of losses(F, Q)) await rest();
    for (let y0 = 0; y0 < H; y0 += 256) { for (let y = y0; y < Math.min(H, y0 + 256); y++) { const r = (H - 1 - y) * W; for (let x = 0; x < W; x++) { const i = y * W + x, k = (r + x) * 2; D[k] = LUT[Math.min(4096, F[i] * HS * 4096 | 0)]; D[k + 1] = LUT[Q[i] << 4]; } } await rest(); }
    tex.needsUpdate = true; A.ready = true; performance.mark('reliefs-tripylon-ready');
  };
  return A;
}
const OVER = { king: 1, attendant: 1 };   // these hide the figure behind them
const TALL = { king: 1, throned: 1, winged: 1, standingFight: 1, lyingFight: 1 };
function stamp(F, m, t) {
  const [px, pf, pw, ph] = PANEL[t.p], xa = Math.round((px + 0.008) * PPM), xb = Math.round((px + pw - 0.008) * PPM), ya = Math.max(0, Math.round((pf - ph) * PPM)), yb = Math.round(pf * PPM);
  const ox = t.x * PPM + t.d * m.o[0] * t.s * PPM, oy = t.foot * PPM - m.o[1] * t.s * PPM, gain = (TALL[t.f] && t.f !== 'king' ? 1 : Math.min(2.0, Math.max(1, t.s * 0.62))) * t.g;
  const nx = Math.floor((m.nx - 1) / RES), ny = Math.floor((m.ny - 1) / RES), h = m.h, w = m.nx;
  for (let j = 0; j < ny; j++) { const y = Math.floor(oy - j - 0.5); if (y < ya || y >= yb) continue; const b = j * RES, jb = b | 0, fb = b - jb;
    for (let i = 0; i < nx; i++) { const a = i * RES, ia = a | 0, fa = a - ia, k = jb * w + ia, v = ((h[k] * (1 - fa) + h[k + 1] * fa) * (1 - fb) + (h[k + w] * (1 - fa) + h[k + w + 1] * fa) * fb) * gain; if (v < 0.0006) continue; const x = Math.floor(ox + t.d * (i + 0.5)); if (x < xa || x >= xb) continue; const q = y * W + x; if (F[q] < v || OVER[t.f]) F[q] = v; } }
}
// ------------------------------------------------------------------ the drawn ornament
function* drawn(F, O) {
  const area = (x0, x1, y0, y1, f) => { for (let j = Math.max(0, Math.round(y0 * PPM)); j < Math.min(H, y1 * PPM); j++) for (let i = Math.round(x0 * PPM); i < x1 * PPM; i++) { const h = f((i + 0.5) / PPM, (j + 0.5) / PPM), q = j * W + i; if (h > F[q]) F[q] = h; } };
  const ros = (dx, dy, R) => { const d = Math.hypot(dx, dy); if (d > R) return 0; if (d < R * 0.24) return 0.013; const a = Math.atan2(dy, dx) / (Math.PI / 6), k = Math.abs(a - Math.round(a)), w = Math.sin(Math.min(1, d / R * 1.08) * Math.PI * 0.62); return k < 0.44 * w ? 0.0115 * Math.sqrt(1 - (k / 0.46) ** 2) : 0.002; };
  // in a panel's own metres: x from its left, y over its foot line
  const on = (p) => { const [ax, af] = PANEL[p], A = (x0, x1, y0, y1, f) => area(ax + x0, ax + x1, af - y1, af - y0, (u, v) => f(u - ax, af - v)); return {
    A, H: (x0, x1, yc, h = 0.13) => { const n = Math.max(1, Math.round((x1 - x0) / h)), q = (x1 - x0) / n; O?.band(ax + x0, ax + x1, af - yc - h / 2, af - yc + h / 2, n); A(x0, x1, yc - h / 2, yc + h / 2, (u, v) => { const c = v - yc; if (Math.abs(c) > h / 2 - 0.011) return 0.012; const k = Math.floor((u - x0) / q) + 0.5; return ros(u - x0 - k * q, c, h * 0.38); }); },
    V: (xc, y0, y1, h = 0.13) => { const n = Math.max(1, Math.round((y1 - y0) / h)), q = (y1 - y0) / n; O?.band(ax + xc - h / 2, ax + xc + h / 2, af - y1, af - y0, n, true); A(xc - h / 2, xc + h / 2, y0, y1, (u, v) => { const c = u - xc; if (Math.abs(c) > h / 2 - 0.011) return 0.012; const k = Math.floor((v - y0) / q) + 0.5; return ros(c, v - y0 - k * q, h * 0.38); }); },
    frame: (x0, x1, y0, y1, w = 0.018) => (O?.ground(ax + x0, ax + x1, af - y1, af - y0, 'blue', BLANK), A)(x0, x1, y0, y1, (u, v) => (Math.min(u - x0, x1 - u, v - y0, y1 - v) < w ? 0.013 : 0)),
    // the guards' tall shield before the body: a long oval with a round notch in each side, a rim, a boss
    shield: (cx, cy, w, h, d) => A(cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2, (u, v) => { const x = (u - cx) / (w / 2), y = (v - cy) / (h / 2), r = Math.hypot(x, y), n = Math.hypot((Math.abs(x) - 0.84) * w, y * h) / 2; if (r > 1 || n < w * 0.075) return 0; const e = Math.min((1 - r) * w / 2, n - w * 0.075), b = Math.hypot(x * w, y * h) / 2 / (w * 0.2); return d * (0.72 + 0.2 * Math.sqrt(1 - r * r) + (e < w * 0.06 ? 0.08 : 0) + (b < 1 ? 0.16 * Math.sqrt(1 - b * b) : 0)); }),
    // palm trunks side by side: stacked upturned scales, a fan of leaves at the head (the plates)
    palm: (x0, x1, y0, y1, p = 0.21, sc = 0.118) => { const n = Math.max(1, Math.round((x1 - x0) / p)), q0 = (x1 - x0) / n, h = y1 - y0; O?.palms(ax + x0, ax + x1, af - y1, af - y0, n, 0.13); A(x0, x1, y0, y1, (u, v) => { const k = Math.floor((u - x0) / q0) + 0.5, dx = (u - x0 - k * q0) / q0, y = v - y0, top = h - 0.13;
      if (y > top) { const dy = (y - top) / q0, d = Math.hypot(dx, dy); if (d < 0.17) return 0.017; if (d > 0.74 || Math.abs(dx) > 0.47) return 0; const a = Math.atan2(dx, dy) / 0.4, c = Math.abs(a - Math.round(a)); return c < 0.4 ? 0.016 * Math.sqrt(1 - (c / 0.42) ** 2) : 0.002; }
      const s = y / sc, c = s - Math.floor(s), d = Math.hypot(dx * 2.15, c); return d < 1 ? 0.006 + 0.018 * Math.max(0, 1 - Math.abs(d - 0.8) / 0.22) + (d < 0.4 ? 0.007 : 0) : 0; }); } }; };
  { const q = on('nC'), w = PANEL.nC[2]; for (const m of [0, 1]) { const X = (a, b) => (m ? [w - b, w - a] : [a, b]); q.H(...X(0.02, 2.95), 0.075, 0.13); q.H(...X(0.02, 2.95), 2.36, 0.14); q.V(X(0.085, 0.085)[0], 0.14, 2.29); q.V(X(2.88, 2.88)[0], 0.14, 2.29); q.palm(...X(0.05, 1.98), 2.52, 3.16); q.H(...X(0.02, 2.95), 3.25, 0.14); q.A(...X(0.02, 2.95), 2.44, 2.5, () => 0.011); } q.frame(3.0, w - 3.0, 0.06, 3.3); for (let i = 0; i < 4; i++) q.shield(6.74 - i * 0.615, 1.06, 0.56, 0.88, 0.075); } yield 0;
  { const q = on('nF'); q.H(0.02, 3.33, 0.075, 0.13); q.H(0.02, 3.33, 2.37, 0.14); for (const x of [0.085, 1.1, 3.265]) q.V(x, 0.14, 2.3); q.frame(0.2, 0.98, 0.2, 2.24); }
  { const q = on('nE'); q.H(0, 1.74, 0.075, 0.13); q.H(0, 1.74, 2.37, 0.14); } yield 0;
  // the outer front under the climbing parapet: stage by stage the band, under it rows of palms, then the lion
  { const q = on('nS'); q.H(0.02, 6.88, 0.075, 0.13); for (let k = 0; k < 10; k++) { const a = k * CELL, b = Math.min(6.87, a + CELL), top = (2 * k + 2) * NS.R + NS.par; q.H(a + 0.005, b - 0.005, top - 0.09, 0.14); if (a < 2.85) q.palm(a + 0.005, b - 0.005, 0.15, top - 0.18, 0.235, 0.165); } } yield 0;
  { const q = on('nT'); q.palm(0.2, 2.76, 0.0, 1.19); q.A(0, 4.9, 1.21, 1.26, () => 0.011); q.V(4.84, 0, 1.21, 0.1); } yield 0;
  for (const p of ['persS', 'medeS']) { const q = on(p); for (let k = 0; k < 10; k++) q.A(k * CELL, (k + 1) * CELL, 0.765, 0.8, () => 0.008); } for (const p of ['persF', 'medeF']) on(p).A(0, 8.5, 0.745, 0.765, () => 0.008); { const q = on('guardP'); q.A(0, 7.94, 0.69, 0.72, () => 0.008); for (let i = 0; i < 20; i++) q.shield(0.09 + i * 0.1975, 0.33, 0.168, 0.34, 0.046); } on('ush').frame(0.005, 0.355, 0.005, 0.975, 0.014);
  // the parasol: a flat ribbed cone, its tassels, the pole
  { const q = on('dK'), cx = 1.15, y0 = 4.05; { const [ax, af] = PANEL.dK; O?.area(ax + 0.1, ax + 2.2, af - y0 - 0.62, af - 2.1, parasol(ax + cx, 1.0, af - y0)); } q.A(0.1, 2.2, y0 - 0.32, y0 + 0.62, (u, v) => { const d = (u - cx) / 1.0, y = v - y0; if (Math.abs(d) < 0.05 && y < 0 && y > -0.3) return 0.03; if (Math.abs(d) > 1) return 0; const t = 0.5 * (1 - Math.abs(d)) ** 0.85 + 0.03; if (y > 0.0 && y < t) return 0.05 - 0.022 * Math.abs(d) + (Math.abs((((d * 9) % 1) + 1) % 1 - 0.5) > 0.42 ? -0.006 : 0); if (y <= 0 && Math.abs(d) < 0.45) { const a = Math.atan2(d, 0.12 - y) / 0.155, r = Math.hypot(d, 0.12 - y), c = Math.abs(a - Math.round(a)); return r > 0.15 && r < 0.36 - 0.05 * (Math.abs(a) % 2) && c < 0.34 ? 0.01 + 0.022 * Math.sqrt(1 - (c / 0.35) ** 2) : 0; } return y <= 0 && y > -0.03 ? 0.024 : 0; });
    const a = [0.98, 2.1], b = [cx, y0]; q.A(0.9, 1.25, a[1], b[1], (u, v) => { const t = (v - a[1]) / (b[1] - a[1]), d = Math.abs(u - (a[0] + (b[0] - a[0]) * t)); return d < 0.03 ? 0.036 * Math.sqrt(1 - (d / 0.032) ** 2) + (Math.abs(((v * 5) % 1) - 0.5) < 0.12 ? 0.008 : 0) : 0; }); } yield 0;
  // the eastern doorway: the dais with its rails and turned legs, the canopy with its net of tassels
  { const [ax, af] = PANEL.dE; O?.area(ax + 0.02, ax + 2.38, af - 1.52, af, (u, v) => (af - v > 1.38 || (af - v) % 0.465 < 0.04 && af - v > 0.4 ? 'red' : Math.min(u - ax, ax + 2.4 - u) < 0.25 ? (Math.floor((af - v) / 0.115) % 3 ? 'blue' : 'yellow') : null)).area(ax + 0.08, ax + 2.32, af - 4.8, af - 4.02, (u, v) => (af - v < 4.2 ? (Math.floor(u * 20) % 2 ? 'red' : 'blue') : 'yellow')); }
  { const q = on('dE'), round = (y0, y1, h) => (u, v) => h * Math.sqrt(Math.max(0, 1 - ((v - (y0 + y1) / 2) / ((y1 - y0) / 2)) ** 2)) + 0.006; for (const [a, b] of [[0.455, 0.5], [0.92, 0.965]]) q.A(0.2, 2.2, a, b, round(a, b, 0.012)); q.A(0.03, 2.37, 1.39, 1.52, round(1.39, 1.52, 0.022));
    for (const c of [0.13, 2.27]) { q.A(c - 0.11, c + 0.11, 0, 1.4, (u, v) => { const z = v / 0.115, k = z - Math.floor(z), r = v > 0.62 && v < 0.95 ? 0.1 - 0.04 * (v - 0.62) : 0.06 + 0.038 * Math.sqrt(Math.max(0, 1 - (2 * k - 1) ** 2)), d = (u - c) / r; return Math.abs(d) < 1 ? 0.008 + 0.026 * Math.sqrt(1 - d * d) : 0; }); q.A(c - 0.022, c + 0.022, 1.52, 4.1, (u) => 0.006 + 0.02 * Math.sqrt(Math.max(0, 1 - ((u - c) / 0.022) ** 2))); }
    q.A(0.08, 2.32, 4.02, 4.2, (u, v) => { const t = (v - 4.02) / 0.18, a = (u - v) * 20, c = (u + v) * 20, g = Math.min(Math.abs(a - Math.round(a)), Math.abs(c - Math.round(c))), z = (((u * 20) % 1) + 1) % 1; return t > 0.42 ? (g < 0.17 ? 0.017 : 0.004) : Math.abs(z - 0.5) < 0.18 + 0.2 * (1 - t / 0.42) ? 0.018 : 0; });
    for (const y of [4.255, 4.5, 4.735]) q.H(0.06, 2.34, y, 0.075); for (const y of [4.39, 4.625]) q.A(0.95, 1.45, y - 0.06, y + 0.07, (u, v) => { const dx = Math.abs(u - 1.2), dy = v - y, d = Math.hypot(dx, dy); if (d < 0.05) return Math.abs(d - 0.036) < 0.009 ? 0.016 : 0.008; return dx < 0.22 && Math.abs(dy - 0.012) < 0.04 * (1 - dx * 1.7) ? 0.01 : 0; }); }
}
// ------------------------------------------------------------------ what time took (today): the plates and the photographs
function* losses(F, Q) {
  const r = rnd(2.91);
  const gone = (cx, cy, rx, ry, floor, jag = 0.5) => { for (let y = Math.max(0, (cy - ry * 1.6) * PPM | 0); y < Math.min(H, (cy + ry * 1.6) * PPM); y++) for (let x = Math.max(0, (cx - rx * 1.6) * PPM | 0); x < Math.min(W, (cx + rx * 1.6) * PPM); x++) {
    const u = x / PPM, v = y / PPM, d = Math.hypot((u - cx) / rx, (v - cy) / ry) + (vn(u * 6, v * 6, cx * 7) - 0.5) * jag * 1.7 + (vn(u * 17, v * 17, cx) - 0.5) * 0.35 + (vn(u * 34, v * 34, cy) - 0.5) * 0.18; if (d > 1) continue;
    const q = y * W + x, bed = Math.max(0, floor * 0.5 - 0.004 + 0.009 * vn(u * 6, v * 6, 3.3) + 0.005 * vn(u * 19, v * 19, 1.3)); if (F[q] > bed || d < 0.93) { F[q] = Math.min(F[q], bed); Q[q] = 130; } } };
  const P = (p, x, y, rx, ry, fl = 0.006, j) => gone(PANEL[p][0] + x, PANEL[p][1] - y, rx, ry, fl, j);
  // the doorways: the king's and the attendants' faces hacked, the symbol's edges bitten; the eastern dais' bearers without heads and feet
  P('dK', 1.72, 3.35, 0.2, 0.2, 0.014, 0.8); P('dK', 0.9, 2.75, 0.11, 0.14, 0.014); P('dK', 0.55, 2.7, 0.1, 0.12, 0.014); P('dK', 2.3, 2.3, 0.22, 0.6, 0.01, 0.8); P('dK', 2.3, 5.4, 0.18, 0.3, 0.01, 0.8); P('dK', 0.15, 5.5, 0.18, 0.22, 0.01, 0.8); P('dK', 1.3, 6.2, 0.7, 0.13, 0.01, 0.9); yield 0;
  P('dE', 1.55, 3.4, 0.11, 0.14, 0.014); P('dE', 0.6, 3.6, 0.1, 0.12, 0.014); P('dE', 1.7, 2.2, 0.35, 0.3, 0.012, 0.9); P('dE', 0.2, 1.1, 0.2, 0.35, 0.01, 0.9); for (let t = 0; t < 3; t++) for (let i = 0; i < 9; i++) if (r() < 0.75) P('dE', 0.35 + i * 0.21, 0.4 + t * 0.465, 0.11, 0.045, 0.006, 0.9); yield 0;
  // the stairs (plates 63-72): a hole in the third guard, a block of the eastern nobles, chipped feet
  P('nC', 1.95, 1.22, 0.2, 0.13, 0.012, 0.8); P('nC', 6.9, 1.2, 0.2, 0.1, 0.012, 0.8); P('nC', 3.65, 3.0, 0.5, 0.12, 0.004, 0.9); P('nS', 6.0, 0.3, 0.3, 0.14, 0.006, 0.9); P('nF', 2.1, 1.25, 0.6, 0.06, 0.008, 0.9); P('persF', 3.4, 0.66, 0.34, 0.2, 0.008, 0.9); P('persS', 0.95, 0.42, 0.2, 0.26, 0.008, 0.9); P('persS', 1.7, 0.72, 0.16, 0.14, 0.008, 0.9); P('nT', 2.2, 0.95, 0.3, 0.2, 0.006, 0.9); P('nE', 0.9, 0.9, 0.35, 0.08, 0.008, 0.9);
  for (const p of Object.keys(PANEL)) { const [x, f, w, h] = PANEL[p], n = Math.round(w * h * 2.6); for (let i = 0; i < n; i++) gone(x + r() * w, f - r() * h, 0.01 + r() * r() * 0.07, 0.01 + r() * r() * 0.06, 0.004 + r() * 0.01); } yield 0;
  // the fronts' block joints
  for (const [p, H1, V1] of [['nC', [1.33, 2.44], [[1.5, 4.4, 5.9], [0.9, 2.97, 4.35, 6.4], [2.0, 3.65, 5.3]]], ['nF', [1.25], [[1.05], [2.4]]], ['nS', [1.3], [[2.1, 4.2, 5.8], [3.3, 5.1]]], ['nE', [1.3], [[0.88], []]], ['dK', [1.9, 3.75, 4.85], [[], [], [], []]], ['dE', [1.45, 3.95, 4.85], [[], [], [], []]]]) {
    const [ax, af, aw, ah] = PANEL[p]; for (let y = Math.max(0, (af - ah) * PPM | 0); y < af * PPM; y++) for (let x = ax * PPM | 0; x < (ax + aw) * PPM; x++) { const u = x / PPM - ax, v = af - y / PPM, wob = 0.006 * (vn(u * 5, v * 5, 2) - 0.5); let k = 0; while (k < H1.length && v > H1[k]) k++; let d = 9; for (const q of H1) d = Math.min(d, Math.abs(v - q + wob)); for (const q of V1[k]) d = Math.min(d, Math.abs(u - q + wob)); const ch = 0.0025 + 0.018 * Math.max(0, vn(u * 7, v * 7, 6) - 0.62); F[y * W + x] = d < ch ? 0 : F[y * W + x] + 0.006; } yield 0; }
  const row = new Float32Array(W); for (let y = 1; y < H - 1; y++) { for (let x = 1; x < W - 1; x++) { const q = y * W + x; row[x] = F[q] ? (F[q] * 4 + F[q - 1] + F[q + 1] + F[q - W] + F[q + W]) / 8 : (F[q - 1] + F[q + 1]) * 0.12; } for (let x = 1; x < W - 1; x++) F[y * W + x] = row[x] * 0.95; if (y % 400 === 0) yield 0; }
}
// the carved faces: the Tachara's builder reading this atlas' panels, its texture coordinates stretched to this atlas' height
export class TripylonPanel extends ReliefPanel {
  add(name, o) { const own = TAP[name], n = this.uv.length; TAP[name] = PANEL[name]; try { super.add(name, o); } finally { if (own) TAP[name] = own; else delete TAP[name]; } for (let i = n + 1; i < this.uv.length; i += 2) this.uv[i] = 1 - (1 - this.uv[i]) * TMY / MY; }
}
export const meta = {
  id: 'persepolis-site/tripylon-atlas', name: { fa: 'نقش‌برجسته‌های کاخ سه‌دروازه', en: 'The Tripylon\'s reliefs' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 16, d: 0.1, h: 10.25 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'],
};
// for the part viewer: the whole atlas, flat
export async function build(ctx = {}) {
  const [{ Mesh }, { stone }] = await Promise.all([import('three'), import('./tripylon-stone.js')]), a = tripylonAtlas(ctx.era), rp = new TripylonPanel(); a.start();
  for (const [k, [x, f]] of Object.entries(PANEL)) rp.add(k, { O: [x - MX / 2, MY - f, 0], T: [1, 0, 0], N: [0, 0, 1], step: 0.05 }); return new Mesh(rp.build(), stone({ fresh: ctx.era === 'complete', relief: a }));
}
