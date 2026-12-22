// Rock pigeons of the shrine, from the shared bird library: along the eaves and round the dome, a few on the paving.
import { Group } from 'three';
import { makeBirds } from '../../lib/birds.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/pigeons', name: { fa: 'کبوترها', en: 'Pigeons' },
  kind: 'animal', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 60, d: 60, h: 40 }, sources: ['src/lib/birds/README.md'], budget: { tris: 30000 },
};
export function build(ctx) {
  const c = { species: 'rockPigeon', still: ctx.STILL }, sky = { center: [4, 30, 6], r: 20, y: [24, 36] }, y = 12.14;
  const sets = [makeBirds({ ...c, seed: 61, mode: 'flock', count: 22, circle: true, area: sky }), makeBirds({ ...c, seed: 62, mode: 'perch', count: 26, perches: [{ a: [-12, y, 13.0], b: [12, y, 13.0] }, { a: [-24, 12.35, -7.75], b: [-15, 12.35, -7.75] }], sky }), makeBirds({ ...c, seed: 63, mode: 'ground', count: 10, area: { x: [3, 10], z: [22, 30] }, sky })];
  const G = new Group(); G.name = meta.id; for (const s of sets) G.add(s.group);
  G.userData.update = (t, dt, cam) => { for (const s of sets) s.update(t, dt, cam); }; G.userData.applyColors = (col, n) => { for (const s of sets) s.applyColors(col, n); }; return G;
}
