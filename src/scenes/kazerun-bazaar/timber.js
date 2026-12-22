// The rough roof of one old lane (negah-4): crooked poles for rafters and battens nailed close under dark, patched sheet, thin struts and a
// tie here and there, chinks of light between the sheets, and stumps of the lost vault along the wall tops. Which lane the photo
// shows is not said; it stands here over the lane by the Abafath shrine, by inference.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { LANES } from './layout.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'kazerun-bazaar/timber', name: { fa: 'سقف چوبی کهنهٔ راسته', en: 'Rough timber roof of a lane' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 6, d: 29, h: 7 }, sources: ['places/kazerun-bazaar/NOTES.md#sheds'], budget: { tris: 22000 },
};
const SOOT = [0.25, 0.27, 0.29], OLDW = [0.42, 0.44, 0.46];   // greyed and sooted: the wood sheet itself is orange
export function timberLane(B, lane, { r = rng(9) } = {}) {
  const q = lane.path, L = q.len, hw = lane.w / 2 + 0.55, E = 4.95, RY = E + 0.36 * lane.w, P = (s, t, y) => { const a = q.at(Math.min(L, Math.max(0, s)), t); return [a[0], y, a[1]]; }, w = B.of('wood'), S = B.of('sheet');
  const pole = (f, n, t, o) => { let a = f(0); const c = [r() * 6, r() * 6]; for (let i = 1; i <= n; i++) { const v = i / n, b = f(v), k = 0.05 * Math.sin(v * Math.PI); b[1] += k * Math.sin(v * 7 + c[0]); b[0] += k * Math.sin(v * 9 + c[1]); w.bar(a, b, t * (1.1 - 0.35 * v), o); a = b; } };
  for (let s = 0; s < L; s += 0.92) for (const e of [-1, 1]) for (let j = 0; j < 2; j++) {   // short sheets in two courses, askew, of every age
    const a = s + (r() - 0.5) * 0.06, b = Math.min(L, s + 0.92 - (r() < 0.22 ? 0.03 + r() * 0.05 : -0.05)), y = (t) => E + 0.1 + (RY - E) * (1 - t / hw), t0 = j ? hw * 0.52 : hw + 0.25, t1 = j ? 0 : hw * 0.46, k = 0.16 + 0.2 * r() ** 2, gone = r() < 0.03, col = r() < 0.12 ? [0.42, 0.36, 0.3] : [k * 1.05, k, k * 0.95], d = j ? 0.03 : 0, z = (r() - 0.5) * 0.05; if (gone) continue;
    const v = [P(a, e * t0, y(t0) + d), P(b, e * t0, y(t0) + d), P(b + z, e * t1, y(t1) + d), P(a + z, e * t1, y(t1) + d)], uv = [[a, 0], [b, 0], [b, hw / 2], [a, hw / 2]]; if (e < 0) { v.reverse(); uv.reverse(); } S.quad(...v, { col, sky: 0.26, lamp: 0.2, uv });
  }
  for (let s = 0.2, i = 0; s < L; s += 1.05 + r() * 0.45, i++) {   // pairs of rafters; every third with a tie and struts
    const m = OLDW.map((v) => v * (0.55 + r() * 0.5)), o = { col: m, sky: 0.36, lamp: 0.26 }, lean = (r() - 0.5) * 0.3;
    for (const e of [-1, 1]) pole((v) => P(s + lean * v, e * hw * (1 - v * 1.04), E + (RY - E) * v), 6, 0.11, o);
    if (i % 3 === 1) { pole((v) => P(s, hw * (2 * v - 1), E + 0.02 + 0.05 * v), 7, 0.1, o); for (const e of [-1, 1]) { pole((v) => P(s, e * hw * (0.55 - 0.5 * v), E + 0.05 + (RY - E - 0.15) * v), 3, 0.06, o); pole((v) => P(s, e * hw * 0.55, E + (RY - E) * 0.43 * v), 2, 0.06, o); } pole((v) => P(s, 0, E + (RY - E) * v), 3, 0.07, o); }
  }
  for (const e of [-1, 1]) for (const v of [0.03, 0.17, 0.32, 0.46, 0.6, 0.74, 0.88]) for (let s = 0; s < L; s += 2.6) { const o = { col: SOOT.map((k) => k * (0.8 + r() * 0.6)), sky: 0.34, lamp: 0.24 }, j = (r() - 0.5) * 0.09; pole((u) => P(s + 2.75 * u, e * hw * (1 - v) + j * u, E + (RY - E) * v + 0.06 + (r() - 0.5) * 0.02), 4, 0.06, o); }   // battens
  for (const e of [-1, 1]) for (let s = 1.1; s < L - 0.6; s += 2.95) { const c = P(s, e * (hw - 0.42), 0), h = 0.2 + r() * 0.35; B.of('crust').box(c[0], 4.45, c[2], 0.45 + r() * 0.2, h, 0.42, { yaw: r() * 0.3, col: [0.94, 0.9, 0.83], sky: 0.5, lamp: 0.3, skip: '' }); }   // stumps of the vault that fell
  const g = B.of('glow'); for (let s = 3; s < L; s += 6.5) { const c = P(s, 0.2, 0); w.bar([c[0], E - 0.55, c[2]], [c[0], E, c[2]], 0.012, { col: [0.05, 0.05, 0.05] }); g.lathe(c[0], E - 0.7, c[2], [[0.005, 0], [0.034, 0.03], [0.036, 0.07], [0.016, 0.14]], 8, { col: [1, 1, 1] }); }
}
export function build(ctx) { const g = new Group(), B = new Bufs(), l = LANES.find((x) => x.id === 'abafath'); timberLane(B, l); B.meshes(mats(ctx), g); g.position.set(-64, 0, -16); const o = new Group(); o.add(g); return o; }
