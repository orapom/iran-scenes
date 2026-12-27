// The roofs over the lanes that lost their vaults: rusted trusses, rafters and purlins under a gable of corrugated sheet, with
// a band of daylight left open over the shop walls (negah-4, ava-1); flat boards on beams for one stretch; and, for the
// 1920s, poles with mats laid across (matted sheds were seen in 1816, NOTES.md; its use over the lanes is inferred).
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { LANES } from './layout.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/shed', name: { fa: 'سقف فلزی راسته', en: 'Sheet-metal roof of a lane' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 6, d: 40, h: 6.8 }, sources: ['places/kazerun-bazaar/NOTES.md#sheds'], budget: { tris: 16000 },
};
export const WALL = { shed: 4.5, boards: 4.1, mats: 3.5, flat: 3.9, poles: 5.7 };
const RUST = [0.2, 0.105, 0.065], STEEL = [0.16, 0.17, 0.17], POLE = [0.62, 0.55, 0.45];

export function shedLane(B, lane, { r = rng(3) } = {}) {
  const q = lane.path, L = q.len, hw = lane.w / 2 + 0.55, E = 5.05, RY = 5.05 + 0.3 * lane.w, n = Math.round(L / 3.1), p = L / n;
  const P = (s, t, y) => { const a = q.at(s, t); return [a[0], y, a[1]]; }, roof = B.of('sheet'), w = B.of('paint'), g = B.of('glow');
  for (let i = 0; i < n; i++) for (const side of [-1, 1]) {   // the sheets, dark with rust and soot; they do not quite meet, and a clear one lies among them now and then
    const a = i * p, b = a + p - (r() < 0.45 ? 0.025 + r() ** 2 * 0.09 : 0), c = 0.2 + 0.12 * r(), brown = r() < 0.16, clear = r() < 0.05, col = clear ? [1.2, 1.25, 1.2] : brown ? [c * 1.15, c * 0.95, c * 0.86] : [c * 0.92, c * 0.96, c * 1.14], o = { col, sky: clear ? 0.7 : 0.3, lamp: 0.13, uv: [[a, 0], [b, 0], [b, hw], [a, hw]] }, lift = r() < 0.2 ? 0.05 : 0;
    const k = [P(a, side * (hw + 0.25), E - 0.05), P(b, side * (hw + 0.25), E - 0.05), P(b, lift * side, RY - lift * 0.3), P(a, lift * side, RY - lift * 0.3)]; if (side < 0) k.reverse(), o.uv.reverse(); roof.quad(...k, o);
    if (!clear) { const f = 0.88 + 0.24 * ((c - 0.2) / 0.12), T = lane.tan ? [0.66, 0.53, 0.38] : [0.6, 0.6, 0.51]; B.of('metal').quad(...k.map(([x, y, z]) => [x, y + 0.035, z]), { col: T.map((v) => v * f), sky: 1, lamp: 0, uv: o.uv }); }   // seen from above the sheets are pale, faded by the sun (satellite image)
  }
  for (let i = 0; i < n * 2.2; i++) { const s = r() * (L - 0.4), e = r() < 0.5 ? -1 : 1, v = 0.12 + r() * 0.8, t = e * hw * (1 - v), y = E + (RY - E) * v - 0.012, l = 0.05 + r() ** 2 * 0.5, a = 0.012 + r() * 0.03, k = [P(s, t - a, y - a * 0.6 * e * -1), P(s + l, t - a, y - a * 0.6 * e * -1), P(s + l, t + a, y + a * 0.6 * e * -1), P(s, t + a, y + a * 0.6 * e * -1)]; B.of('eye').quad(...k, {}); }   // nail holes and slits where a sheet has lifted, bright by day
  for (let i = 0; i <= n; i++) {
    const s = Math.min(L - 0.05, Math.max(0.05, i * p)), c = i % 5 === 3 ? STEEL : RUST, o = { col: c, sky: 0.45, lamp: 0.3 }, h = RY - E, b = (t0, y0, t1, y1, k = 0.05) => w.bar(P(s, t0, y0), P(s, t1, y1), k, o), jog = (r() - 0.5) * 0.05;
    b(-hw, E, hw, E + jog, 0.06); for (const e of [-1, 1]) { const v = 0.4 + r() * 0.2, k = (r() - 0.5) * 0.09, m = [e * hw * (1 - v), E + (RY - 0.05 - E) * v + k]; b(e * hw, E, ...m, 0.07); b(...m, 0, RY - 0.05, 0.07); }   // old rafters, none of them quite straight b(0, E, 0, RY - 0.05);
    for (const e of [-1, 1]) { b(e * hw / 3, E, e * hw / 3, E + h * 0.66, 0.04); b(e * hw * 0.67, E, e * hw * 0.67, E + h * 0.33, 0.04); b(e * hw / 3, E, 0, RY - 0.1, 0.035); b(e * hw * 0.67, E, e * hw / 3, E + h * 0.66, 0.035); b(e * hw, E, e * hw * 0.67, E + h * 0.33, 0.035);
      if (i < n) w.bar(P(s + p / 2, e * hw, E + 0.02), P(s + p / 2, 0, RY - 0.05), 0.055, o); }   // a rafter between two trusses
    for (const side of [-1, 1]) w.bar(P(s, side * (hw - 0.45), 4.3), P(s, side * (hw - 0.45), E), 0.08, o);
    if (i < n) {
      const s1 = (i + 1) * p; for (const e of [-1, 1]) for (const v of [0.02, 0.22, 0.42, 0.62, 0.82, 0.98]) { const t = e * hw * (1 - v), y = E + h * v + 0.03; w.bar(P(s, t, y), P(Math.min(L, s1), t, y + (r() - 0.5) * 0.03), 0.045, o); }
      if (i % 2 === 0) { const m = s + p * 0.5; g.bar(P(m - 0.6, 0.2, E - 0.12), P(m + 0.6, 0.2, E - 0.12), 0.045, { col: [1, 1, 1] }); w.bar(P(m - 0.64, 0.2, E - 0.06), P(m + 0.64, 0.2, E - 0.06), 0.07, { col: [0.7, 0.7, 0.68], sky: 0.5 }); }
      if (r() < 0.5) { let a = P(s, -hw + 0.6, 4.7); for (let k = 1; k <= 4; k++) { const v = k / 4, e = P(s + p * v, -hw + 0.6 + v * hw, 4.7 - 0.9 * v * (1 - v)); w.bar(a, e, 0.016, { col: [0.02, 0.02, 0.02], sky: 0.4 }); a = e; } }
    }
  }
}
export function boardLane(B, lane) {
  const q = lane.path, L = q.len, hw = lane.w / 2 + 0.4, Y = 4.3, w = B.of('wood');
  const P = (s, t, y) => { const a = q.at(Math.min(L, s), t); return [a[0], y, a[1]]; };
  for (let s = 0.2; s < L; s += 1.15) w.bar(P(s, -hw, Y), P(s, hw, Y), 0.14, { col: [0.75, 0.72, 0.7], sky: 0.35, lamp: 0.3 });
  for (let s = 0; s < L; s += 0.31) { if (s % 4.65 < 0.3) continue; const a = P(s, -hw, Y + 0.08), b = P(s + 0.27, -hw, Y + 0.08), c = P(s + 0.27, hw, Y + 0.08), d = P(s, hw, Y + 0.08); w.quad(a, b, c, d, { col: [0.7, 0.68, 0.66], sky: 0.35, lamp: 0.26 }); const u = (k) => [k[0], k[1] + 0.03, k[2]]; w.quad(u(d), u(c), u(b), u(a), { col: [1, 0.97, 0.93], sky: 1 }); }
  const g = B.of('glow'); for (let s = 3; s < L; s += 6) g.bar(P(s - 0.6, 0, Y - 0.16), P(s + 0.6, 0, Y - 0.16), 0.045, { col: [1, 1, 1] });
}
export function matLane(B, lane, { r = rng(3) } = {}) {
  const q = lane.path, L = q.len, hw = lane.w / 2 + 0.5, Y = 3.75, w = B.of('wood'), m = B.of('mat');
  const P = (s, t, y) => { const a = q.at(Math.min(L, Math.max(0, s)), t); return [a[0], y, a[1]]; };
  for (let s = 0.4; s < L; s += 0.8 + r() * 0.5) { const y = Y + (r() - 0.5) * 0.12, k = r() * 0.3; w.bar(P(s, -hw - k, y), P(s + (r() - 0.5) * 0.4, hw + r() * 0.4, y + (r() - 0.5) * 0.12), 0.09 + r() * 0.05, { col: POLE, sky: 0.4, lamp: 0.2 }); }
  for (let s = 0; s < L; s += 1.75) {   // mats, lapped, askew, some gone
    if (r() < 0.13) continue; const e = Math.min(L, s + 1.95), y = Y + 0.09 + r() * 0.05, a = -hw + r() * 0.3, b = hw - r() * 0.5, d = (r() - 0.5) * 0.3;
    m.sheet(4, 5, (u, v) => { const t = a + (b - a) * v; return { p: P(s + (e - s) * u + d * v, t, y + 0.05 * Math.sin(u * 6 + v * 9 + s) - 0.07 * Math.sin(v * Math.PI)), uv: [s + u * 2, v * hw * 2], sky: 0.55, lamp: 0.18 }; }, { col: [1, 0.96, 0.88], flip: true });
  }
}
export function build(ctx) {
  const g = new Group(), B = new Bufs(), l = LANES.find((x) => x.id === 'main-3');
  shedLane(B, l); B.meshes(mats(ctx), g); g.position.set(-23, 0, -31); const o = new Group(); o.add(g); return o;
}
