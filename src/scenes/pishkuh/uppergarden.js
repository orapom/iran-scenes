// The upper water garden, where the classic view is taken from: four walled terraces of lawn and crazy paving falling
// from the lookout's top wall to the lane, a stone channel down their middle, agaves, red benches, black bow lamps; and
// west of it the shell-shaped pool with its blue inner wall at the foot of the green rocks.
import { Group } from 'three';
import { Kit } from './kit.js';
import { shared } from './shared.js';
import { GARDEN, gardenAt, POOL, Y } from './site.js';
import { groundY } from './relief.js';
import { waterMaterial } from './water.js';
import { bench, lampBow } from './props.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'pishkuh/upper-garden', name: { fa: 'باغچه‌های بالا و نظرگاه', en: 'Upper garden and lookout' }, kind: 'building-part', place: 'pishkuh', made: 'code',
  size: { w: 65, d: 70, h: 14 }, sources: ['places/pishkuh/NOTES.md#upper-garden'], budget: { tris: 16000 },
};
export function build(ctx) {
  const { M, U } = shared(ctx), F = new Kit(), K = new Kit(), D = new Kit(), g = new Group(), r = rng(733), lamps = [], at = gardenAt, w = GARDEN.w, rot = Math.atan2(GARDEN.a[0], GARDEN.a[1]);
  GARDEN.tiers.forEach(([u0, u1, y], k) => {
    const strip = (a, b, m, e = 0.05) => F.flat(m, [[u0, a], [u1, a], [u1, b], [u0, b]].map(([u, v]) => at(u, v)), y + e);
    if (!k) strip(-w, w, 'pinkStone'); else { strip(-w, -4.4, 'lawn'); strip(-4.4, -1.1, 'pinkStone'); strip(1.1, 4.4, 'pinkStone'); strip(4.4, w, 'lawn'); strip(-1.1, 1.1, 'basinDark', 0.03); }
    // the terrace's outer wall, with gaps for the steps on both sides of the channel
    const lip = k ? 0.12 : 0.42; for (const [a, b] of [[-w, -4.4], [-2.4, 2.4], [4.4, w]]) { K.wall('rubble', [at(u1, a), at(u1, b)], 0.5, y + lip, y - 3); K.wall('coping', [at(u1, a), at(u1, b)], 0.62, y + lip + 0.08, y + lip); }
    const nx = GARDEN.tiers[k + 1]; const drop = nx ? y - nx[2] : 1.0, n = Math.ceil(drop / 0.18); for (const s of [-1, 1]) for (let q = 1; q < n; q++) F.box('coping', ...((p) => [p[0], y - drop - 0.6, p[1]])(at(u1 + (q - 0.5) * 0.31, s * 3.4)), 2.0, 0.65 + drop * (1 - q / n), 0.33, rot);
    if (k) for (const s of [-1, 1]) K.wall('rubble', [at(u0, s * 1.15), at(u1, s * 1.15)], 0.32, y + 0.5, y - 0.6);
    for (const s of [-1, 1]) { K.wall('rubble', [at(u0, s * w), at(u1, s * w)], 0.45, y + 0.35, y - 2.6); if (k) { bench(K, ...((p) => [p[0], y + 0.06, p[1]])(at(u1 - 1.3, s * 6.4)), Math.atan2(-GARDEN.r[0] * s, -GARDEN.r[1] * s), 'red'); } }
    if (k) for (let q = 0; q < 9; q++) { const s = q % 2 ? 1 : -1, [x, z] = at(u0 + 1 + r() * (u1 - u0 - 2), s * (5.3 + r() * 3)); for (let b = 0; b < 16; b++) { const a = r() * 6.283, e = 0.5 + r() * 0.8, L = 0.45 + r() * 0.35, sx = Math.sin(a), sz = Math.cos(a), px = sz * 0.035, pz = -sx * 0.035, p1 = [x + sx * L * 0.5 * Math.cos(e), y + 0.05 + L * 0.7 * Math.sin(e), z + sz * L * 0.5 * Math.cos(e)]; K.face('agave', [[x - px, y + 0.03, z - pz], [x + px, y + 0.03, z + pz], [p1[0] + px, p1[1], p1[2] + pz], [x + sx * L * Math.cos(e), y + 0.05 + L * Math.sin(e), z + sz * L * Math.cos(e)], [p1[0] - px, p1[1], p1[2] - pz]]); } }
  });
  K.wall('rubble', [at(-5, -w), at(-5, w)], 0.5, Y.lookout + 0.5, Y.lookout - 1);
  // the pool: round toward the garden, open behind; a coping of small bricks, a blue inner wall
  const [cx, cz] = POOL.c, py = groundY(cx + 7.4, cz), P = []; for (let i = 0; i < 30; i++) { const a = i / 30 * 6.2832; P.push([cx + Math.cos(a) * POOL.r * (1 + 0.08 * Math.cos(2 * a)), cz + Math.sin(a) * POOL.r]); }
  K.wall('coping', P, 0.55, py + 0.55, py - 1.5, true); K.wall('poolBlue', P.map(([x, z]) => [cx + (x - cx) * 0.935, cz + (z - cz) * 0.935]), 0.1, py + 0.5, py - 1.2, true); D.flat('w', P.map(([x, z]) => [cx + (x - cx) * 0.93, cz + (z - cz) * 0.93]), py + 0.15);
  for (const [x, z, a] of [[60.5, 6, 2.2], [66, -1, 2.0], [71, -3, 1.9]]) lamps.push(...lampBow(K, x, groundY(x, z), z, a));
  const a = F.group(M), b = K.group(M), c = D.group({ w: waterMaterial(U, '#4d8a7c') }, { cast: false }); g.add(a, b, c); g.userData = { ground: a.children, solids: [b], lamps }; return g;
}
