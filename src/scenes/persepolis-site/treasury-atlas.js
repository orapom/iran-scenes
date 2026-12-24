// The relief atlas of the Treasury and the harem (part 8): their carved faces at true size in one height texture, 16 x 8 m at 256 texels a metre, made the way the Tachara's and the Hadish's
// are: figures sculpted in the shared relief workers when a visitor first comes near and stamped in, ornament drawn here.
//   aud     the audience of the Treasury's northern court (6.26 x 2.66 m, the report's plate at 1:20): the king enthroned and the prince behind him on a low dais, the bowing officer, two censers, the
//           towel-bearer, the bearer of the weapons, two pairs of guards beyond the poles of the lost canopy, a border of rosettes. One panel, once each way
//   kingP, kingT   the harem's northern and southern doorways: the king under the parasol; the king under the raised fly-whisk
//   lion, monster  its western and eastern doorways: the hero and the lion, the hero and the horned lion-monster with a scorpion's tail; guards  the guardrooms' two guards
import { DataTexture, RGFormat, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, ClampToEdgeWrapping, DataUtils } from 'three';
import { sculptHeight } from './apadana-sculpt.js';
import { atlasJob } from './atlas-worker.js';
import { FIG } from './tachara-figures.js';
import { king as throned, censer } from './hundred-figures.js';
import { prince, draped, jamb } from './tripylon-figures.js';
import { rnd, vn } from './tachara-geo.js';
import { ReliefPanel, PANEL as TP } from './tachara-atlas.js';

