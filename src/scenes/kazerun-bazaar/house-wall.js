// What stands on the outer wall of an ordinary house of the town: a sheet-metal door with its step and hood, barred windows with
// a sill, a swamp cooler on brackets, a rain pipe, a coping along the parapet. The houses are not surveyed (NOTES.md#plan), so which
// wall has which is free; the kinds are those of the town's photos (com-view-of-kazerun-18, com-shohada-square-of-kazerun-10).
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/house-wall', name: { fa: 'در و پنجرهٔ خانه‌ها', en: 'Doors and windows of the houses' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 8, d: 0.6, h: 6.5 }, sources: ['places/kazerun-bazaar/NOTES.md#plan'], budget: { tris: 500 },
};
const DOOR = [[0.05, 0.12, 0.16], [0.16, 0.05, 0.04], [0.12, 0.12, 0.12], [0.24, 0.23, 0.21], [0.03, 0.1, 0.06], [0.3, 0.24, 0.15]], FRAME = [[0.62, 0.62, 0.6], [0.3, 0.32, 0.33], [0.36, 0.25, 0.16]];
// a, b: the wall's feet, left to right seen from outside; h: its height; low: whether its ground floor is seen; seed
export function houseWall(B, a, b, h, seed, { low = true, col = [0.8, 0.75, 0.66] } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), R = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], O = [-R[1], R[0]], yaw = Math.atan2(-R[1], R[0]), K = B.of('paint'), rnd = (i) => { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
  const P = (s, y, q = 0) => [a[0] + R[0] * s + O[0] * q, y, a[1] + R[1] * s + O[1] * q], rect = (s0, y0, s1, y1, q, o) => K.quad(P(s0, y0, q), P(s1, y0, q), P(s1, y1, q), P(s0, y1, q), o), bx = (s, y, q, w, hh, d, o) => { const c = P(s, y, q); K.box(c[0], y, c[2], w, hh, d, { yaw, ...o }); };
  const fr = { col: FRAME[Math.floor(rnd(1) * 3)], sky: 0.8, lamp: 0.25 }, glass = { col: [0.035, 0.045, 0.05], sky: 0.8, lamp: 0.2 }, iron = { col: [0.08, 0.08, 0.085], sky: 0.8, lamp: 0.2 };
  const window = (s, y, w, hh, bars) => {
    rect(s - w / 2 - 0.05, y - 0.05, s + w / 2 + 0.05, y + hh + 0.05, 0.012, fr); for (const e of [-1, 1]) rect(s + e * w / 4 - w / 4 + 0.03, y + 0.03, s + e * w / 4 + w / 4 - 0.03, y + hh - 0.03, 0.02, glass);
    if (rnd(s) < 0.45) rect(s - w / 2 + 0.04, y + 0.04, s - w * 0.04, y + hh - 0.04, 0.024, { col: [0.42, 0.38, 0.32], sky: 0.8, lamp: 0.3 });   // a curtain behind one leaf
    bx(s, y - 0.12, 0.06, w + 0.24, 0.06, 0.16, { col: col.map((v) => v * 1.06), sky: 0.9, lamp: 0.25, skip: '' });
    if (bars) { const n = Math.round(w / 0.14); for (let i = 0; i <= n; i++) { const u = s - w / 2 + i * w / n; rect(u - 0.008, y, u + 0.008, y + hh, 0.07, iron); } for (const v of [0.08, 0.5, 0.92]) rect(s - w / 2, y + hh * v - 0.012, s + w / 2, y + hh * v + 0.012, 0.072, iron); }
  };
  const busy = [];
  if (low && L > 2.4) {
    const s = L * (0.25 + rnd(2) * 0.5), w = L > 4 && rnd(3) < 0.25 ? 2.6 : 1.15, d = { col: DOOR[Math.floor(rnd(4) * 6)], sky: 0.75, lamp: 0.3 }, dk = { ...d, col: d.col.map((v) => v * 0.45) }, T = 2.15; busy.push([s, w / 2 + 0.3]);
    rect(s - w / 2 - 0.07, 0.1, s + w / 2 + 0.07, T + 0.07, 0.014, { ...fr, col: d.col.map((v) => v * 1.5) }); rect(s - w / 2, 0.12, s + w / 2, T, 0.022, d); rect(s - 0.01, 0.12, s + 0.01, T, 0.028, dk);
    for (const e of [-1, 1]) for (const [y0, y1] of [[0.3, 0.95], [1.1, 1.95]]) for (const f of [0, 1]) { const u0 = s + e * w * 0.06, u1 = s + e * w * 0.44, m = f ? u1 : u0; rect(m - 0.012, y0, m + 0.012, y1, 0.03, dk); rect(Math.min(u0, u1), f ? y1 : y0, Math.max(u0, u1), (f ? y1 : y0) + 0.02, 0.03, dk); }
    bx(s, 0, 0.18, w + 0.3, 0.12, 0.36, { col: [0.5, 0.48, 0.44], sky: 0.85, lamp: 0.3 }); if (rnd(5) < 0.6) bx(s, T + 0.2, 0.28, w + 0.5, 0.06, 0.56, { col: [0.55, 0.53, 0.49], sky: 0.9, lamp: 0.25, skip: '' });
    for (let i = 0, u = 1.1; u < L - 0.9; u += 2.3, i++) if (Math.abs(u - s) > w / 2 + 0.95 && rnd(10 + i) < 0.7) { window(u, 1.35, 0.9 + rnd(20 + i) * 0.4, 1.05, true); busy.push([u, 0.8]); }
  }
  // an upper floor far from the visitor: a frame and a pane, every third lit by night
  const far = (s, y, w, hh) => { rect(s - w / 2 - 0.05, y - 0.05, s + w / 2 + 0.05, y + hh + 0.05, 0.02, fr); rect(s - w / 2, y, s + w / 2, y + hh, 0.05, rnd(s * 3 + 50) < 0.33 ? { col: [0.2, 0.16, 0.1], sky: 0.3, lamp: 0.98 } : glass); };
  if (h > 6) for (let i = 0, u = L < 3.4 ? L / 2 : 1.3; u < L - 0.8; u += 2.7, i++) if (rnd(30 + i) < 0.75) (low ? window : far)(u, 4.1, 1.1 + rnd(40 + i) * 0.5, 1.2, false);
  if (low && h > 3.4) { const s = L * (0.15 + rnd(6) * 0.7);
    if (rnd(7) < 0.45 && L > 3) { bx(s, 2.72, 0.42, 0.85, 0.75, 0.7, { col: [[0.45, 0.47, 0.45], [0.5, 0.46, 0.38], [0.3, 0.38, 0.4]][Math.floor(rnd(8) * 3)], sky: 0.85, lamp: 0.25, skip: '' }); for (let j = 0; j < 6; j++) rect(s - 0.36, 2.8 + j * 0.1, s + 0.36, 2.83 + j * 0.1, 0.775, { col: [0.12, 0.12, 0.12], sky: 0.8, lamp: 0.2 }); for (const e of [-1, 1]) K.bar(P(s + e * 0.35, 2.25, 0.02), P(s + e * 0.35, 2.7, 0.7), 0.03, iron); }
    const p = rnd(9) < 0.5 ? 0.18 : L - 0.18; K.bar(P(p, 0.15, 0.06), P(p, h - 0.4, 0.06), 0.075, { col: [0.36, 0.35, 0.32], sky: 0.85, lamp: 0.25 }); }
  if (low) bx(L / 2, h - 0.03, -0.08, L + 0.06, 0.07, 0.34, { col: col.map((v) => Math.min(1, v * 1.05)), sky: 1, lamp: 0.15, skip: '' });
}
export function build(ctx) { const B = new Bufs(); B.of('house').quad([-4, 0, 0], [4, 0, 0], [4, 6.6, 0], [-4, 6.6, 0], { col: [0.8, 0.75, 0.66] }); houseWall(B, [-4, 0], [4, 0], 6.6, 3); return B.meshes(mats(ctx), new Group()); }
