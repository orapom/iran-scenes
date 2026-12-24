// The Unfinished Gate (part 5): the entrance to the court of the Hall of a Hundred Columns, never finished. Two jambs of rough blocks piled up for a pair of
// guardian beasts looking south over the court, only their outlines hewn; four column bases, one with its first drum still unfluted; low walls on the
// eastern and northern sides. Unfinished in both eras. Today: as it stands, the topmost stones gone or shifted, the bull capital made for it
// shown on the ground behind glass. As left by its masons: the same stones sharp, both heads' blocks set, the brick walls risen to a man's height and
// a half, a timber scaffold, stones waiting on their sledges (analogy: the unfinished tomb and quarries; low confidence).
import { Mesh, LOD, Float32BufferAttribute, CylinderGeometry, BoxGeometry, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HC, UG, hallGroup } from './hundred-plan.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { mudWall } from './hundred-walls.js';
import { ROAD } from './hundred-stone.js';
import { sculpt } from './gate-sculpt.js';
import { bullUnit, UNIT_BOUNDS } from './apadana-capital.js';

const lerp = (P, y) => { let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))); return a.map((v, k) => v + (b[k] - v) * t); };
// the beast's rough outline: [height, front, back, half width], metres; front and back from the jamb's face (+ outward)
const BODY = [[1.06, 0.42, -1.9, 1.0], [1.5, 0.14, -1.85, 0.92], [2.1, -0.04, -1.8, 0.9], [2.5, 0.03, -1.8, 0.94], [2.56, 0.12, -1.8, 1.0], [2.9, 0.3, -1.8, 1.04], [3.5, 0.36, -1.8, 1.05], [3.9, 0.3, -1.75, 1.0]];
const HEADW = [[3.92, 0.02, -1.65, 0.7], [4.3, 0.12, -1.55, 0.74], [4.75, 0.42, -1.4, 0.72], [5.25, 0.9, -1.15, 0.66], [5.7, 1.22, -0.85, 0.58], [6.02, 1.12, -0.4, 0.46]];
const HEADE = [[3.92, 0.02, -1.6, 0.74], [4.35, 0.1, -1.3, 0.76], [4.7, 0.16, -1.05, 0.7], [4.76, 0.3, -0.9, 0.66], [5.0, 0.2, -0.75, 0.55], [5.4, -0.05, -0.65, 0.36]];
export function unfinishedGate(era = 'today') {
  const C = era === 'complete', { site, g } = hallGroup('hundred-gate'), b = new SB(), y0 = HC.court, A = HC.gateU, r = rnd(12.7);
  const wear = C ? 0.02 : 0.055, amp = C ? 0.05 : 0.09;
  for (const k of [-1, 1]) {
    const map = (s, y, d) => [A + k * (UG.p + UG.jw / 2) + s, y0 + y, UG.v0 + d]; b.at(map);   // s across the jamb, d outward (south)
    const L = UG.v0 - UG.v1, hw = UG.jw / 2;
    // a mass turned from its sections: a rounded square, hewn rough, in courses
    const mass = (P, j0, seed, id) => { const EX = 7; const y1 = P[P.length - 1][0], nv = Math.round((y1 - j0) / 0.09), nu = 72; b.grid((u, v) => { const y = j0 + (y1 - j0) * v, [, f, bk, w] = lerp(P, y), a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.pow(Math.abs(c) ** EX + Math.abs(s) ** EX, 1 / EX), n = (vn(c * 2.2 + seed, y * 1.5, s * 2.2) - 0.5) * amp * 2.6 - (C ? 0.03 : 0.09) * Math.max(0, 1 - Math.abs(vn(c * 1.4 + seed, y * 0.9, s * 1.4) - 0.5) * 16) + (vn(c * 7 + seed, y * 6, s * 7) - 0.5) * amp; return [s * w * q * (1 + n * 0.6), y, (f + bk) / 2 + c * (f - bk) / 2 * q * (1 + n * 0.5)]; }, nu, nv, [0, 0, 0], id, 1);
      const [, f, bk, w] = P[P.length - 1]; b.grid((u, v) => { const a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.pow(Math.abs(c) ** EX + Math.abs(s) ** EX, 1 / EX), n = (vn(c * 2.2 + seed, y1 * 1.5, s * 2.2) - 0.5) * amp * 2.6 + (vn(c * 7 + seed, y1 * 6, s * 7) - 0.5) * amp; return [s * w * q * (1 + n * 0.6) * v, y1 + 0.12 * (1 - v * v), (f + bk) / 2 + c * (f - bk) / 2 * q * (1 + n * 0.5) * v]; }, nu, 3, [0, 1, 0], id, C ? 1 : 1.7); };
    const at = (P, a, e) => [lerp(P, a), ...P.filter((p) => p[0] > a && p[0] < e), lerp(P, e)];
    mass(at(BODY, 1.06, 2.53), 1.06, k * 3 + 5, r()); mass(at(BODY, 2.56, 3.9), 2.56, k * 5 + 9, r()); const HD = C || k < 0 ? HEADW : HEADE; mass(HD, 3.92, k * 7 + 21, r());
    const rk = (s0, s1, a, e, d0, d1, o = {}) => b.rock(s0, s1, a, e, d0, d1, { id: r(), fin: 1, amp, wear, step: 0.3, seed: s0 * 3 + d0 * 7 + a + k, fq: 1.6, ...o });
    // the plinth course, the front stone standing out
    rk(-hw - 0.1, hw + 0.1, -0.3, 1.05, -1.6, 0.75); { let d = -L; while (d < -1.65) { const l = Math.min(-1.6 - d, 1.1 + r() * 0.9); rk(-hw + r() * 0.1, hw + r() * 0.12, -0.3, 1.0 + r() * 0.06, d + 0.01, d + l - 0.02); d += l; } }
    // the jamb behind the beast, two blocks thick, course by course; the topmost gone today
    const tops = C ? [2.5, 3.85, 5.2] : k < 0 ? [2.45, 3.7, 4.6] : [2.5, 3.6, 4.35]; let y = 1.05;
    tops.forEach((t, j) => { let d = -L + (C ? 0 : j * 0.35); const end = -1.8 - (j === 2 ? 0.05 : 0); while (d < end - 0.2) { const l = Math.min(end - d, 1.2 + r() * 1.3), gone = !C && j === 2 && r() < 0.45; if (!gone) { const tt = t - (C ? 0 : r() * 0.18); if (r() < 0.5) { rk(-hw, 0, y, tt, d + 0.02, d + l - 0.02); rk(0.02, hw, y, tt - 0.05, d + 0.02, d + l - 0.02); } else rk(-hw + r() * 0.06, hw, y, tt, d + 0.02, d + l - 0.02); } d += l; } y = t; });
    // the return at the back that stood in the brick wall
    for (const [a, e, w] of [[-0.3, 1.0, 0.9], [1.02, 2.4, 0.8], [2.42, 3.4, 0.55]]) if (C || k < 0 || a < 2) rk(k > 0 ? hw - 0.05 : -hw - w, k > 0 ? hw + w : -hw + 0.05, a, e, -3.4, -2.0);
  }
  // ---------------------------------------------------------------- the bases: two square steps, a torus; one with the first drum on it
  b.at((s, y, d) => [A + s, y0 + y, d]);
  UG.cols.forEach(([u, v], i) => { const j = (n) => (C ? 0 : (r() - 0.5) * n), o = { amp: 0.02, wear: C ? 0.008 : 0.03, step: 0.5, fin: 0.7 }; b.rock(u - 1.26, u + 1.26, -0.2, 0.62, v - 1.26, v + 1.26, { ...o, id: r(), seed: u }); if (i === 0 && !C) { b.rock(u - 1.0, u + 0.5, 0.62, 1.1, v - 0.9, v + 0.7, { id: r(), fin: 1.5, amp: 0.12, wear: 0.08, step: 0.25, seed: 8 }); return; } b.rock(u - 1.04 + j(0.1), u + 1.04, 0.62, 1.15, v - 1.04, v + 1.04 + j(0.1), { ...o, id: r(), seed: v });
    if (i === UG.partly || (C && i !== 0)) { const H = i === UG.partly ? 3.5 : 1.45, id = r(); b.grid((s, t) => { const a = -s * Math.PI * 2, y = 1.15 + 0.3 * t, q = 0.9 + 0.1 * Math.sin(t * Math.PI); return [u + Math.cos(a) * q, y, v + Math.sin(a) * q]; }, 40, 6, [0, 0, 0], id, 0.4);
      const ragged = (a) => H - (C ? 0.03 : 0.25) * vn(Math.cos(a) * 2, Math.sin(a) * 2, 4), f = (s, t) => { const a = -s * Math.PI * 2, n = 0.03 * (vn(Math.cos(a) * 5, t * 14, Math.sin(a) * 5) - 0.5); return [u + Math.cos(a) * (0.9 + n), 1.45 + (ragged(a) - 1.45) * t, v + Math.sin(a) * (0.9 + n)]; }; b.grid(f, 48, H > 2 ? 14 : 1, [0, 0, 0], id, 1); b.grid((s, t) => { const p = f(s, 1); return [u + (p[0] - u) * t, p[1] + 0.03 * (1 - t), v + (p[2] - v) * t]; }, 48, 2, [0, 1, 0], id, C ? 1 : 2); } });
  // ---------------------------------------------------------------- stones lying about (the plan of the remains); as left by the masons, blocks waiting in order
  const loose = C ? [[-13, -121, 1.2, 0.7, 1.0], [-10, -121.3, 1.0, 0.7, 0.9], [-12, -124.5, 1.3, 0.6, 0.8], [11, -106.5, 1.1, 0.7, 1.0], [14.2, -106.2, 1.0, 0.6, 0.9], [-9.5, -106, 0.8, 0.8, 0.9], [8, -139, 1.2, 0.7, 0.9]] : [[-7.2, -112.6, 0.8, 0.5, 1.0], [-6.9, -109.6, 0.7, 0.6, 0.7], [-8.8, -113.4, 0.5, 0.6, 0.6], [8.3, -108.2, 0.75, 0.55, 0.8], [9.6, -109.4, 0.5, 0.45, 0.7], [7.6, -106.4, 0.45, 0.4, 0.5], [-1.5, -134.6, 1.0, 0.7, 0.8], [-3.6, -134.3, 0.8, 0.8, 0.7], [1.2, -134.9, 0.9, 0.6, 0.9], [-6.5, -132, 0.6, 0.5, 0.6], [-9.2, -136, 0.7, 0.6, 0.5], [8.2, -133.4, 0.9, 0.6, 0.8], [10.8, -132.6, 0.8, 0.5, 0.7], [-4.2, -107.8, 0.7, 0.45, 0.42]];
  for (const [u, v, a, c, h] of loose) b.rock(u - a, u + a, -0.15, h, v - c, v + c, { id: r(), fin: 1.1, amp: C ? 0.05 : 0.12, wear: C ? 0.02 : 0.08, step: 0.28, seed: u + v });
  const m = new Mesh(b.build(), ROAD.stone({ seed: 7.4, tint: [0.95, 0.875, 0.82] })); m.name = 'hundred-gate-stones'; ROAD.casts(m); ROAD.hook(m); g.add(m);
  // ---------------------------------------------------------------- the brick walls: footings; as left, risen unevenly
  const w = new SB(); UG.walls.forEach((q, i) => { const s = { ...q, r: [q.r[0] + A, q.r[1] + A, q.r[2], q.r[3]] }; mudWall(w, s, { h: C ? 2.7 - (i % 2) * 0.5 : 1.2, y0, low: !C, seed: i + 40 }); }); if (C) UG.plan.forEach((q, i) => mudWall(w, { ...q, r: [q.r[0] + A, q.r[1] + A, q.r[2], q.r[3]] }, { h: 1.1 + (i % 3) * 0.45, y0, low: false, seed: i + 50 }));
  const wm = new Mesh(w.build(), ROAD.ground('mud')); wm.name = 'hundred-gate-walls'; ROAD.casts(wm); ROAD.hook(wm); g.add(wm);
  if (C) { // the scaffold round the western jamb, sledges under two of the waiting stones
    const t = new SB(), cx = A - UG.p - UG.jw / 2; for (const u of [-2.3, 1.9]) for (const v of [-118, -115.4, -112.8, -110.4]) t.box(cx + u - 0.06, cx + u + 0.06, y0, y0 + 6.6, v - 0.06, v + 0.06, { id: (u + v + 200) % 1 }); for (const y of [2.2, 4.4, 6.2]) { for (const u of [-2.3, 1.9]) t.box(cx + u - 0.05, cx + u + 0.05, y0 + y, y0 + y + 0.1, -118.4, -110, { id: y % 1 }); for (const v of [-118, -115.4, -112.8, -110.4]) if (y < 6 || v < -111) t.box(cx - 2.6, cx + 2.2, y0 + y - 0.1, y0 + y, v - 0.05, v + 0.05, { id: (y + v + 200) % 1 }); if (y < 5) for (let i = 0; i < 3; i++) t.box(cx - 2.3 - 0.2 + i * 0.24, cx - 2.3 + 0.02 + i * 0.24, y0 + y + 0.1, y0 + y + 0.15, -118.3, -110.1, { id: i * 0.3 }); }
    for (const [u, v] of [[-13, -121], [11, -106.5]]) for (const q of [-0.4, 0.4]) t.box(u - 1.6, u + 1.7, y0, y0 + 0.14, v + q - 0.08, v + q + 0.08, { id: 0.4 });
    const tm = new Mesh(t.build(), ROAD.ground('beam', { color: 0xd8cec2 })); tm.name = 'hundred-scaffold'; ROAD.casts(tm); g.add(tm); }
  // ---------------------------------------------------------------- the double-bull capital: behind glass today; lying beside its column as left
  const lod = new LOD(), mat = ROAD.stone({ fresh: C, coat: true, seed: 2.9, tint: [0.98, 0.92, 0.84] }); lod.position.set(-9.5, y0 + (C ? 0.02 : 0.32), -126.5); lod.rotation.y = 0.35; g.add(lod);
  if (!C) { const st = [new BoxGeometry(4.0, 0.3, 1.7).rotateY(0.35).translate(-9.5, y0 + 0.17, -126.5)], gl = []; for (const [x, z, w0, d] of [[0, 1.9, 5.6, 0.014], [0, -1.9, 5.6, 0.014], [2.8, 0, 0.014, 3.8], [-2.8, 0, 0.014, 3.8]]) gl.push(new BoxGeometry(w0, 1.3, d).translate(x, 0.75, z).rotateY(0.35).translate(-9.5, y0, -126.5)); for (const x of [-2.8, 0, 2.8]) for (const z of [-1.9, 1.9]) st.push(new CylinderGeometry(0.03, 0.03, 1.4, 6).translate(x, 0.7, z).rotateY(0.35).translate(-9.5, y0, -126.5));
    const s = new Mesh(mergeGeometries(st.map((q) => q.toNonIndexed())), new MeshStandardMaterial({ color: 0x9c9a92, roughness: 0.7 })); ROAD.casts(s); g.add(s); const q = new Mesh(mergeGeometries(gl.map((x) => x.toNonIndexed())), new MeshStandardMaterial({ color: 0xa8c4b8, roughness: 0.06, transparent: true, opacity: 0.22, depthWrite: false })); q.renderOrder = 2; g.add(q); }
  const put = (geo, d) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let i = 0; i < n; i++) s[i * 2] = 0.3; geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); const q = new Mesh(geo, mat); q.name = 'hundred-gate-capital'; if (!d) ROAD.casts(q); lod.addLevel(q, d); };
  site.userData.ready = sculpt({ prims: bullUnit(), cell: 0.12, bounds: UNIT_BOUNDS, noise: 0 }).then((q) => { put(q, 40); return sculpt({ prims: bullUnit(), cell: 0.045, bounds: UNIT_BOUNDS, noise: C ? 0.001 : 0.006 }); }).then((q) => put(q, 0));
  site.userData.tris = b.tris; return site;
}
export const meta = {
  id: 'persepolis-site/hundred-gate', name: { fa: 'دروازهٔ نیمه‌تمام', en: 'The Unfinished Gate' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 56, d: 44, h: 6.2 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 160000 },
};
export function build(ctx = {}) { return unfinishedGate(ctx.era); }
