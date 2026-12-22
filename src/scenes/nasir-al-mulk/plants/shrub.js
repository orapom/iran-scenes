// The clipped round shrubs in tall pots by the pool (r17, r27; an evergreen with small glossy leaves, the species not identified):
// a dense, slightly egg-shaped head on a short stem, about 1.3 m with its pot. Leaf cards (./foliage.js) round a dark core.
import { Group, Mesh, LatheGeometry, SphereGeometry, CylinderGeometry, Vector2, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glassPatch, lightUniforms } from '../light.js';
import { shell, material } from './foliage.js';

export const meta = {
  id: 'nasir-al-mulk/shrub', name: { fa: 'درختچهٔ گرد گلدانی', en: 'Clipped round potted shrub' }, kind: 'plant', place: 'nasir-al-mulk', made: 'code',
  size: { w: 0.75, d: 0.75, h: 1.35 }, sources: ['SOURCES.md r17 r27 r36', 'NOTES.md#planting'], budget: { tris: 1100 },
};
export function build(ctx = {}, spots = [[0, 0, 0, 1]]) {
  const U = ctx.U || lightUniforms(), g = new Group(); g.name = 'shrubs'; const pots = [], leaves = [], cores = [];
  const clean = (x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; };
  spots.forEach(([x, y, z, s = 1], i) => {
    pots.push(clean(new LatheGeometry([[0, 0], [0.17, 0], [0.18, 0.03], [0.225, 0.4], [0.25, 0.41], [0.255, 0.47], [0.22, 0.47], [0.21, 0.43], [0, 0.42]].map(([r, h]) => new Vector2(r * s, h * s)), 20).translate(x, y, z)));
    const r = 0.33 + (i % 3) * 0.025, h = 0.38 + (i * 5 % 4) * 0.025, yc = 0.55 + h * 0.85;
    leaves.push(shell(420, [r, h, r * 0.96], yc, 0.15, { seed: i + 3, lo: -0.95, inner: 0.82, tilt: 0.45, color: (R, k) => { const b = 0.7 + R() * 0.6 + k * 0.15; return [0.085 * b, 0.17 * b, 0.045 * b]; } }).scale(s, s, s).translate(x, y, z));
    cores.push(clean(new SphereGeometry(1, 14, 10).scale(r * 0.8 * s, h * 0.8 * s, r * 0.8 * s).translate(x, y + yc * s, z)), clean(new CylinderGeometry(0.02 * s, 0.03 * s, 0.35 * s, 6).translate(x, y + 0.55 * s, z)));
  });
  const pot = new Mesh(mergeGeometries(pots), glassPatch(new MeshStandardMaterial({ color: 0x7c5138, roughness: 0.92 }), U, { key: 'spot', out: true })), core = new Mesh(mergeGeometries(cores), glassPatch(new MeshStandardMaterial({ color: 0x141e0c, roughness: 1 }), U, { key: 'score', out: true })), leaf = new Mesh(mergeGeometries(leaves), material('shrub'));
  pot.name = 'shrub-pots'; core.name = 'shrub-cores'; leaf.name = 'shrub-leaves'; for (const m of [pot, core, leaf]) { m.castShadow = m.receiveShadow = true; m.userData.noCollide = m !== pot; g.add(m); }
  return g;
}
