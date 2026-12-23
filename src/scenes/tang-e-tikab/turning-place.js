// The turning place at the boulevard's north-west end: old asphalt about 40 m wide, a planted round in it and the long narrow island that leads up to it,
// clipped hedges along its edge and by the way in the north; on the town's side of the promenade the lane and the small white building.
import { Group } from 'three';
import { Kit, plain, offset } from './kit.js';
import { stone } from './stone-material.js';
import { asphalt } from './asphalt-material.js';
import { drape, kerb, closed } from './drape.js';
import { turf } from './car-park.js';
import { TURNING, TURN_ROUND, TURN_STRIP, LANE, LANE_EARTH, LANE_W, HUT } from './north-plan.js';
import { northG } from './north-field.js';
export const meta = {
  id: 'tang-e-tikab/turning-place', name: { fa: 'دورگردان و کوچهٔ کنار پیاده‌راه', en: 'Turning place, and the lane beside the promenade' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 366, d: 464, h: 32 }, sources: ['places/tang-e-tikab/NOTES.md#north-west-half-and-promenade'], budget: { tris: 40000 },
};
export function build(ctx) {
  const g = new Group(), a = new Kit(), s = new Kit(), k = new Kit(), Y = (x, z) => northG(x, z) + 0.04, round = Array.from({ length: 20 }, (_, i) => [TURN_ROUND.x + Math.cos(i * 0.31416) * TURN_ROUND.r, TURN_ROUND.z + Math.sin(i * 0.31416) * TURN_ROUND.r]);
  const band = (L) => [...offset(L, LANE_W / 2), ...offset(L, -LANE_W / 2).reverse()], old = LANE.slice(0, LANE_EARTH), earth = LANE.slice(LANE_EARTH - 1);
  a.color('#000000'); drape(a, TURNING, Y, 3); drape(a, band(old), Y, 3); for (let i = 0; i < a.p.length; i += 3) a.c[i + 1] = 0.35 + 0.3 * Math.sin(a.p[i] * 0.2) * Math.sin(a.p[i + 2] * 0.17);
  const am = a.mesh(asphalt(ctx), 'turning-asphalt'); am.castShadow = false; g.add(am);
  s.of(5).color('#e2cba6'); drape(s, band(earth), Y, 3, 0.2);
  g.add(turf(ctx, [round, TURN_STRIP], (x, z) => northG(x, z) + 0.22)); kerb(k, closed(round), northG); kerb(k, closed(TURN_STRIP), northG); kerb(k, TURNING.slice(6, 20), northG, { plain: true });
  // the hut: plastered walls, flat roof with a low rim, a steel door and two windows towards the promenade; only its roof is seen from above
  { const { x, z, w, d, turn, h } = HUT, y = northG(x, z) - 0.1; s.at(x, y, z, turn).of(5).color('#fbf4e6').box(0, h / 2 - 0.3, 0, w, h + 0.6, d); s.color('#efe6d6').box(0, h + 0.06, 0, w + 0.24, 0.12, d + 0.24); for (const [bx, bz, bw, bd] of [[0, d / 2, w, 0.18], [0, -d / 2, w, 0.18], [w / 2, 0, 0.18, d], [-w / 2, 0, 0.18, d]]) s.box(bx, h + 0.27, bz, bw, 0.3, bd); s.m = null;
    k.at(x, y, z, turn).of(0); k.color('#5c6a6e').box(1.7, 1.12, -d / 2 - 0.02, 1.05, 2.15, 0.08); for (const e of [-2.2, -0.2]) { k.color('#e8e4da').box(e, 1.7, -d / 2 - 0.02, 1.3, 1.15, 0.07); k.color('#15191c').box(e, 1.7, -d / 2 - 0.05, 1.14, 1, 0.05); k.color('#7b8285'); for (let i = 0; i < 8; i++) k.box(e - 0.52 + i * 0.15, 1.7, -d / 2 - 0.09, 0.018, 1.02, 0.018); } k.m = null; }
  g.add(s.mesh(stone(ctx), 'lane'), k.mesh(plain(ctx), 'turning-kerbs')); return g;
}
