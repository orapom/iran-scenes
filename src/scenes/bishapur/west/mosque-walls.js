// The mosque's outer walls as they stand: rubble in courses, broken by the profiles of the measured faces (u-map-67, 68, 69), laid stone by stone by the shared
// wall library, whose rubble was read off a wall of this town. Round towers, the three doorways walled up long ago, the mihrab's stepped niche: stonework.js.
import { Color, Group } from 'three';
import { wall } from '../../../lib/walls.js';
import { groundY } from '../site.js';
import { WestWork } from './masonry.js';
import { Stonework } from '../neighbours/stonework.js';
import { MQ, WALLS, TOWERS, MIHRAB, BLOCKED, ROOMS, along, sm } from './plan.js';

export const meta = {
  id: 'bishapur/mosque-walls', name: { fa: 'دیوارها، برج‌ها و محراب مسجد جامع بیشاپور', en: 'Walls, towers and mihrab of Bishapur\'s congregational mosque' }, kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 94.6, d: 60.1, h: 7.6 }, sources: ['u-map-66', 'u-map-67', 'u-map-68', 'u-map-69', 'sat-mosque', 'places/bishapur/NOTES.md#the-mosque-the-bath-and-the-four-arches'], budget: { tris: 900000 },
};
const quad = (a, b, c, d) => [MQ.at(a, b), MQ.at(c, b), MQ.at(c, d), MQ.at(a, d)];
export function outerWalls() {
  return WALLS.map((w, i) => {
    const [a, b] = w.s, n = Math.max(2, Math.round((b - a) / 3.5)), line = Array.from({ length: n + 1 }, (_, k) => MQ.at(...w.at(a + (b - a) * k / n))), jag = (s) => (Math.sin(s * 5.3 + i) + Math.sin(s * 2.1 + i * 3)) * 0.07;
    const W = wall({}, 'rubble', { line, height: (s) => Math.max(0.25, along(w.h, a + s) + jag(s)), thick: w.thick, at: [0, MQ.floor, 0], ground: groundY, seed: 31 + i * 7, bare: 0.12, heap: 0.4, sink: 0.45, ms: 4, course: { dh: 0.3, dw: 0.6, jitter: 0.2, sway: 0.07, split: 0.09 }, look: { dirt: '#a4957b', smear: '#b0a28a' } });
    W.name = 'mosque-' + w.id; W.userData.mid = MQ.at(...w.at((a + b) / 2)); W.userData.len = b - a; return W;
  });
}
// the light the ground throws back, which the library's stones do not know (the scene's own stones have it: mats.js); its materials are made as one comes near
export const BOUNCE = { value: new Color(0, 0, 0) };
export function lit(w) {
  w.traverse((o) => { const m = o.material; if (!m?.isMeshStandardMaterial || m.userData.lit) return; m.userData.lit = true; const base = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { base.call(m, sh, r); sh.uniforms.uBounce = BOUNCE; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uBounce;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce;'); }; m.customProgramCacheKey = () => key + '-lit'; });
}
// the towers, the rooms, the mihrab, the arches of the blocked doors
export function* smallMasonry(S) {
  const foot = (x, z) => groundY(x, z) - 0.3, F = MQ.floor;
  for (const [u, v, r, h] of TOWERS) { const L = 2 * Math.PI * r, P = (a, k = r) => MQ.at(u + Math.cos(a) * k, v + Math.sin(a) * k), at = (s) => { const a = s / r, [x, z] = P(a), n = MQ.n(Math.cos(a), Math.sin(a)); return [x, z, ...n]; }; S.face(L, at, (s) => foot(...P(s / r)), (s) => F + h + Math.sin(s * 1.7 + u) * 0.12, { style: 'neat', step: 0.3, seed: u }); const [cx, cz] = MQ.at(u, v); S.top((s, t) => { const [x, z] = P(s * 6.2832); return [cx + (x - cx) * t, F + h + 0.1 * (1 - t), cz + (z - cz) * t]; }, L, r, { many: 10, rim: 0.5, big: 0.2 }); }
  for (const [i, [a, b, c, d, h, k]] of ROOMS.entries()) { if (i % 9 === 8) yield; const q = quad(a, b, c, d), L = Math.max(c - a, d - b), y = Math.max(F + h, foot(...MQ.at((a + c) / 2, (b + d) / 2)) + 0.3 + Math.min(h, k === 'r' ? h * 0.6 : 0.35)); S.slab(q, foot, (s, t) => y + (Math.sin((c - a > d - b ? s : t) * L * 0.9 + i) * 0.12 - 0.1) * (k === 'r' ? 1.6 : 0.8), { style: k === 'r' ? 'mixed' : 'small', rag: k === 'r' ? 0.2 : 0.1, many: k === 'r' ? 16 : 12, big: k === 'r' ? 0.26 : 0.18, step: 0.35, rim: 0.7, seed: i }); }
  // loose stones down the broken slopes of the outer walls, where the library shows its bare core
  for (const w of WALLS) for (let s = w.s[0]; s < w.s[1]; s += 0.12) { const d = Math.abs(along(w.h, s + 0.12) - along(w.h, s)) / 0.12; if (d < 0.8) continue; for (let k = d * 0.12 * w.thick * 11; k > 0; k--) { if (S.r() > k) break; const t = S.r(), e = s + S.r() * 0.12, [u, v] = w.at(e), id = w.id.slice(0, 2), [p, q] = id === 'nw' ? [0, 1] : id === 'ne' ? [-1, 0] : id === 'se' ? [0, -1] : [1, 0], [x, z] = MQ.at(u + p * w.thick * t, v + q * w.thick * t); S.loose(x, F + along(w.h, e) - 0.12, z, 0.13 + S.r() ** 1.6 * 0.22); } }
  yield;
  // ---- the mihrab: the tower's round back, the niche's steps, the broken top on either side
  const { v: V, r: R, top, steps } = MIHRAB, H = (u, w) => F + top + (w > 0 ? 1.9 * sm(1.1, 2.1, w) : 0) + Math.sin(u * 2.3 + w * 1.9) * 0.14, C0 = 0.2;
  S.face(Math.PI * R, (s) => { const a = Math.PI * 1.5 - s / R, [x, z] = MQ.at(C0 + Math.cos(a) * R, V + Math.sin(a) * R); return [x, z, ...MQ.n(Math.cos(a), Math.sin(a))]; }, (s) => { const a = Math.PI * 1.5 - s / R; return foot(...MQ.at(C0 + Math.cos(a) * R, V + Math.sin(a) * R)); }, (s) => { const a = Math.PI * 1.5 - s / R; return H(C0 + Math.cos(a) * R, Math.sin(a) * R); }, { style: 'neat', step: 0.25, seed: 71 });
  const face = (u0, w0, u1, w1, n, seed) => { const L = Math.hypot(u1 - u0, w1 - w0); if (L < 0.05) return; S.face(L, (s) => { const [x, z] = MQ.at(u0 + (u1 - u0) * s / L, V + w0 + (w1 - w0) * s / L); return [x, z, ...MQ.n(...n)]; }, (s) => foot(...MQ.at(u0 + (u1 - u0) * s / L, V + w0 + (w1 - w0) * s / L)), (s) => H(u0 + (u1 - u0) * s / L, w0 + (w1 - w0) * s / L), { style: 'neat', step: 0.2, mud: 0.14, seed }); };
  let last = 2.3; steps.forEach(([a, b, w], i) => { for (const g of [-1, 1]) { face(a, g * last, a, g * w, [1, 0], 80 + i * 2 + g); face(b, g * w, a, g * w, [0, -g], 90 + i * 2 + g); } last = w; }); { const [, b, w] = steps[steps.length - 1]; face(b, -w, b, w, [1, 0], 99); }
  const hw = (u) => { for (const [a, b, w] of steps) if (u <= a && u >= b) return w; return 0; }, out = (u) => (u > C0 ? 2.3 : Math.sqrt(Math.max(0.02, R * R - (u - C0) ** 2)));
  for (const g of [-1, 1]) S.top((s, t) => { const u = -1.7 + 3.65 * s, a = hw(u) + 0.02, w = g * (a + (Math.max(a, out(u)) - a) * t), [x, z] = MQ.at(u, V + w); return [x, H(u, w) - 0.05, z]; }, 3.6, 1.5, { many: 14, step: 0.22, rim: 0.6, big: 0.2 });
  // ---- the arches of three doors walled up long ago, their stones a little proud of the face (u-map-67)
  const own = (x, y, z, n, l, h, d, a, k) => { const t = 0.82 + S.r() * 0.3; Stonework.prototype.put.call(S, x, y, z, n, l, h, d, a, k, [0.86 * t, 0.76 * t, 0.6 * t]); };      // (the library's stones are warmer than ours)
  const nw = WALLS[0].at; for (const [s0, w, sp, cr] of BLOCKED) { const n = MQ.n(0, -1), t = MQ.n(-1, 0), n0 = 17; for (let i = 0; i < n0; i++) { const a = Math.PI * (i + 0.5) / n0, rx = w + 0.17, ry = cr - sp + 0.17, s = s0 - Math.cos(a) * rx, [x, z] = MQ.at(...nw(s)); own(x + n[0] * 0.015, F + sp + Math.sin(a) * ry, z + n[1] * 0.015, n, 0.3 + S.r() * 0.1, 0.18 + S.r() * 0.05, 0.09, Math.atan2(Math.sin(a) * w / ry, Math.cos(a)) * (t[0] * n[1] - t[1] * n[0] > 0 ? 1 : -1), S.squared()); }
    for (const g of [-1, 1]) for (let y = groundY(...MQ.at(...nw(s0))) + 0.1; y < F + sp; ) { const h = 0.24 + S.r() * 0.12, [x, z] = MQ.at(...nw(s0 + g * (w + 0.16))); own(x + n[0] * 0.015, y + h / 2, z + n[1] * 0.015, n, 0.26 + S.r() * 0.2, h, 0.08, 0, S.squared()); y += h; } }
}
export function build(ctx = {}) { const S = new WestWork(5), R = new Group(); for (const _ of smallMasonry(S)) ; const G = S.finish('sample', ctx.mat, ctx.mat), [x, z] = MQ.at(0, 29); G.position.set(-x, -MQ.floor, -z); G.userData.near({ position: { x, y: MQ.floor, z } }); R.add(G); return R; }
