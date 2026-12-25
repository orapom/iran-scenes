// The tombs' relief atlas (part 9), one for each tomb and state: every carved face at true size in one height texture, 16 x 8.6 m at 256 texels a metre, made the Tachara's way (tachara-atlas.js): the
// figures (tomb-figures.js) sculpted in the shared relief workers when a visitor first comes near and stamped in, the ornament drawn here.
//   top     the whole upper register as one sheet, 10.9 x 8.5 m, x from its left edge, y from its foot: the throne carried by twenty-eight bearers in two rows and two more outside its legs, the king with
//           his bow on three steps, the fire on its altar, the winged symbol, the moon; on the frame at the sides the three weapon-bearers and the three mourners
//   sgu smu its side walls: three pairs of guards (left), three pairs of mourners (right); slo the portico's side walls: three pairs of guards
//   lion pal   a lion of the frieze; the palmette in its middle
// R the height (x HS, metres). G today: what is broken away; as built: the paint, 0.5 bare, toward 0 blue, toward 1 brown-red. The bands that carry text on the southern tomb stay plain (no text is made up).
import { DataTexture, RGFormat, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, ClampToEdgeWrapping, DataUtils } from 'three';
import { sculptHeight } from './apadana-sculpt.js';
import { atlasJob } from './atlas-worker.js';
import * as F9 from './tomb-figures.js';
import { rnd, vn } from './tachara-geo.js';
import { ReliefPanel, PANEL as TAP, MY as TMY } from './tachara-atlas.js';
import { REG } from './tomb-plan.js';

export const MX = 16, MY = 8.6, PPM = 256, HS = 8;
const W = MX * PPM, H = Math.round(MY * PPM), X0 = REG.w / 2 + 0.03;   // X0: the register's middle in the atlas
export const PANEL = { top: [0.03, 8.55, 10.9, 8.5], sgu: [11.0, 6.1, 1.98, 6.0], smu: [13.02, 6.1, 1.98, 6.0], slo: [11.0, 8.55, 0.02, 0.02], lion: [11.05, 6.75, 0.96, 0.49], pal: [12.05, 6.75, 0.42, 0.49] };
PANEL.slo = [15.0, 6.1, 0.98, 6.05];   // narrower than the wall (1.38): its two guards stand 0.49 m apart; the plain margins are the builder's
const TIER = [0.0, REG.rail2[1], REG.rail1[1] - 0.06];              // the three storeys' feet, frame and side walls alike
// the thirty: [headgear, dress, blade], as the survey's tables and plates have them, in kind
const FOLK = [['fluted', 'robe', 2], ['cap', 'tunic', 2], ['fillet', 'robe', 2], ['bare', 'tunic', 2], ['bare', 'tunic', 2], ['bare', 'tunic', 2], ['pointed', 'tunic', 2], ['hood', 'tunic', 2], ['bare', 'tunic', 0], ['bare', 'tunic', 0], ['bare', 'short', 1], ['bare', 'dhoti', 1], ['bare', 'dhoti', 1], ['pointed', 'tunic', 2],
  ['pointed', 'tunic', 2], ['cap', 'short', 0], ['fillet', 'short', 0], ['fillet', 'long', 1], ['bare', 'long', 0], ['hood', 'tunic', 2], ['hood', 'tunic', 2], ['bare', 'short', 0], ['fillet', 'short', 1], ['pointed', 'tunic', 2], ['phryg', 'tunic', 1], ['cap', 'short', 1], ['fillet', 'long', 0], ['curly', 'dhoti', 0], ['bare', 'short', 1], ['fillet', 'short', 1]];
