// The furnishings of the Nasir al-Mulk Mosque's small rooms (the upper rooms, the north-east room): floor cushions along a wall, a folding
// wooden stand with a closed book, a studded chest, folded prayer rugs, a copper ewer on its tray, a hanging glass lamp. No photo
// of these rooms was found: the usual plain things of such rooms, assumed. Each `kind` can be built alone.
import { Group, Mesh, MeshStandardMaterial, LatheGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box } from './arch.js';
import { glassPatch, lightUniforms } from './light.js';
import { woodDoorMat } from './door.js';
import { triMat } from './mat/tri.js';
import { runnerTexture } from './tex.js';

export const meta = {
  id: 'nasir-al-mulk/room-things', name: { fa: 'اثاث اتاق‌ها', en: 'Things in the small rooms' }, kind: 'prop', place: 'nasir-al-mulk', made: 'code',
  size: { w: 2.4, d: 0.8, h: 0.6 }, sources: ['NOTES.md#stairs'], budget: { tris: 9000 },
};
let M = null;
const mats = () => (M ||= (() => { const f = (color, roughness, metalness = 0) => glassPatch(new MeshStandardMaterial({ color, roughness, metalness }), lightUniforms(), { key: 'thing', out: true, sky: 0.7 });
  return { wood: woodDoorMat(), rug: triMat(runnerTexture(), 0.7, { key: 'thingrug', roughness: 0.95, sky: 0.75 }), red: f(0x7d2028, 0.95), blue: f(0x2c3d63, 0.95), cream: f(0xd8cbb0, 0.95), copper: f(0xa9663a, 0.4, 0.4), green: f(0x24463a, 0.7), glass: f(0xbfd6d2, 0.15) }; })());
const pad = (w, h, d, x, y, z) => new RoundedBoxGeometry(w, h, d, 3, Math.min(h, d) * 0.42).translate(x, y + h / 2, z);
const turned = (pts, x = 0, z = 0) => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), 20).translate(x, 0, z);
// every kind stands at the origin with its back to -z
export const KINDS = {
  cushions: () => ({ red: [0, 1, 2].map((i) => pad(0.78, 0.13, 0.7, (i - 1) * 0.84, 0, 0.36)), rug: [0, 1, 2].map((i) => pad(0.72, 0.36, 0.2, (i - 1) * 0.84, 0.12, 0.09)), cream: [-0.42, 0.42].map((x) => pad(0.08, 0.3, 0.16, x, 0.12, 0.1)) }),
  stand: () => ({ wood: [-1, 1].map((s) => box(0.02, 0.5, 0.26, 0, -0.25, 0).rotateZ(s * 0.72).translate(0, 0.19, 0)), green: [box(0.24, 0.045, 0.32, 0, 0, 0).rotateX(0.0).translate(0, 0.27, 0)], cream: [box(0.225, 0.03, 0.31, 0.012, 0, 0).translate(0, 0.277, 0.004)] }),
  chest: () => ({ wood: [box(1.1, 0.42, 0.5, 0, 0.06, 0.27), box(1.16, 0.07, 0.56, 0, 0.48, 0.27), ...[-1, 1].flatMap((s) => [0.06, 0.48].map((z) => box(0.08, 0.06, 0.08, s * 0.48, 0, z)))], copper: [box(0.12, 0.16, 0.02, 0, 0.36, 0.53), ...[-0.42, -0.21, 0.21, 0.42].map((x) => box(0.035, 0.5, 0.01, x, 0.05, 0.525))] }),
  rugs: () => ({ rug: [0, 1, 2, 3].map((i) => pad(0.8 - i * 0.03, 0.075, 0.52, (i % 2) * 0.03, i * 0.072, 0.3)), blue: [pad(0.74, 0.07, 0.5, 0.01, 0.288, 0.3)], red: [new CylinderGeometry(0.1, 0.1, 0.95, 16).rotateZ(Math.PI / 2).translate(0.95, 0.1, 0.18), new CylinderGeometry(0.09, 0.09, 0.95, 16).rotateZ(Math.PI / 2).translate(0.95, 0.09, 0.38)] }),
  ewer: () => ({ copper: [turned([[0, 0.02], [0.24, 0.02], [0.27, 0.05], [0.28, 0.05], [0.25, 0.0], [0, 0]]), turned([[0, 0.03], [0.07, 0.03], [0.05, 0.06], [0.1, 0.13], [0.105, 0.19], [0.05, 0.27], [0.035, 0.36], [0.05, 0.39], [0, 0.42]], 0.02), new TorusGeometry(0.075, 0.009, 6, 14, Math.PI).rotateZ(-Math.PI / 2).translate(0.07, 0.27, 0), new CylinderGeometry(0.008, 0.016, 0.22, 8).rotateZ(0.6).translate(-0.13, 0.27, 0), turned([[0, 0.03], [0.035, 0.03], [0.045, 0.09], [0.04, 0.09], [0.03, 0.04]], 0.0, 0.16)] }),
  lamp: () => ({ copper: [new CylinderGeometry(0.004, 0.004, 0.5, 5).translate(0, -0.25, 0), turned([[0.1, -0.54], [0.11, -0.52], [0.115, -0.5], [0.1, -0.5]]), new SphereGeometry(0.03, 10, 8).translate(0, -0.8, 0)], glass: [turned([[0.02, -0.78], [0.085, -0.72], [0.1, -0.62], [0.06, -0.54], [0.09, -0.44]])] }),
};
// at: [[kind, x, y, z, turn], ...]
export function build(ctx = {}, { at = Object.keys(KINDS).map((k, i) => [k, i * 1.9, k === 'lamp' ? 1.6 : 0, 0, 0]) } = {}) {
  const by = {}, m = mats(), g = new Group(); g.name = 'room-things';
  for (const [kind, x, y, z, turn = 0] of at) for (const [k, l] of Object.entries(KINDS[kind]())) for (const q of l) { const a = q.index ? q.toNonIndexed() : q; a.deleteAttribute('uv'); (by[k] ||= []).push(a.rotateY(turn).translate(x, y, z)); }
  for (const [k, l] of Object.entries(by)) { const o = new Mesh(mergeGeometries(l), m[k]); o.castShadow = o.receiveShadow = true; g.add(o); }
  return g;
}