export const MX = 16, MY = 8, PPM = 256, HS = 8;
const W = MX * PPM, H = MY * PPM;
export const PANEL = { aud: [0.02, 2.72, 6.26, 2.66], kingP: [6.4, 3.85, 1.52, 3.8], kingT: [8.0, 3.85, 1.52, 3.8], lion: [9.6, 3.35, 1.52, 3.3], monster: [11.2, 3.35, 1.52, 3.3], guards: [12.8, 3.35, 1.52, 3.3] };
const SOL = {
  throned, censer, prince, king: () => jamb('king'), attendant: () => jamb('attendant'), whisk: () => jamb('whisk'), guardP: () => draped({ hat: 'fluted', dress: 'robe', hold: 'spear', quiver: false }, true), hood: () => draped({ hat: 'hood', dress: 'robe', hold: 'cloth', quiver: false }, true),
  arms: () => draped({ hat: 'cap', dress: 'tunic', hold: 'bow' }, true), officer: () => draped({ hat: 'cap', dress: 'tunic', hold: 'flower', quiver: false }, true), pail: () => draped({ hat: 'fluted', dress: 'robe', hold: 'jar', quiver: false }, true),
};
const solids = (f) => (SOL[f] || FIG[f])();
const STAMPS = (() => {
  const T = [], at = (p, f, x, y, d, s, g = 1) => T.push({ f, x: PANEL[p][0] + x, foot: PANEL[p][1] - y, d, s, p, g }), F0 = 0.135;
  at('aud', 'guardP', 0.36, F0, 1, 1.94, 1.25); at('aud', 'guardP', 0.5, F0, 1, 1.94, 1.25); at('aud', 'arms', 1.12, F0, 1, 1.98, 1.25); at('aud', 'hood', 1.7, F0, 1, 1.96, 1.25); at('aud', 'prince', 2.36, F0 + 0.1, 1, 2.2, 1.25); at('aud', 'throned', 2.88, F0 + 0.1, 1, 1.2, 1.75);
  at('aud', 'censer', 4.38, F0, 1, 1.95, 1.3); at('aud', 'censer', 4.67, F0, 1, 1.95, 1.3); at('aud', 'officer', 5.1, F0, -1, 2.0, 1.25); at('aud', 'pail', 5.74, F0, -1, 1.92, 1.25); at('aud', 'guardP', 5.93, F0, -1, 1.92, 1.25);
  at('kingP', 'whisk', 0.26, 0.03, 1, 1.95); at('kingP', 'attendant', 0.5, 0.02, 1, 2.0); at('kingP', 'king', 0.92, 0.0, 1, 2.55); at('kingT', 'attendant', 0.26, 0.03, 1, 1.95); at('kingT', 'whisk', 0.52, 0.02, 1, 2.0); at('kingT', 'king', 0.94, 0.0, 1, 2.55);
  for (const p of ['lion', 'monster']) { at(p, 'hero', 0.42, 0.02, 1, 2.6); at(p, p, 1.04, 0.02, -1, 2.45); } at('guards', 'shieldGuard', 0.92, 0.02, 1, 2.45); at('guards', 'guardP', 0.36, 0.02, 1, 2.45);
  return T;
})();
const ATL = {}, RES = 0.6;
export function treasuryAtlas(era = 'today') {
  if (ATL[era]) return ATL[era];
  const C = era === 'complete', D = new Uint16Array(W * H * 2), tex = new DataTexture(D, W, H, RGFormat, HalfFloatType);
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping; tex.magFilter = LinearFilter; tex.minFilter = LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8;
  const A = ATL[era] = { tex, MX, MY, HS, era, ready: false, started: false };
  A.start = async () => {
    if (A.started) return; A.started = true; performance.mark('reliefs-treasury-start'); if (await atlasJob('treasury', [era], A)) { A.ready = true; performance.mark('reliefs-treasury-ready'); return; }
    const F = new Float32Array(W * H), Q = new Uint8Array(W * H), LUT = new Uint16Array(4097); for (let i = 0; i < 4097; i++) LUT[i] = DataUtils.toHalfFloat(i / 4096);
    const rest = () => new Promise((r) => setTimeout(r, 0)), maps = new Map(), keys = [...new Set(STAMPS.map((t) => t.f + ':' + t.s))];
    drawn(F); await rest();
    await Promise.all(keys.map(async (k) => { const [f, s] = k.split(':'); maps.set(k, await sculptHeight(solids(f), 1 / (PPM * RES * s), 'treasury')); })); performance.mark('reliefs-treasury-heights');
    for (const t of STAMPS) { stamp(F, maps.get(t.f + ':' + t.s), t); await rest(); }
    for (const p in PANEL) { const [x, f, w, h] = PANEL[p], a = Math.round(x * PPM), e = Math.round((x + w) * PPM); for (let y = Math.max(0, (f - h) * PPM | 0); y < f * PPM; y++) for (let i = 0; i < 10; i++) { F[y * W + a + i] *= i / 10; F[y * W + e - 1 - i] *= i / 10; } }
    await rest(); if (!C) losses(F, Q); await rest();
    for (let y0 = 0; y0 < H; y0 += 256) { for (let y = y0; y < Math.min(H, y0 + 256); y++) { const r = (H - 1 - y) * W; for (let x = 0; x < W; x++) { const i = y * W + x, k = (r + x) * 2; D[k] = LUT[Math.min(4096, F[i] * HS * 4096 | 0)]; D[k + 1] = LUT[Q[i] << 4]; } } await rest(); }
    tex.needsUpdate = true; A.ready = true; performance.mark('reliefs-treasury-ready');
  };
  return A;
}
const OVER = { king: 1, throned: 1, prince: 1 };
function stamp(F, m, t) {
  const [px, pf, pw, ph] = PANEL[t.p], xa = Math.round((px + 0.01) * PPM), xb = Math.round((px + pw - 0.01) * PPM), ya = Math.max(0, Math.round((pf - ph) * PPM)), yb = Math.round(pf * PPM);
  const ox = t.x * PPM + t.d * m.o[0] * t.s * PPM, oy = t.foot * PPM - m.o[1] * t.s * PPM, gain = (t.f === 'throned' ? 1 : Math.min(1.9, Math.max(1, t.s * 0.7))) * t.g, nx = Math.floor((m.nx - 1) / RES), ny = Math.floor((m.ny - 1) / RES), h = m.h, w = m.nx;
  for (let j = 0; j < ny; j++) { const y = Math.floor(oy - j - 0.5); if (y < ya || y >= yb) continue; const b = j * RES, jb = b | 0, fb = b - jb;
    for (let i = 0; i < nx; i++) { const a = i * RES, ia = a | 0, fa = a - ia, k = jb * w + ia, v = ((h[k] * (1 - fa) + h[k + 1] * fa) * (1 - fb) + (h[k + w] * (1 - fa) + h[k + w + 1] * fa) * fb) * gain; if (v < 0.0006) continue; const x = Math.floor(ox + t.d * (i + 0.5)); if (x < xa || x >= xb) continue; const q = y * W + x; if (F[q] < v || OVER[t.f]) F[q] = v; } }
}
// ------------------------------------------------------------------ the drawn ornament
function drawn(F) {
  const area = (x0, x1, y0, y1, f) => { for (let j = Math.max(0, Math.round(y0 * PPM)); j < Math.min(H, y1 * PPM); j++) for (let i = Math.round(x0 * PPM); i < x1 * PPM; i++) { const h = f((i + 0.5) / PPM, (j + 0.5) / PPM), q = j * W + i; if (h > F[q]) F[q] = h; } };
  const ros = (dx, dy, R) => { const d = Math.hypot(dx, dy); if (d > R) return 0; if (d < R * 0.24) return 0.013; const a = Math.atan2(dy, dx) / (Math.PI / 6), k = Math.abs(a - Math.round(a)), w = Math.sin(Math.min(1, d / R * 1.08) * Math.PI * 0.62); return k < 0.44 * w ? 0.0115 * Math.sqrt(1 - (k / 0.46) ** 2) : 0.002; };
  const [ax, af, aw, ah] = PANEL.aud, foot = af - 0.12, bandH = (yc, h = 0.12) => { const n = Math.round(aw / h), p = aw / n; area(ax, ax + aw, yc - h / 2, yc + h / 2, (u, v) => { const c = v - yc; if (Math.abs(c) > h / 2 - 0.011) return 0.013; const k = Math.floor((u - ax) / p) + 0.5; return ros(u - ax - k * p, c, h * 0.38); }); }, bandV = (xc, h = 0.12) => { const y0 = af - ah, y1 = foot, n = Math.round((y1 - y0) / h), p = (y1 - y0) / n; area(xc - h / 2, xc + h / 2, y0, y1, (u, v) => { const c = u - xc; if (Math.abs(c) > h / 2 - 0.011) return 0.013; const k = Math.floor((v - y0) / p) + 0.5; return ros(c, v - y0 - k * p, h * 0.38); }); };
  bandH(af - 0.06); bandV(ax + 0.06); bandV(ax + aw - 0.06);
  area(ax + 2.0, ax + 4.25, foot - 0.1, foot, () => 0.026);   // the dais
  // the canopy's two poles with their leafy heads (the canopy itself was carved on a stone now lost)
  for (const x of [ax + 0.8, ax + 5.42]) { area(x - 0.03, x + 0.03, af - ah + 0.2, foot, (u) => 0.034 * Math.sqrt(Math.max(0, 1 - ((u - x) / 0.03) ** 2)) + 0.004); area(x - 0.1, x + 0.1, af - ah + 0.02, af - ah + 0.26, (u, v) => { const t = (af - ah + 0.26 - v) / 0.24, w = 0.03 + 0.07 * t; const d = (u - x) / w; return Math.abs(d) < 1 ? 0.02 + 0.014 * Math.abs(Math.sin(d * 7)) * t : 0; }); }
  // the parasol over the king
  { const [x, f] = PANEL.kingP, cx = x + 0.84, cy = f - 3.06; area(x + 0.22, x + 1.46, cy - 0.36, cy + 0.06, (u, v) => { const d = (u - cx) / 0.6, y = cy - v; if (Math.abs(d) > 1) return 0; const t = 0.27 * Math.sqrt(1 - d * d) * (1 - 0.35 * Math.abs(d)); if (y > 0 && y < t) { const q = Math.abs(d * 6 - Math.round(d * 6)); return 0.036 - 0.012 * (q > 0.42 ? 1 : 0) - 0.01 * Math.abs(d); } if (y <= 0 && y > -0.055) { const r = u * 38; return r - Math.floor(r) < 0.6 ? 0.028 : 0; } return 0; });
    const a = [x + 0.72, f - 1.25], b = [cx - 0.03, cy]; area(Math.min(a[0], b[0]) - 0.05, Math.max(a[0], b[0]) + 0.05, b[1], a[1], (u, v) => { const t = (v - a[1]) / (b[1] - a[1]), d = Math.abs(u - (a[0] + (b[0] - a[0]) * t)); return d < 0.022 ? 0.032 * Math.sqrt(1 - (d / 0.024) ** 2) : 0; }); }
}
// ------------------------------------------------------------------ what time took (today): the plates
function losses(F, Q) {
  const r = rnd(5.31), gone = (cx, cy, rx, ry, floor, jag = 0.5) => {
    for (let y = Math.max(0, (cy - ry * 1.6) * PPM | 0); y < Math.min(H, (cy + ry * 1.6) * PPM); y++) for (let x = Math.max(0, (cx - rx * 1.6) * PPM | 0); x < Math.min(W, (cx + rx * 1.6) * PPM); x++) {
      const u = x / PPM, v = y / PPM, d = Math.hypot((u - cx) / rx, (v - cy) / ry) + (vn(u * 6, v * 6, cx * 7) - 0.5) * jag * 1.5 + (vn(u * 17, v * 17, cx) - 0.5) * 0.3 + (vn(u * 34, v * 34, cy) - 0.5) * 0.18; if (d > 1) continue;
      const q = y * W + x, bed = Math.max(0, floor * 0.5 - 0.004 + 0.009 * vn(u * 6, v * 6, 3.3) + 0.005 * vn(u * 19, v * 19, 1.3)); if (F[q] > bed || d < 0.93) { F[q] = Math.min(F[q], bed); Q[q] = 200; } } }, P = (p, x, y, rx, ry, fl = 0.005, j) => gone(PANEL[p][0] + x, PANEL[p][1] - y, rx, ry, fl, j);
  // the eastern relief: the attendants behind the throne eaten away from the waist to the foot, a break running up through the prince's back
  P('aud', 1.35, 0.85, 0.72, 0.42, 0.004, 0.7); P('aud', 1.95, 1.05, 0.24, 0.55, 0.004, 0.8); P('aud', 2.12, 1.95, 0.1, 0.5, 0.004, 0.9); P('aud', 0.75, 0.62, 0.4, 0.3, 0.004, 0.8); P('aud', 1.1, 1.3, 0.16, 0.22, 0.006); P('aud', 0.3, 0.1, 0.4, 0.13, 0.004, 0.8); P('aud', 5.05, 0.75, 0.09, 0.06, 0.012); P('aud', 6.1, 2.45, 0.24, 0.2, 0.004, 0.8);
  P('kingP', 1.02, 2.2, 0.1, 0.13, 0.014); P('kingT', 1.05, 2.2, 0.1, 0.13, 0.014); P('kingP', 1.42, 1.9, 0.1, 0.8, 0.008, 0.8); P('kingT', 0.1, 0.5, 0.18, 0.5, 0.008, 0.8); P('lion', 0.5, 2.15, 0.1, 0.12, 0.014); P('monster', 0.52, 2.15, 0.1, 0.12, 0.014); P('monster', 1.3, 0.3, 0.2, 0.2, 0.01); P('guards', 0.95, 2.05, 0.1, 0.12, 0.012); P('guards', 0.4, 0.3, 0.22, 0.2, 0.01);
  for (const p of Object.keys(PANEL)) { const [x, f, w, h] = PANEL[p], n = Math.round(w * h * (p === 'aud' ? 1.4 : 3)); for (let i = 0; i < n; i++) gone(x + r() * w, f - r() * h, 0.01 + r() * r() * 0.07, 0.01 + r() * r() * 0.06, 0.004 + r() * 0.01); }
}
// the carved faces: the Tachara's builder reading this atlas' panels (both atlases are 16 x 8 m, so its texture coordinates hold)
export class TreasuryPanel extends ReliefPanel {
  add(name, o) { const own = TP[name]; TP[name] = PANEL[name]; try { super.add(name, o); } finally { if (own) TP[name] = own; else delete TP[name]; } }
}
export const meta = {
  id: 'persepolis-site/treasury-atlas', name: { fa: 'نقش‌برجسته‌های خزانه و حرم‌سرا', en: 'The reliefs of the Treasury and the harem' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 16, d: 0.1, h: 8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'],
};
export async function build(ctx = {}) {
  const [{ Mesh }, { stone }] = await Promise.all([import('three'), import('./treasury-stone.js')]), a = treasuryAtlas(ctx.era), rp = new TreasuryPanel(); a.start();
  rp.add('aud', { O: [-3.13, 0, 0], T: [1, 0, 0], N: [0, 0, 1], step: 0.05 }); return new Mesh(rp.build(), stone({ fresh: ctx.era === 'complete', relief: a }));
}
