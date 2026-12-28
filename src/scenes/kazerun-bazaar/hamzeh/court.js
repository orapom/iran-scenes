// The court of the old shrine, after the entry on the shrine in the third volume of Kazeruniyeh (2002; NOTES.md#shah-hamzeh-court): gravestones as its
// floor, 2-3 cm proud; three platforms (east 1 m high, south-east beside the entrance 0.5 m, south-west); walls east and west that people sat on; opposite
// the sanctuary door an entrance corridor with a stone bench 40 cm deep along each side, a stone floor, a threshold of one stone and two hanging
// chains; a small corridor with a plank door in the north-west; palms and bitter oranges. The size of it all is INFERRED.
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
import { rng } from '../../../tex.js';
import { arcade, flat } from '../arcade.js';
export const meta = { id: 'kazerun-bazaar/hamzeh-court', name: { fa: 'صحن بقعهٔ شاه‌حمزه', en: 'Court of the Shah Hamzeh shrine' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code', size: { w: 27, d: 22, h: 4 }, sources: ['places/kazerun-bazaar/NOTES.md#shah-hamzeh-court'], budget: { tris: 16000 } };
// own frame as in shrine.js: the sanctuary's door at 0, 0; the court towards +z
export const CT = { x0: -12.5, x1: 14.8, z1: 16, out: 21.5, door: 1.35, h: 3.7 };
const STONE = [0.66, 0.6, 0.5], OLD = [0.95, 0.9, 0.8];
export function court(B) {
  const r = rng(77), { x0, x1, z1, out, door: d, h } = CT, w = B.of('white'), V = B.of('old'), W = B.of('wood'), I = B.of('metal'), sit = B.of('lime');
  B.of('earth').quad([x0, 0.012, z1], [x1, 0.012, z1], [x1, 0.012, 0], [x0, 0.012, 0], { lamp: 0.1, uv: [[x0, z1], [x1, z1], [x1, 0], [x0, 0]] });
  // gravestones: no two alike, askew, sunk to one side, some broken across or half under the earth, a path worn between the two doors (the lie of each is ours)
  for (let z = 0.75; z < z1 - 0.5; z += 0.92) for (let x = x0 + 0.3 + r() * 0.7; x < x1 - 1.2;) {
    const l = 1.05 + r() * 0.75, b = 0.5 + r() * 0.25, cx = x + l / 2; x += l + 0.08 + r() * 0.3; if (r() < 0.16 || cx + l / 2 > x1 - 0.2) continue; const k = 0.72 + r() * 0.4, worn = Math.abs(cx) < 1.4, y = 0.02 + r() * 0.012, t = (r() - 0.5) * (r() < 0.25 ? 0.5 : 0.2), c = [STONE[0] * k, STONE[1] * k * (0.97 + r() * 0.06), STONE[2] * k], zz = z + (r() - 0.5) * 0.2, C = Math.cos(t), S = Math.sin(t);
    const lay = (a0, a1, tilt, dt = 0) => { const n = 7, at = (a, q, h) => [cx + a * C + q * S, h, zz - a * S + q * C], cut = (i) => 0.009 * Math.sin(i * 2.7 + cx * 5) + 0.007 * Math.sin(i * 5.1 + z), rim = [];   // a worn slab: uneven edges, one side lower than the other
      for (let i = 0; i <= n; i++) rim.push([a0 + (a1 - a0) * i / n, -b / 2 + cut(i)]); for (let i = 0; i <= 3; i++) rim.push([a1 + cut(i + 9) + (i ? 0.01 : 0), -b / 2 + b * i / 3]); for (let i = n; i >= 0; i--) rim.push([a0 + (a1 - a0) * i / n, b / 2 + cut(i + 20)]); for (let i = 3; i >= 0; i--) rim.push([a0 + cut(i + 30), -b / 2 + b * i / 3]);
      const H = ([a, q]) => 0.014 + y + tilt * (a / l) + dt * q, mid = [(a0 + a1) / 2, 0], M = at(...mid, H(mid) + 0.002);
      for (let i = 0; i < rim.length; i++) { const p = rim[i], q = rim[(i + 1) % rim.length], P1 = at(...p, H(p)), Q1 = at(...q, H(q)); if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.004) continue; w.quad(M, Q1, P1, P1, { col: c, lamp: 0.1 }); w.quad([P1[0], 0, P1[2]], P1, Q1, [Q1[0], 0, Q1[2]], { col: c.map((v) => v * 0.72), lamp: 0.1 }); } };
    const how = r(); if (!worn && how < 0.34) { if (how < 0.13) { const m = (r() - 0.5) * l * 0.4; lay(-l / 2, m - 0.012, 0.03, 0.02); lay(m + 0.012, l / 2, -0.03, -0.02); } else lay(-l / 2, l / 2, (r() - 0.5) * 0.06, (r() - 0.5) * 0.06); continue; }
    w.box(cx, 0.005, zz, l, y, b, { yaw: t, col: c, lamp: 0.1 }); if (!worn && r() < 0.6) { w.box(cx, y + 0.005, zz, l - 0.16, 0.004, b - 0.14, { yaw: t, col: c.map((v) => v * 0.8), lamp: 0.1 }); w.box(cx, y + 0.007, zz, l - 0.24, 0.004, b - 0.21, { yaw: t, col: c.map((v) => v * 1.04), lamp: 0.1 }); }
  }
  // platforms: rubble under plaster, a stone edge, mats of reed on two of them
  const plat = (a, b, c, e, y) => { sit.box((a + b) / 2, 0, (c + e) / 2, b - a, y - 0.07, e - c, { col: OLD, lamp: 0.1 }); w.box((a + b) / 2, y - 0.07, (c + e) / 2, b - a + 0.08, 0.07, e - c + 0.08, { col: STONE, lamp: 0.1 }); };
  plat(x1 - 3.4, x1 - 0.05, 4.2, 12.4, 1); plat(d + 0.9, d + 6.2, z1 - 2.5, z1 - 0.05, 0.5); plat(-d - 6.4, -d - 0.9, z1 - 2.5, z1 - 0.05, 0.5); for (let i = 0; i < 3; i++) w.box(x1 - 3.7 - i * 0.3, 0, 8, 0.3, 0.75 - i * 0.25, 1.2, { col: STONE, lamp: 0.1 });
  for (const [x, z, a, b, y] of [[d + 3.5, z1 - 1.3, 3.2, 1.7, 0.506], [x1 - 1.8, 8.2, 2.2, 4.4, 1.006]]) B.of('mat').quad([x - a / 2, y, z + b / 2], [x + a / 2, y, z + b / 2], [x + a / 2, y, z - b / 2], [x - a / 2, y, z - b / 2], { lamp: 0.2 });
  // east and west walls, thick enough to sit on; the north-west corridor's plank door
  for (const [x, e] of [[x0, -1], [x1, 1]]) for (let z = 0; z < z1; z += 2) { const y = 2.45 + 0.06 * Math.sin(z * 1.3 + x); V.box(x + e * 0.35, 0, z + 1, 0.7, y, 2.001, { lamp: 0.1 }); sit.box(x + e * 0.35, y, z + 1, 0.8, 0.09, 2.001, { col: OLD, lamp: 0.1 }); }
  for (let i = 0; i < 6; i++) W.box(x0 + 0.03, 0.02, 1.05 + i * 0.19, 0.05, 1.85, 0.18, { col: [0.4 + 0.08 * (i % 3), 0.31, 0.23], lamp: 0.1 }); for (const y of [0.35, 1.5]) W.box(x0 + 0.07, y, 1.52, 0.04, 0.1, 1.14, { col: [0.3, 0.23, 0.17], lamp: 0.1 }); W.box(x0 + 0.02, 1.87, 1.52, 0.12, 0.14, 1.5, { col: [0.32, 0.25, 0.18], lamp: 0.1 });
  // the entrance house: one arch to the court, one to the bazaar, blind niches beside them
  const o = { mat: 'lime', col: [1, 0.97, 0.91], inMat: 'old', inSky: 0.4, inLamp: 0.35, lamp: 0.2 }, c = -x0, L = x1 - x0; arcade(B, [x1, z1], [x0, z1], h, 0.5, [[x1, d, 2.1, 1.15]], o); arcade(B, [x0, out], [x1, out], h, 0.5, [[c, d, 2.1, 1.15]], o); void L;
  for (const x of [x0, x1]) { const e = x < 0 ? 1 : -1, q = [[x, 0, z1], [x, 0, out], [x, h, out], [x, h, z1]]; if (e < 0) q.reverse(); V.quad(...q, { lamp: 0.05 }); }
  flat(B, 'clay', x0, z1, x1, out, h + 0.02, { sky: 1 });
  for (const e of [-1, 1]) { const x = e * (d + 0.12), q = [[x, 0, out - 0.5], [x, 0, z1 + 0.5], [x, 2.7, z1 + 0.5], [x, 2.7, out - 0.5]]; if (e < 0) q.reverse(); V.quad(...q, { sky: 0.42, lamp: 0.5 }); sit.box(e * (d - 0.08), 0, (z1 + out) / 2, 0.4, 0.38, out - z1 - 1.4, { col: OLD, sky: 0.45, lamp: 0.5 }); w.box(e * (d - 0.09), 0.38, (z1 + out) / 2, 0.44, 0.07, out - z1 - 1.36, { col: STONE, sky: 0.5, lamp: 0.5 }); }
  { const n = 12, R = d + 0.12, P = (i, z) => { const a = Math.PI * i / n; return [Math.cos(a) * R, 2.68 + Math.sin(a) * 0.85, z]; }; for (let i = 0; i < n; i++) V.quad(P(i, z1 + 0.45), P(i + 1, z1 + 0.45), P(i + 1, out - 0.45), P(i, out - 0.45), { sky: 0.32, lamp: 0.5 }); for (let i = 0; i < n; i++) V.quad(P(i + 1, z1 + 0.45), P(i, z1 + 0.45), P(i, out - 0.45), P(i + 1, out - 0.45), { sky: 0.32, lamp: 0.5 }); }
  for (let z = z1; z < out - 0.1; z += 0.62) for (let i = 0; i < 4; i++) { const k = 0.8 + r() * 0.3, s = 2 * d / 4; B.of('walk').box(-d + s * (i + 0.5), 0, z + 0.3, s - 0.02, 0.05 + r() * 0.008, 0.59, { col: [0.8 * k, 0.74 * k, 0.64 * k], sky: 0.5, lamp: 0.4 }); }
  w.box(0, 0, out - 0.2, 2 * d, 0.14, 0.42, { col: STONE.map((v) => v * 1.1), sky: 0.8, lamp: 0.3 });   // one single stone
  for (const e of [-1, 1]) for (let i = 0; i < 26; i++) { const y = 2.75 - i * 0.055, x = e * 0.62; I.box(x, y, out - 0.62, i % 2 ? 0.012 : 0.034, 0.062, i % 2 ? 0.034 : 0.012, { col: [0.12, 0.1, 0.085], sky: 0.5, lamp: 0.4, skip: '' }); }   // the two chains
  for (const x of [-9.4, -6.2, 5.6, 9, 12.4]) { for (const [z, y] of [[z1 - 0.015, 1]]) { const n = 10, hw = 0.95, t = (k) => 1.75 + 0.95 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k), 1.8)), 0.7) * y; for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n; sit.quad([x + b * hw, 0.6, z], [x + a * hw, 0.6, z], [x + a * hw, t(a), z], [x + b * hw, t(b), z], { col: [0.8, 0.75, 0.66], lamp: 0.1 }); } } }
}
// palms and bitter oranges: [x, z, kind, size] in the shrine's own frame
export const COURT_TREES = [[-10.8, 9.5, 'palm', 1.05], [-9.4, 12, 'palm', 0.9], [12.6, 1.9, 'palm', 1], [9.6, 2.6, 'orange', 0.9], [-10.6, 5.4, 'orange', 1]];
export function build(ctx) { const B = new Bufs(); court(B); const g = B.meshes(mats(ctx), new Group()), o = new Group(); g.position.z = -11; o.add(g); return o; }
