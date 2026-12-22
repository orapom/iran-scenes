// The promenade below the memorial: brick paving falling gently north-east between the road and the hill, a runnel
// down its middle with three octagonal fountains, blue benches facing in, white twin cone lamps in two rows, yellow
// sunshades at the far end, a stone kerb wall under the hill's lawn.
import { Group } from 'three';
import { Kit } from './kit.js';
import { shared } from './shared.js';
import { PROMENADE, FOUNTAINS, RUNNEL, polyDist, along } from './site.js';
import { promenadeY } from './relief.js';
import { waterMaterial } from './water.js';
import { lampTwin, bench, sunshade } from './props.js';

export const meta = {
  id: 'pishkuh/promenade', name: { fa: 'پیاده‌راه حوض‌ها', en: 'Promenade of the fountains' }, kind: 'building-part', place: 'pishkuh', made: 'code',
  size: { w: 75, d: 137, h: 13 }, sources: ['places/pishkuh/NOTES.md#promenade'], budget: { tris: 16000 },
};
export function build(ctx) {
  const { M, U } = shared(ctx), F = new Kit(), K = new Kit(), g = new Group(), lamps = [], py = promenadeY;
  F.flat('brickPave', PROMENADE, (x, z) => py(x, z) + 0.06);
  // the runnel, and beds of flowers beside it at the fountains
  const R = along(RUNNEL, 4), d = [(RUNNEL[1][0] - RUNNEL[0][0]), RUNNEL[1][1] - RUNNEL[0][1]], l = Math.hypot(...d), t = [d[0] / l, d[1] / l], n = [-t[1], t[0]], rot = Math.atan2(t[0], t[1]);
  for (const s of [-1, 1]) K.wall('pinkStone', R.map(([x, z]) => [x + n[0] * 0.45 * s, z + n[1] * 0.45 * s]), 0.22, (x, z) => py(x, z) + 0.17, (x, z) => py(x, z) - 0.2);
  F.flat('basinDark', [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([s, e]) => { const p = RUNNEL[e]; return [p[0] + n[0] * 0.35 * s, p[1] + n[1] * 0.35 * s]; }), (x, z) => py(x, z) + 0.075);
  const W = { w: waterMaterial(U, '#4c5e58') }, D = new Kit();
  for (const [x, z] of FOUNTAINS) {
    const y = py(x, z); K.cyl('pinkStone', x, y - 0.2, z, 2.0, 1.85, 1.0, 8, { smooth: false, cap: false }); const q = (r, k, h) => { const a = k / 8 * 6.2832; return [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r]; };
    for (let k = 0; k < 8; k++) { K.face('coping', [q(2.05, k, 0.82), q(2.05, k + 1, 0.82), q(1.5, k + 1, 0.82), q(1.5, k, 0.82)]); K.face('coping', [q(2.05, k, 0.68), q(2.05, k + 1, 0.68), q(2.05, k + 1, 0.82), q(2.05, k, 0.82)]); K.face('basinDark', [q(1.5, k + 1, 0.2), q(1.5, k, 0.2), q(1.5, k, 0.82), q(1.5, k + 1, 0.82)]); }
    D.face('w', Array.from({ length: 8 }, (_, k) => q(1.5, k, 0.62))); K.cyl('gold', x, y + 0.5, z, 0.08, 0.05, 0.3, 6);
    for (const s of [-1, 1]) { const bx = x + t[0] * 3.4 * s, bz = z + t[1] * 3.4 * s; K.box('coping', bx, y - 0.2, bz, 2.4, 0.36, 1.5, rot); K.box('hedge', bx, y + 0.1, bz, 2.0, 0.4, 1.1, rot); }
  }
  // benches, lamps, sunshades: both sides, facing the runnel
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) {
    const e = 4 + k * 8.4, x = RUNNEL[0][0] + t[0] * e + n[0] * s * 5.4, z = RUNNEL[0][1] + t[1] * e + n[1] * s * 5.4; if (e > 72) continue;
    if (polyDist(x, z, PROMENADE) < -0.5) bench(K, x, py(x, z) + 0.06, z, Math.atan2(-n[0] * s, -n[1] * s)); if (k % 2 === 0) { const lx = x + t[0] * 4.2, lz = z + t[1] * 4.2; if (polyDist(lx, lz, PROMENADE) < -0.3) lamps.push(...lampTwin(K, lx, py(lx, lz), lz, rot)); }
  }
  for (const [x, z] of [[348, -236], [351.5, -241], [355, -247], [358.5, -252]]) sunshade(K, x + 3.5, py(x, z), z + 3); for (const [x, z] of [[342, -238], [345.5, -244], [349, -250]]) sunshade(K, x - 1, py(x, z), z);
  // the low wall under the hill's lawn
  K.wall('rubble', [[300.4, -127], [297.4, -141], [302.4, -152], [313.4, -164], [326.4, -179], [334.4, -196], [350.4, -227], [367.4, -254]].flatMap((p, i, A) => (i < A.length - 1 ? [p, [(p[0] + A[i + 1][0]) / 2, (p[1] + A[i + 1][1]) / 2]] : [p])).filter((p) => !(p[1] < -174 && p[1] > -186)).map(([x, z]) => [x + 0.9, z - 0.35]), 0.4, (x, z) => py(x, z) + 0.75, (x, z) => py(x, z) - 0.8);
  const a = F.group(M), b = K.group(M), w = D.group(W, { cast: false }); g.add(a, b, w); g.userData = { ground: a.children, solids: [b], lamps }; return g;
}