const PITCH = 0.545, BS = 1.395 / 0.92;                              // the bearers' spacing, their size over the figure's
export const bearerX = (i) => (i - 6.5) * PITCH - 0.02;
const CROWN = { N: 0.075, S: 0.155, U: 0.0 };
function stamps(id) {
  const T = [], at = (p, f, x, y, d, s, g = 1, c = 0) => T.push({ f, x: (p === 'top' ? X0 : PANEL[p][0]) + x, foot: PANEL[p][1] - y, d, s, p, g, c });
  const U = id === 'U', ks = 2.72 / 0.98;
  at('top', 'king', -1.3, 4.5, 1, ks, 2.0, 1); at('top', 'symbol', 0.92, 6.38, 1, 1.0, 2.6); if (U) { at('top', 'spearBearer', -5.13, TIER[2] + 0.02, 1, 1.7, 1.8); return T; }
  for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) at('top', '#' + (r * 14 + i), bearerX(i), r ? 0.012 : REG.rail2[1] + 0.008, 1, BS * (r ? 1 : 0.985), 2.3, (i + r) % 3 - 1);
  at('top', '#28', -4.66, 0.012, 1, 1.38 / 0.92, 1.6, -1); at('top', '#29', 4.66, 0.012, -1, 1.38 / 0.92, 1.6, 1);
  at('top', 'spearBearer', -5.13, TIER[2] + 0.02, 1, 1.7, 1.8, 1); at('top', 'axeBearer', -5.12, TIER[1] + 0.02, 1, 1.72, 1.8, -1); at('top', 'guard', -5.13, 0.02, 1, 1.7, 1.8, 1);
  for (let t = 0; t < 3; t++) at('top', 'mourner', 5.11, TIER[t] + 0.02, -1, 1.74, 1.8, t % 2 ? -1 : 1);
  at('top', 'monster', -4.04, 3.5, -1, 0.98, 3.0); at('top', 'monster', 4.04, 3.5, 1, 0.98, 3.0);
  for (let t = 0; t < 3; t++) for (const [x, k] of [[0.42, 1], [1.2, 0]]) { at('sgu', 'guard', x, TIER[t] + 0.05, 1, 1.74, 1.9, k ? 1 : -1); at('smu', 'mourner', x + 0.08, TIER[t] + 0.05, 1, 1.78, 1.9, k ? -1 : 1); }
  for (let t = 0; t < 3; t++) for (const x of [0.22, 0.71]) at('slo', 'guard', x, 0.05 + t * 2.03, 1, 1.82, 1.9, x < 0.5 ? -1 : 1);
  at('lion', 'lion', 0.5, 0.012, 1, 0.98, 1.6);
  return T;
}
const solids = (f, id) => (f[0] === '#' ? F9.bearer(FOLK[+f.slice(1)][0], FOLK[+f.slice(1)][1], +f.slice(1) % 2, FOLK[+f.slice(1)][2]) : f === 'king' ? F9.king(CROWN[id], id === 'U') : F9[f]());
const ATL = {}, RES = 0.6;
export function tombAtlas(id = 'N', era = 'today') {
  if (id === 'U') era = 'today';   // it was left unfinished: the same in both states
  const K = id + era; if (ATL[K]) return ATL[K];
  const C = era === 'complete', D = new Uint16Array(W * H * 2), tex = new DataTexture(D, W, H, RGFormat, HalfFloatType);
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping; tex.magFilter = LinearFilter; tex.minFilter = LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8;
  if (C) { const h = DataUtils.toHalfFloat(0.5); for (let i = 1; i < D.length; i += 2) D[i] = h; }
  const A = ATL[K] = { tex, MX, MY, HS, id, era, both: id === 'U', ready: false, started: false };
  A.start = async () => {
    if (A.started) return; A.started = true; performance.mark(`reliefs-tomb${id}-start`); if (await atlasJob('tomb', [id, era], A)) { A.ready = true; performance.mark(`reliefs-tomb${id}-ready`); return; }
    const F = new Float32Array(W * H), Q = new Uint8Array(W * H).fill(C ? 128 : 0), LUT = new Uint16Array(4097); for (let i = 0; i < 4097; i++) LUT[i] = DataUtils.toHalfFloat(i / 4096);
    const rest = () => new Promise((r) => setTimeout(r, 0)), maps = new Map(), L = stamps(id), keys = [...new Set(L.map((t) => t.f + ':' + t.s))];
    for (const _ of drawn(F, C ? Q : null, id)) await rest();
    await Promise.all(keys.map(async (k) => { const [f, s] = k.split(':'); maps.set(k, await sculptHeight(solids(f, id), 1 / (PPM * RES * s), 'tombs')); })); performance.mark(`reliefs-tomb${id}-heights`);
    let n = 0; for (const t of L) { stamp(F, C ? Q : null, maps.get(t.f + ':' + t.s), t); if (++n % 6 === 0) await rest(); }
    if (!C) { for (const _ of losses(F, Q, id)) await rest(); for (const _ of weather(F, id)) await rest(); }
    for (let y0 = 0; y0 < H; y0 += 256) { for (let y = y0; y < Math.min(H, y0 + 256); y++) { const r = (H - 1 - y) * W; for (let x = 0; x < W; x++) { const i = y * W + x, k = (r + x) * 2; D[k] = LUT[Math.min(4096, F[i] * HS * 4096 | 0)]; D[k + 1] = LUT[Q[i] << 4]; } } await rest(); }
    tex.needsUpdate = true; A.ready = true; performance.mark(`reliefs-tomb${id}-ready`);
  };
  return A;
}
const CAPH = 0.121;                                                 // the highest the texture carries is 0.125 m
function stamp(F, Q, m, t) {
  const [px, pf, pw, ph] = PANEL[t.p], xa = Math.round((px + 0.004) * PPM), xb = Math.round((px + pw - 0.004) * PPM), ya = Math.max(0, Math.round((pf - ph) * PPM)), yb = Math.round(pf * PPM);
  const ox = t.x * PPM + t.d * m.o[0] * t.s * PPM, oy = t.foot * PPM - m.o[1] * t.s * PPM, gain = t.g * (t.s > 1.2 ? 1.35 : 1), nx = Math.floor((m.nx - 1) / RES), ny = Math.floor((m.ny - 1) / RES), h = m.h, w = m.nx, col = t.c > 0 ? 210 : 52;
  for (let j = 0; j < ny; j++) { const y = Math.floor(oy - j - 0.5); if (y < ya || y >= yb) continue; const b = j * RES, jb = b | 0, fb = b - jb;
    for (let i = 0; i < nx; i++) { const a = i * RES, ia = a | 0, fa = a - ia, k = jb * w + ia; let v = ((h[k] * (1 - fa) + h[k + 1] * fa) * (1 - fb) + (h[k + w] * (1 - fa) + h[k + w + 1] * fa) * fb) * gain; if (v < 0.0008) continue; const x = Math.floor(ox + t.d * (i + 0.5)); if (x < xa || x >= xb) continue;
      if (v > 0.09) v = 0.09 + (CAPH - 0.09) * (1 - Math.exp(-(v - 0.09) / (CAPH - 0.09))); const q = y * W + x; if (F[q] < v) { F[q] = v; if (Q && t.c) { const fy = j / ny; if (fy < 0.74 && fy > 0.05) Q[q] = col; } } } }
}
// ------------------------------------------------------------------ the drawn ornament: the throne's rails, the steps, the altar and its fire, the moon, the storeys' ledges, the palmette
function* drawn(F, Q, id) {
  const U = id === 'U', S = id === 'S', area = (x0, x1, y0, y1, f, p) => { for (let j = Math.max(0, Math.round(y0 * PPM)); j < Math.min(H, y1 * PPM); j++) for (let i = Math.max(0, Math.round(x0 * PPM)); i < x1 * PPM; i++) { const h = f((i + 0.5) / PPM, (j + 0.5) / PPM), q = j * W + i; if (h > F[q]) { F[q] = h; if (Q && p !== undefined) Q[q] = p; } } };
  const T = (x0, x1, y0, y1, f, p) => area(X0 + x0, X0 + x1, PANEL.top[1] - y1, PANEL.top[1] - y0, (u, v) => f(u - X0, PANEL.top[1] - v), p), flat = (h) => () => h, dome = (d, r, h) => (d < r ? h * Math.sqrt(1 - (d / r) ** 2) : 0);
  const [a0, a1] = REG.rail1, [b0, b1] = REG.rail2, L = 3.98;
  // the upper rail: a row of beads with pairs of rings between them, under it tongues edged by a raised rim, darts between; the strip below is the text's place
  { const n = 34, p = 2 * L / n, yb = a1 - 0.045; T(U ? 0.1 : -L, L, a1 - 0.09, a1, (u, v) => { const k = (u + L) / (p / 2), c = k - Math.floor(k) - 0.5; return Math.abs(c) < 0.3 ? 0.02 + 0.022 * Math.sqrt(Math.max(0, 1 - (c / 0.31) ** 2 - ((v - yb) / 0.05) ** 2)) : Math.abs(Math.abs(c) - 0.4) < 0.06 ? 0.036 : 0.012; });
    T(U ? 0.1 : -L, L, a0 + 0.13, a1 - 0.09, (u, v) => { const k = (u + L) / p, c = (k - Math.floor(k) - 0.5) * p, y = v - (a0 + 0.165), R = p * 0.4, r = y > R ? Math.abs(c) : Math.hypot(c, y - R), dart = Math.abs(Math.abs(c) - p / 2); if (r < R * 0.72) return 0.03 + 0.016 * Math.sqrt(1 - (r / (R * 0.72)) ** 2); if (r < R) return 0.012 + 0.03 * Math.sqrt(Math.max(0, 1 - ((r - R * 0.86) / (R * 0.15)) ** 2)); if (dart < 0.012 && y > -0.01) return 0.03; return y < 0.02 && dart < 0.03 * (1 + y / 0.03) ? 0.034 : 0.004; }, 70);
    if (U) T(-L, 0.1, a0, a1, flat(0.03)); }
  // the lower rail: pairs of scrolls, back to back, between groups of three upright bars; the strip below
  if (!U) { const n = 30, p = 2 * L / n; T(-L, L, b0 + 0.11, b1 - 0.01, (u, v) => { const k = (u + L) / p, c = (k - Math.floor(k) - 0.5) * p, m = (b0 + 0.11 + b1 - 0.01) / 2, hh = (b1 - b0 - 0.12) / 2, y = v - m; if (Math.abs(y) > hh - 0.012) return 0.03; const e = Math.abs(Math.abs(c) - p / 2); if (e < 0.013) return 0.034; if (e < 0.021) return 0.006; if (e < 0.034) return 0.027;
      const cy = Math.sign(y) * hh * 0.5, r = Math.hypot(c * 1.05, y - cy), a = Math.atan2((y - cy) * Math.sign(y), c), R = hh * 0.46, sp = ((r / R * 1.9 + a / (Math.PI * 2)) % 1 + 1) % 1; return r < R ? (r < R * 0.2 ? 0.032 : Math.abs(sp - 0.5) < 0.27 ? 0.03 : 0.008) : 0.008; }, 176); }
  yield 0;
  // the three steps under the king, the altar: three steps, a shaft in a double frame, three steps turned over, the fire
  for (let i = 0; i < 3; i++) T(-1.36 - 1.52 + i * 0.16, -1.36 + 1.52 - i * 0.16, a1, a1 + 0.18 * (i + 1), flat(0.075 - i * 0.012));
  { const x = 2.52, y0 = a1; if (!U || true) { for (let i = 0; i < 3; i++) { T(x - 0.52 + i * 0.1, x + 0.52 - i * 0.1, y0, y0 + 0.09 * (i + 1), flat(0.075 - i * 0.01)); T(x - 0.27 - i * 0.12, x + 0.27 + i * 0.12, y0 + 0.86 + i * 0.09, y0 + 0.86 + (i + 1) * 0.09, flat(0.05 + i * 0.02)); }
    T(x - 0.21, x + 0.21, y0 + 0.27, y0 + 0.86, (u, v) => { const d = Math.min(0.21 - Math.abs(u - x), y0 + 0.86 - v + 0.03); return d < 0.05 ? 0.055 : d < 0.075 ? 0.035 : d < 0.12 ? 0.048 : 0.026; });
    // the fire: a rounded cone of lapping tongues, tier over tier, leaning from its middle line
    T(x - 0.55, x + 0.55, y0 + 1.13, y0 + 2.02, (u, v) => { const t = (v - y0 - 1.13) / 0.89, c = u - x, wd = 0.52 * Math.sqrt(Math.max(0, 1 - t ** 1.7)) * (0.93 + 0.12 * Math.min(1, t * 5)); if (Math.abs(c) > wd) return 0; const e = 1 - Math.abs(c) / wd, body = 0.035 + 0.05 * Math.sqrt(e); if (U) return body; const lean = Math.sign(c) * 0.07, row = t * 9 + 0.35 * Math.sin(c * 14), k = row - Math.floor(row), z = (c - lean * k) / 0.075 + (Math.floor(row) % 2) * 0.5, q = Math.abs(z - Math.round(z)); return body + 0.014 * (q < 0.42 * (1 - k * 0.7) ? 1 - k * 0.5 : -0.35); }, U ? undefined : 214); } }
  { const x = S ? 3.66 : 3.2, y = 7.68; T(x - 0.34, x + 0.34, y - 0.34, y + 0.34, (u, v) => { const d = Math.hypot(u - x, v - y), c = Math.hypot(u - x, v - y - 0.085); return d > 0.33 ? 0 : c > 0.262 ? 0.085 : 0.05 + 0.02 * Math.sqrt(1 - (d / 0.34) ** 2); }); }
  yield 0;
  // the storeys' ledges on the frame and the side walls
  for (const y of TIER.slice(1)) { if (U && y < 3) continue; for (const s of [-1, 1]) T(s < 0 ? -5.45 : 4.83, s < 0 ? -4.83 : 5.45, y - 0.045, y + 0.018, flat(0.05)); if (!U) for (const p of ['sgu', 'smu']) area(PANEL[p][0], PANEL[p][0] + PANEL[p][2], PANEL[p][1] - y - 0.03, PANEL[p][1] - y + 0.045, flat(0.07)); }
  if (!U) { for (const p of ['sgu', 'smu']) { const [x, f, w] = PANEL[p]; area(x, x + w, f - 0.05, f, flat(0.07)); area(x, x + 0.05, f - 6.0, f, flat(0.06)); area(x, x + w, f - 6.0, f - 5.9, flat(0.07)); } { const [x, f, w] = PANEL.slo; for (let t = 0; t < 4; t++) area(x, x + w, f - t * 2.03 - 0.05, f - t * 2.03 + 0.03, flat(0.065)); }
    // the palmette: two leaves curling out, a fan of five petals between them on a pointed bud
    const [x, f] = PANEL.pal, cx = x + 0.21; area(x, x + 0.42, f - 0.47, f, (u, v) => { const c = u - cx, y = f - v, d = Math.hypot(c, y - 0.215), a = Math.atan2(c, y - 0.215); let h = 0; if (y > 0.23 && d < 0.13 && Math.abs(a) < 1.15) { const k = a / 0.42, q = Math.abs(k - Math.round(k)); h = q < 0.4 ? 0.02 * Math.sqrt(1 - (q / 0.42) ** 2) + 0.006 : 0.004; }
      const lx = 0.055 + 0.075 * Math.max(0, (y - 0.08) / 0.2) ** 2, lw = 0.024 * (1 - Math.max(0, y - 0.2) * 2); if (y > 0.02 && y < 0.285 && Math.abs(Math.abs(c) - lx) < lw) h = Math.max(h, 0.026 * Math.sqrt(1 - ((Math.abs(c) - lx) / lw) ** 2)); if (y < 0.2 && Math.abs(c) < 0.036 * (1 - Math.abs(y - 0.09) / 0.115)) h = Math.max(h, 0.024); if (Math.abs(y - 0.265) < 0.02 && Math.abs(c) > 0.1 && Math.abs(c) < 0.165) h = Math.max(h, 0.022); return h; }, 60); }
}
// ------------------------------------------------------------------ what time and people took (today)
// rain and frost over all of it: everything that stands up is lower than it was cut, by patches, its edges rounded, its skin pitted; nothing is added
function* weather(F, id) {
  const k0 = id === 'U' ? 0.8 : 0.74;
  for (let it = 0; it < 2; it++) { for (let y = 3; y < H - 3; y++) { const b = y * W; for (let x = 3; x < W - 3; x++) { const q = b + x, f = F[q]; if (f < 0.002) continue; const m = (F[q - 3] + F[q + 3] + F[q - 3 * W] + F[q + 3 * W]) / 4; if (m < f) F[q] = f + (m - f) * 0.6; } if (y % 200 === 0) yield 0; } }
  for (let y = 0; y < H; y++) { const v = y / PPM; for (let x = 0; x < W; x++) { const q = y * W + x, f = F[q]; if (f < 0.002) continue; const u = x / PPM; F[q] = f * (k0 + 0.42 * (vn(u * 1.7, v * 1.3, 2.7) - 0.5) - 0.3 * Math.max(0, vn(u * 24, v * 24, 6.1) - 0.62)); } if (y % 100 === 0) yield 0; }
}
function* losses(F, Q, id) {
  const r = rnd(id === 'N' ? 4.71 : id === 'S' ? 8.13 : 6.6);
  // a ragged patch broken back to a rough bed
  const gone = (cx, cy, rx, ry, floor, jag = 0.5) => { for (let y = Math.max(0, (cy - ry * 1.6) * PPM | 0); y < Math.min(H, (cy + ry * 1.6) * PPM); y++) for (let x = Math.max(0, (cx - rx * 1.6) * PPM | 0); x < Math.min(W, (cx + rx * 1.6) * PPM); x++) {
    const u = x / PPM, v = y / PPM, d = Math.hypot((u - cx) / rx, (v - cy) / ry) + (vn(u * 6, v * 6, cx * 7) - 0.5) * jag * 1.7 + (vn(u * 17, v * 17, cx) - 0.5) * 0.35 + (vn(u * 34, v * 34, cy) - 0.5) * 0.18; if (d > 1) continue;
    const q = y * W + x, bed = Math.max(0, floor * 0.55 - 0.011 + 0.012 * vn(u * 6, v * 6, 3.3) + 0.007 * vn(u * 19, v * 19, 1.3)); if (F[q] > bed) { F[q] = bed; Q[q] = Math.max(Q[q], 150); } else if (d < 0.92) Q[q] = Math.max(Q[q], 90); } };
  const P = (p, x, y, rx, ry, fl = 0.01, j) => gone((p === 'top' ? X0 : PANEL[p][0]) + x, PANEL[p][1] - y, rx, ry, fl, j);
  // features rubbed soft: what stands up is lowered toward the hollows round it, unevenly; nothing is added
  const worn = (x, y, rx, ry, k = 0.6, p = 'top') => { const cx = (p === 'top' ? X0 : PANEL[p][0]) + x, cy = PANEL[p][1] - y, x0 = Math.max(2, (cx - rx) * PPM | 0), x1 = Math.min(W - 3, (cx + rx) * PPM | 0), y0 = Math.max(2, (cy - ry) * PPM | 0), y1 = Math.min(H - 3, (cy + ry) * PPM | 0), n = 3; for (let it = 0; it < n; it++) for (let b = y0; b <= y1; b++) for (let a = x0; a <= x1; a++) { const q = b * W + a, u = a / PPM, v = b / PPM, e = 1 - Math.hypot((u - cx) / rx, (v - cy) / ry); if (e <= 0 || F[q] < 0.004) continue; const m = (F[q - 2] + F[q + 2] + F[q - 2 * W] + F[q + 2 * W]) / 4, t = Math.min(1, e * 3) * k * (0.5 + vn(u * 9, v * 9, 4.4)); if (m < F[q]) F[q] += (m - F[q]) * Math.min(1, t); F[q] *= 1 - 0.05 * t; } };
  // a crack running through everything
  const crack = (P9, w = 0.012) => { for (let i = 1; i < P9.length; i++) { const [ax, ay] = P9[i - 1], [bx, by] = P9[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) * PPM); for (let k = 0; k <= n; k++) { const t = k / n, u = ax + (bx - ax) * t + 0.05 * (vn(k * 0.03, i, 1) - 0.5) + 0.02 * (vn(k * 0.15, i, 2) - 0.5), v = ay + (by - ay) * t + 0.05 * (vn(k * 0.03, i, 5) - 0.5), ww = w * (0.4 + 1.3 * vn(k * 0.02, i, 7)) * PPM, X = (X0 + u) * PPM, Y = (PANEL.top[1] - v) * PPM; for (let a = -Math.ceil(ww); a <= ww; a++) for (let b = -Math.ceil(ww); b <= ww; b++) if (a * a + b * b < ww * ww) { const x = X + a | 0, y = Y + b | 0; if (x >= 0 && y >= 0 && x < W && y < H) { F[y * W + x] = 0; Q[y * W + x] = 200; } } } } };
  if (id === 'N') {
    // the lower row's faces and hands chiselled off, the lower frame figures' too (the survey); the rail over the first three bearers; the altar's shaft
    // figure by figure from the photographs: of the lower row only the fourth keeps the outline of his head, the rest are cut back flat from the chest up, arms, hands and all; the arches under the arms stay
    for (let i = 0; i < 14; i++) { const x = bearerX(i); if (i === 3) { worn(x, 1.25, 0.2, 0.22, 0.9); P('top', x + 0.05, 1.2, 0.06, 0.07, 0.04, 0.8); } else { P('top', x + 0.01, 1.28, 0.2, 0.2, 0.004, 0.45); P('top', x + 0.03, 1.12, 0.1, 0.06 + 0.05 * r(), 0.012, 0.7); } P('top', x - 0.272, 1.39, 0.17, 0.15, 0.004, 0.45); }
    // the lower row's bodies: the first three and the seventh to ninth worn nearly smooth; of the upper row the ninth, tenth, thirteenth and fourteenth pitted
    for (const i of [0, 1, 2, 6, 7, 8, 11]) worn(bearerX(i), 0.6, 0.24, 0.55, 0.75); for (const i of [0, 2, 8, 9, 10, 12, 13]) worn(bearerX(i), 2.6, 0.24, 0.62, 0.4); yield 0;
    // the king: his face rubbed, his crown's top chipped, a hole between his feet, the feet on the broken steps; the symbol's small face; the fire battered to a rough lump
    worn(-1.1, 6.66, 0.2, 0.22, 0.95); P('top', -1.045, 6.7, 0.035, 0.05, 0.055, 0.6); P('top', -1.32, 6.99, 0.2, 0.03, 0.03, 0.9); P('top', -1.33, 4.55, 0.1, 0.09, 0.02, 0.6); worn(-1.3, 5.3, 0.5, 0.8, 0.3); worn(0.85, 7.72, 0.16, 0.2, 0.8);
    for (let i = 0; i < 46; i++) P('top', 2.52 + (r() - 0.5) * 0.95, 5.12 + r() * 0.8, 0.03 + r() * 0.07, 0.03 + r() * 0.06, 0.045 + 0.05 * r(), 0.9); worn(2.52, 5.5, 0.6, 0.55, 0.9); yield 0;
    // the frame's lowest mourner lost from the waist up, the lowest pair beside him on the side wall battered; the first metre of the lower rail gone
    P('top', 5.08, 1.15, 0.24, 0.42, 0.012, 0.6); P('top', 5.15, 1.7, 0.2, 0.22, 0.012, 0.8); for (const x of [0.5, 1.28]) { P('smu', x + 0.03, 0.95, 0.22, 0.2, 0.025, 0.9); worn(x, 0.8, 0.35, 0.8, 0.9, 'smu'); } P('top', -3.5, 1.74, 0.85, 0.2, 0.01, 0.6); for (const p of ['sgu', 'smu']) for (let t = 0; t < 3; t++) for (const x of [0.5, 1.28]) worn(x, TIER[t] + 1.45, 0.16, 0.2, 0.55, p);
    P('top', -5.1, 1.35, 0.13, 0.14, 0.03); P('top', 5.1, 1.35, 0.14, 0.15, 0.03); P('top', -4.65, 1.28, 0.1, 0.1, 0.03); P('top', 4.65, 1.25, 0.11, 0.12, 0.03); for (const p of ['sgu', 'smu']) for (const x of [0.5, 1.28]) P(p, x, 1.42, 0.13, 0.15, 0.03, 0.6);
    P('top', -3.55, 1.76, 0.62, 0.2, 0.012, 0.9); P('top', -2.75, 1.68, 0.3, 0.12, 0.012, 0.9); P('top', 2.5, 4.6, 0.17, 0.36, 0.02, 0.9); P('top', 2.4, 4.1, 0.55, 0.13, 0.02, 0.9); P('top', -3.5, 3.72, 0.3, 0.12, 0.02, 0.9); P('top', 0.2, 4.12, 0.3, 0.16, 0.02, 0.8); P('top', 0.4, 7.3, 0.22, 0.4, 0.012, 0.8); P('top', 1.0, 8.2, 0.5, 0.2, 0.01, 0.8); yield 0;
    for (let i = 0; i < 26; i++) P('top', bearerX(4 + r() * 6), 2.0 + r() * 1.1, 0.05 + r() * 0.09, 0.05 + r() * 0.13, 0.03 + r() * 0.03, 0.9);
    P('slo', 0.3, 5.2, 0.35, 0.6, 0.02, 0.8); P('slo', 0.72, 3.5, 0.2, 0.16, 0.03); P('slo', 0.25, 3.5, 0.2, 0.2, 0.03); P('slo', 0.2, 2.9, 0.22, 0.5, 0.02, 0.9);
    crack([[-1.6, 8.5], [-1.4, 7.6], [-1.75, 6.2], [-1.5, 5.4], [-1.55, 3.9]], 0.006); crack([[0.55, 8.5], [0.42, 7.6], [0.6, 6.6], [0.3, 4.2], [0.45, 2.0], [0.3, 0]], 0.007); crack([[-4.8, 6.4], [-3.2, 6.55], [-1.2, 6.9], [0.3, 7.1]], 0.005); crack([[-4.8, 5.4], [-3.4, 5.55], [-1.6, 5.7]], 0.004);
  } else if (id === 'S') {
    // the great cleft with the lost patches along it: the left wing, the bow, the steps, bearers 5-7 and 19-20, both rails (the plates)
    const c = [[-0.05, 8.5], [0.05, 7.6], [-0.2, 6.6], [-0.35, 5.2], [-0.45, 4.2], [-0.3, 3.4], [-0.25, 2.4], [-0.75, 1.75], [-0.55, 1.0], [-1.2, 0.0]];
    P('top', 0.05, 7.35, 0.36, 0.4, 0.004, 0.5); P('top', -0.12, 6.2, 0.2, 0.6, 0.004, 0.7); P('top', -0.55, 4.9, 0.32, 0.5, 0.004, 0.7); P('top', -0.35, 3.75, 0.62, 0.42, 0.004, 0.5); P('top', -1.1, 4.2, 0.6, 0.18, 0.02, 0.8); yield 0; P('top', -0.2, 2.75, 0.44, 0.75, 0.006, 0.5); P('top', 0.42, 2.45, 0.42, 0.3, 0.02, 0.9); P('top', -0.62, 1.25, 0.3, 0.4, 0.006, 0.6); P('top', -0.9, 1.72, 0.4, 0.2, 0.01, 0.8); P('top', -2.2, 1.72, 0.36, 0.13, 0.012, 0.9); P('top', -3.4, 1.72, 0.3, 0.16, 0.012, 0.9);
    crack(c, 0.045); crack([[-4.7, 8.4], [-4.3, 7.5], [-3.6, 6.6], [-3.0, 5.6], [-2.2, 4.9], [-1.4, 4.1]], 0.03); crack([[-4.9, 8.2], [-4.6, 6.4], [-4.9, 4.8]], 0.015); crack([[2.3, 8.3], [2.1, 7.2], [2.6, 6.4], [2.2, 5.6], [2.5, 4.1]], 0.02); crack([[-4.8, 7.2], [-2.6, 7.1], [-0.2, 6.9]], 0.007); crack([[0.2, 5.9], [2.4, 5.8], [4.6, 6.0]], 0.006); crack([[-2.0, 1.5], [-1.9, 0.6], [-2.4, 0]], 0.012); crack([[5.1, 6.4], [5.0, 5.2], [5.3, 3.8], [5.0, 2.2]], 0.02); yield 0;
    // figure by figure from the photographs. The upper row: every head struck off at the shoulders, the arms and hands left standing (the fifth's a shapeless lump); the ninth's leg gone, the fourth's side ragged
    for (let i = 0; i < 14; i++) { const x = bearerX(i); if (i === 4) { worn(x, 3.12, 0.16, 0.22, 1); P('top', x + 0.05, 3.1, 0.05, 0.06, 0.05, 0.9); continue; } P('top', x + 0.005, 3.21, 0.125, 0.19, 0.0, 0.3); if (i % 3 === 1) P('top', x - 0.05, 2.98, 0.07, 0.05, 0.03, 0.8); }
    P('top', bearerX(8) - 0.09, 2.24, 0.1, 0.24, 0.01, 0.7); P('top', bearerX(3) + 0.12, 2.75, 0.07, 0.3, 0.02, 0.9); P('top', bearerX(2) - 0.03, 2.45, 0.09, 0.2, 0.03, 0.9);
    // the lower row keeps its heads: the third's and ninth's faces broken, the fifth lost below the chest, a pocket in the tenth's waist, the fourth's shins
    P('top', bearerX(2) + 0.04, 1.24, 0.05, 0.06, 0.03, 0.7); P('top', bearerX(8) + 0.04, 1.23, 0.07, 0.08, 0.03, 0.8); worn(bearerX(8), 0.95, 0.2, 0.25, 1); P('top', bearerX(4) + 0.03, 0.52, 0.13, 0.42, 0.012, 0.7); P('top', bearerX(9), 0.72, 0.15, 0.12, 0.01, 0.7); P('top', bearerX(3) + 0.1, 0.2, 0.08, 0.15, 0.02, 0.8); for (const i of [0, 1, 5, 6, 7, 10, 11, 12, 13]) worn(bearerX(i) + 0.05, 1.22, 0.1, 0.12, 0.45); yield 0;
    // the upper rail's under edge bitten all along, the rail itself lost over the pocket; the king's feet; his face still sharp
    for (let i = 0; i < 22; i++) P('top', -3.8 + 7.6 * r(), 3.4 + 0.05 * r(), 0.06 + 0.16 * r(), 0.03 + 0.05 * r(), 0.01, 0.9); P('top', -1.15, 3.66, 0.5, 0.24, 0.01, 0.7); P('top', -1.33, 4.57, 0.13, 0.1, 0.012, 0.6); for (let i = 0; i < 22; i++) P('top', bearerX(i % 14) + 0.1 * (r() - 0.5), r() < 0.5 ? 0.3 + r() : 2.1 + r(), 0.04 + r() * 0.08, 0.05 + r() * 0.14, 0.035, 0.9);
    P('top', 4.75, 0.9, 0.35, 0.7, 0.01, 0.9); P('slo', 0.4, 1.0, 0.6, 0.9, 0.006, 0.8); P('slo', 0.3, 3.2, 0.3, 0.5, 0.012, 0.9); P('sgu', 1.5, 5.2, 0.4, 0.4, 0.02, 0.9);
  } else {
    // unfinished: the slab over the king with no crown yet, half the symbol and most of the altar gone with the lost blocks; joints of the masonry
    worn(-1.15, 6.6, 0.22, 0.25, 0.8); worn(-1.3, 5.4, 0.5, 0.9, 0.4);
    P('top', 1.6, 7.0, 0.75, 0.75, 0.0, 0.6); P('top', 0.3, 5.2, 0.7, 0.5, 0.0, 0.9); P('top', -1.75, 5.9, 0.5, 0.16, 0.0, 0.9); P('top', -1.5, 4.7, 0.6, 0.12, 0.01, 0.9); P('top', -2.6, 3.7, 1.5, 0.24, 0.0, 0.8); P('top', 4.9, 5.5, 0.6, 1.0, 0.0, 0.9);
    crack([[-3.6, 6.6], [-3.4, 5.4], [-3.9, 4.4], [-4.3, 3.4]], 0.035); crack([[-3.5, 6.55], [-2.2, 6.2], [-1.4, 5.75], [-0.4, 5.9], [0.8, 5.4], [2.4, 5.0], [4.4, 4.4]], 0.03); crack([[0.0, 4.2], [1.2, 4.8], [2.6, 5.2], [4.2, 5.9]], 0.02); yield 0;
    // the blocks set in to mend the rock's own gaps: courses over y 6.3, each stone its own size
    const joint = (x0, y0, x1, y1) => crack([[x0, y0], [x1, y1]], 0.0045), co = [6.35, 6.95, 7.35, 7.95, 8.5]; for (let k = 0; k < 4; k++) { joint(-5.45, co[k], k ? 5.45 : 2, co[k]); for (let x = -5.4 + r(); x < 5.4; x += 0.8 + r() * 1.1) joint(x, co[k], x, co[k + 1]); }
  }
  for (const p of ['top', 'sgu', 'smu', 'slo']) { const [x, f, w, h] = PANEL[p], n = Math.round(w * h * (id === 'S' ? 2.6 : 1.9)); for (let i = 0; i < n; i++) gone(x + r() * w, f - r() * h, 0.012 + r() * r() * 0.09, 0.012 + r() * r() * 0.08, 0.02 + r() * 0.05); if (p === 'top') yield 0; }
  // the weather's rounding
  const row = new Float32Array(W); for (let y = 1; y < H - 1; y++) { for (let x = 1; x < W - 1; x++) { const q = y * W + x; row[x] = F[q] ? (F[q] * 4 + F[q - 1] + F[q + 1] + F[q - W] + F[q + W]) / 8 : (F[q - 1] + F[q + 1]) * 0.12; } for (let x = 1; x < W - 1; x++) F[y * W + x] = row[x] * 0.96; if (y % 400 === 0) yield 0; }
}
// the carved faces: the Tachara's builder reading this atlas' panels, its texture coordinates stretched to this atlas' height
export class TombPanel extends ReliefPanel {
  add(name, o) { const own = TAP[name], n = this.uv.length; TAP[name] = PANEL[name]; try { super.add(name, o); } finally { if (own) TAP[name] = own; else delete TAP[name]; } for (let i = n + 1; i < this.uv.length; i += 2) this.uv[i] = 1 - (1 - this.uv[i]) * TMY / MY; }
}
export const meta = {
  id: 'persepolis-site/tomb-atlas', name: { fa: 'نقش‌برجسته‌های آرامگاه‌های کوه', en: 'The reliefs of the tombs on the mountain' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 16, d: 0.13, h: 8.6 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'],
};
// for the part viewer: one tomb's atlas, flat
export async function build(ctx = {}) {
  const [{ Mesh }, { ROCK }] = await Promise.all([import('three'), import('./tomb-stone.js')]), a = tombAtlas(ctx.tomb || 'N', ctx.era), rp = new TombPanel(); a.start();
  for (const [k, [x, f]] of Object.entries(PANEL)) rp.add(k, { O: [x - MX / 2, MY - f, 0], T: [1, 0, 0], N: [0, 0, 1], step: 0.05 }); return new Mesh(rp.build(), ROCK.N.stone({ fresh: ctx.era === 'complete', relief: a }));
}
