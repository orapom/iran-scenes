// The white vaulted lane in use (com-kazerunhistoricalbazaar): the yellow board of welcome under the crown, dresses hung before the piers,
// wall clocks for sale, blank boards further in, a bent stove pipe, suitcases and cartons on the tiles, a motorcycle left by a pier.
// The board reads as in the photo («بازار مصلائی، خوش‌آمدید»); that the photo shows this very lane is INFERRED from its vault and width.
import { Group, MeshLambertMaterial, CanvasTexture, SRGBColorSpace } from 'three';
import { Bufs, hex } from './geo.js';
import { mats, patch } from './mats.js';
import { LANES, bays } from './layout.js';
import { garment } from './goods/kit.js';
import { draw as moto } from './motorbike.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'kazerun-bazaar/vault-life', name: { fa: 'زندگی زیر طاق سفید', en: 'The white vault in use' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 4, d: 28, h: 3.6 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 14000 },
};
const DRESS = ['#d9b3b0', '#e8e2d6', '#7fb0c4', '#c9ccd2', '#a83a56', '#2f5a78', '#e2c9a0', '#3a3a44'].map(hex), CARD = ['#b9966a', '#e3dfd6', '#a8303a'].map(hex), CASE = ['#7a1626', '#b8a383', '#23262c'].map(hex);
export function lifeMat(M) {
  if (M['musalla-board']) return M['musalla-board'];
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 768; c.height = 330; x.fillStyle = '#17130f'; x.fillRect(0, 0, 768, 330); x.fillStyle = '#e8a412'; x.fillRect(16, 16, 736, 298);
  x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; const f = 'Tahoma, "Geeza Pro", "Noto Naskh Arabic", sans-serif'; x.fillStyle = '#8c1d16'; x.font = `bold 124px ${f}`; x.fillText('بازار مصلائی', 384, 104); x.fillStyle = '#1b2244'; x.font = `bold 92px ${f}`; x.fillText('خوش‌آمدید', 384, 230);
  x.globalAlpha = 0.14; x.fillStyle = '#4a3208'; for (let i = 0; i < 40; i++) x.fillRect((i * 97) % 740 + 14, (i * 53) % 90, 2, 60 + (i * 31) % 180); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return (M['musalla-board'] = patch(new MeshLambertMaterial({ map: t, vertexColors: true })));
}
function clock(B, P, R, y, r, face) {   // P(a, y, out): on the pier; a round case, a dial, twelve strokes, two hands, no maker's name
  const k = B.of('paint'), L = { sky: 0.6, lamp: 0.6 }, ring = (q0, q1, d0, d1, col) => { for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, b = (i + 1) / 28 * 6.2832, f = (t, q, d) => P(Math.sin(t) * q, y + Math.cos(t) * q, d); k.quad(f(b, q0, d0), f(a, q0, d0), f(a, q1, d1), f(b, q1, d1), { col, ...L }); k.quad(f(a, q0, d0), f(b, q0, d0), f(b, q1, d1), f(a, q1, d1), { col, ...L }); } }, W = face ? [0.03, 0.03, 0.03] : [0.8, 0.8, 0.78], I = face ? [0.8, 0.79, 0.75] : [0.05, 0.05, 0.05];
  ring(0.001, r * 0.88, 0.04, 0.04, W); ring(r * 0.88, r, 0.055, 0.055, [0.1, 0.06, 0.035]); ring(r, r, 0.055, 0, [0.08, 0.05, 0.03]);
  const hand = (t, q0, q1, w) => k.bar(P(Math.sin(t) * q0, y + Math.cos(t) * q0, 0.05), P(Math.sin(t) * q1, y + Math.cos(t) * q1, 0.05), w, { col: I, ...L }); for (let i = 0; i < 12; i++) hand(i / 12 * 6.2832, r * (i % 3 ? 0.76 : 0.66), r * 0.82, i % 3 ? 0.008 : 0.016); hand(5.45, 0, r * 0.45, 0.016); hand(1.05, 0, r * 0.66, 0.011); void R;
}
// a round pipe from a to b
function tube(B, a, b, r) { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), n = d.map((v) => v / l), h = Math.hypot(n[0], n[2]) || 1, s = [n[2] / h, 0, -n[0] / h], t = [n[1] * s[2], n[2] * s[0] - n[0] * s[2], -n[1] * s[0]]; B.of('metal').sheet(14, 1, (u, v) => { const k = u * 6.2832, c = Math.cos(k) * r, q = Math.sin(k) * r; return { p: a.map((p, i) => p - n[i] * r * 0.3 + (d[i] + n[i] * r * 0.6) * v + s[i] * c + t[i] * q), uv: [u, v * l], sky: 0.45, lamp: 0.5 }; }, { col: [0.15, 0.125, 0.105] }); }
export function vaultLife(B, lane) {
  const q = lane.path, { n, p } = bays(lane), hw = lane.w / 2, hi = hw - 0.3, r = rng(19), at = (s, t, y) => { const a = q.at(Math.min(q.len, Math.max(0, s)), t); return [a[0], y, a[1]]; }, k = B.of('paint'), yaw = (s) => { const d = q.dir(s); return Math.atan2(-d[0], -d[1]); };
  const board = (s, t, y, w, h, m, o) => { const a = [at(s, t - w / 2, y), at(s, t + w / 2, y)], up = (v) => [v[0], y + h, v[2]], d = q.dir(s), b = a.map((v) => [v[0] + d[0] * 0.05, y, v[2] + d[1] * 0.05]), L = { sky: 0.6, lamp: 0.6, ...o }; const [l, e] = [a[0], a[1]]; B.of(m).quad(l, e, up(e), up(l), { uv: [[0, 0], [1, 0], [1, 1], [0, 1]], ...L }); k.quad(b[1], b[0], up(b[0]), up(b[1]), { col: [0.1, 0.09, 0.08], sky: 0.5, lamp: 0.4 }); for (const v of [l, e]) k.bar([v[0], y + h, v[2]], [v[0], y + h + 0.55, v[2]], 0.012, { col: [0.05, 0.05, 0.05], sky: 0.4 }); };
  board(p * 1.5, 0.08, 2.95, 1.35, 0.58, 'musalla-board', { col: [1, 1, 1] });
  board(p * 3.2, 0.5, 2.85, 1.0, 0.42, 'paint', { col: [0.06, 0.08, 0.22] }); board(p * 3.21 - 0.02, 0.5, 2.98, 0.9, 0.07, 'paint', { col: [0.5, 0.08, 0.07] }); board(p * 4.6, -0.35, 2.9, 0.9, 0.36, 'paint', { col: [0.5, 0.53, 0.54] });
  const LT = { sky: 0.55, lamp: 0.72 };
  for (let i = 1; i < n; i++) for (const e of [-1, 1]) {   // what hangs before each pier
    const kind = (i * 2 + (e > 0 ? 1 : 0)) % 5, s = i * p, t = e * (hi - 0.18), Y = yaw(s);
    if (kind < 2) { for (let j = 0; j < 4; j++) { const c = at(s - 0.36 + (j % 2) * 0.5, e * (hi - 0.2 - j * 0.09), 0), y = 2.72 - (j > 1 ? 0.62 : 0) - r() * 0.08; garment(B, c[0], y, c[2], Y + e * (0.7 + r() * 0.5), 0.4, 0.55 + r() * 0.35, DRESS[Math.floor(r() * 8)], { flare: 1.7, pat: j % 2 ? 1 + Math.floor(r() * 12) : 0, light: LT, near: true }); k.bar([c[0], y + 0.06, c[2]], [c[0], 2.95, c[2]], 0.007, { col: [0.1, 0.1, 0.1], sky: 0.4 }); } }
    else if (kind === 2) for (const [j, y] of [2.25, 1.72].entries()) { const f = (a, h, d) => at(s + a * -e, e * (hi - d), h); clock(B, f, 0, y, 0.24 - j * 0.03, j === 0); }
    if (kind === 3) { let y = 0; for (let j = 0; j < 4; j++) { const c = at(s - 0.25, t, 0), h = 0.24 + r() * 0.16; k.box(c[0], y, c[2], 0.42, h, 0.36, { yaw: Y + (r() - 0.5) * 0.25, col: CARD[(i + j) % 3], ...LT }); y += h; } }
    if (kind === 4) for (const [j, d] of [[0, -0.5], [1, -0.02], [2, 0.42]]) { const c = at(s + d, e * (hi - 0.24), 0), h = 0.62 - j * 0.08; B.of('body').box(c[0], 0.05, c[2], 0.42 - j * 0.03, h, 0.24, { yaw: Y + 0.25 * e + j * 0.1, col: CASE[j], ...LT }); for (const a of [-0.12, 0.12]) { const m = at(s + d + 0.02, e * (hi - 0.24) + a, 0); B.of('metal').bar([m[0], h + 0.05, m[2]], [m[0], h + 0.36, m[2]], 0.012, { col: [0.6, 0.6, 0.6], ...LT }); } }   // suitcases on their wheels
  }
  { const s = p * 2.4; let a = at(s, hi, 2.5); for (const [t, y] of [[hi - 0.35, 2.85], [hi - 0.62, 3.0], [hi - 0.8, 3.25], [hi - 0.84, 3.7]]) { const b = at(s, t, y); tube(B, a, b, 0.085); a = b; } }   // the stove pipe
  const m = at(p * 2.75, hi - 0.42, 0); moto(B, m[0], m[2], yaw(p * 2.75) + 0.12, { sky: 0.5, lamp: 0.6, col: [0.025, 0.025, 0.03] });
}
export function build(ctx) { const M = mats(ctx), B = new Bufs(), g = new Group(), o = new Group(), l = LANES.find((x) => x.id === 'main-2'); lifeMat(M); vaultLife(B, l); B.meshes(M, g); g.position.set(0, 0, -8); o.add(g); return o; }
