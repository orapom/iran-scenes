// The pale ways of the park's north-west half: the long one at the mountain's foot that ends as the lane of the narrow strip, the wide one from the
// turning place, the second one through the lawns and the links between them, with their low concrete edging; the track trodden in the red earth above
// the ditch. Outlines from the satellite picture; that they are plain concrete is inference (no joint is seen at 0.5 m a pixel).
import { Group } from 'three';
import { Kit, plain, along, lengthOf } from './kit.js';
import { stone } from './stone-material.js';
import { drape, kerb, closed } from './drape.js';
import { WAYS, LINKS, YARD, TRACK, LAWNS } from './north-plan.js';
import { LONGWAY, APRON_N, WAY_UP, TURF_UP, northG } from './north-field.js';
export const meta = {
  id: 'tang-e-tikab/north-ways', name: { fa: 'راه‌های نیمهٔ شمال غربی پارک', en: 'Ways of the park’s north-west half' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 274, d: 421, h: 23 }, sources: ['places/tang-e-tikab/NOTES.md#north-west-half-and-promenade'], budget: { tris: 60000 },
};
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit(), Y = (x, z) => northG(x, z) + WAY_UP;
  s.of(5).col = [1.12, 1.04, 0.93]; for (const P of [LONGWAY, ...WAYS, APRON_N]) drape(s, P, Y, 4, 0.35); s.color('#e4dcc9'); for (const P of LINKS) drape(s, P, (x, z) => northG(x, z) + TURF_UP + 0.04, 3, 0.2);
  s.color('#e2c69c'); drape(s, YARD, (x, z) => northG(x, z) + 0.04, 3, 0.2);
  // the track: a strip with ragged edges, its two wheel lines a little paler
  { const L = lengthOf(TRACK), n = Math.round(L / 1.3), F = [-1.25, -0.62, -0.3, 0.3, 0.62, 1.25]; let A = null; for (let i = 0; i <= n; i++) { const q = along(TRACK, L * i / n), w = q[2] / 2, R = F.map((f) => { const e = f * w * (1 + 0.16 * Math.sin(i * 0.83 + f * 2) + 0.12 * Math.sin(i * 2.1 - f)), x = q[0] - q[4] * e, z = q[1] + q[3] * e; return [x, northG(x, z) + (Math.abs(f) > 1 ? -0.06 : Math.abs(f) > 0.5 ? 0.035 : 0.05), z]; }); if (A) for (let j = 0; j < 5; j++) { const u = [A[j], R[j], R[j + 1], A[j + 1]]; s.color(j % 2 ? '#ecd0aa' : j === 2 ? '#e6c8a0' : '#e8c9a2'); s.tri(u[0], u[1], u[2], [0, 1, 0], ...u.slice(0, 3).map((p) => [p[0], p[2]])); s.tri(u[0], u[2], u[3], [0, 1, 0], ...[u[0], u[2], u[3]].map((p) => [p[0], p[2]])); } A = R; } }
  for (const P of LAWNS) kerb(k, closed(P), northG, { plain: true, h: 0.15, w: 0.14, step: 1.6 });
  const m = s.mesh(stone(ctx), 'north-ways'); m.castShadow = false; g.add(m, k.mesh(plain(ctx), 'north-edging')); return g;
}
