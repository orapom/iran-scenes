// The two tall columns of each talar front. North and south: smooth tapering shafts of pale stone (r0105, r0112).
// West: weathered wood carved with a rope of spiral flutes that turn upright over the lowest metre, above a band of
// upright leaves (r0339, r0212, r0395). Both carry a muqarnas capital and stand straight on the platform's edge.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { columnStone } from '../materials/column-stone.js';
import { columnWood } from '../materials/column-wood.js';
import { capitalGeometry } from './muqarnas-capital.js';
import { RANGES, basis } from './ranges.js';
import { WINGS, FLOOR, LINTEL } from '../wing-layout.js';

export const meta = {
  id: 'arg-karim-khan/talar-column', name: { fa: 'ستون تالار', en: 'Talar column' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code',
  size: { w: .84, d: .84, h: 6.83 },
  sources: ['inventory #33, #37', 'r0112: foot 0.66 m and head 0.50 m; Fig. 4: 4.7 m apart (N, S) and 5.6 m (W)',
    'r0105: capital about 1.1 m high, abacus 0.84 m', 'r0339, r0212, r0395: spiral wooden columns of the west talar'],
  budget: { tris: 60000 },
};
// The shafts' middle, back from the face line; their spacing is in wing-layout.js.
export const COLUMN_V = .43;
const HEIGHT = LINTEL - FLOOR, CAP = 1.12, SHAFT = HEIGHT - CAP, R0 = .33, R1 = .25, FLUTES = 16;

// radius of the shaft at height y and angle a
function radius(y, a, spiral) {
  const t = y / SHAFT, r = R0 + (R1 - R0) * Math.pow(t, .9);
  if (!spiral) return r;
  if (y < .34) return r + .012 * Math.abs(Math.sin(a * FLUTES / 2)) * Math.sin(Math.PI * Math.min(1, y / .3)) + .01;   // the band of leaves
  if (y < .4) return r + .018;                                                                                          // its ring
  return r - .032 + .042 * Math.pow(Math.abs(Math.sin(a * FLUTES / 2)), .7);
}
// The rope: upright to 1.05 m, then climbing at about 40 degrees, upright again just under the capital. The mesh itself
// is twisted by this angle, so every flute follows the grid.
const twist = (y) => Math.min(Math.max(0, y - 1.05), SHAFT - .55 - 1.05) / (Math.tan(.7) * .31);

export function shaftGeometry(spiral) {
  const seg = spiral ? FLUTES * 8 : 40, rows = [], pos = [], uv = [], idx = [];
  if (spiral) { for (const y of [0, .06, .15, .24, .32, .335, .35, .395, .41]) rows.push(y); for (let y = .5; y < SHAFT - .02; y += .09) rows.push(y); rows.push(SHAFT); }
  else for (let j = 0; j <= 14; j++) rows.push(SHAFT * j / 14);
  for (const y of rows) for (let i = 0; i <= seg; i++) {
    const a = i / seg * Math.PI * 2, r = radius(y, a, spiral), w = a - spiral * (spiral ? twist(y) : 0);
    pos.push(r * Math.cos(w), y, -r * Math.sin(w)); uv.push(w / (Math.PI * 2), y / 7);
  }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) {
    const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  // close the seam's normals
  const n = g.attributes.normal;
  for (let j = 0; j < rows.length; j++) { const a = j * (seg + 1), b = a + seg; const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z); for (const k of [a, b]) n.setXYZ(k, x / l, y / l, z / l); }
  return g.toNonIndexed();
}

export function columnGeometry(spiral) {
  return mergeGeometries([shaftGeometry(spiral), capitalGeometry({ r0: R1 + .012, h: CAP, dent: spiral ? .075 : .065 }).translate(0, SHAFT, 0)]);
}

// Where the columns stand, for the scene: [{ m: Matrix4, spiral }]. spiral is the hand of the twist: the two
// west columns mirror each other, rising to the right on the north one (r0339) and to the left on the south one (r0212)
export function talarColumns() {
  return ['west', 'north', 'south'].flatMap((k) => [-1, 1].map((s) => ({ m: basis(RANGES[k], s * WINGS[k].column, FLOOR, -COLUMN_V), spiral: k === 'west' ? -s : 0 })));
}

export function build(ctx, list) {
  const root = new Group(); root.name = 'Talar columns';
  if (!list) list = [-1, 1].map((s) => ({ m: basis({ o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] }, s * .8), spiral: s > 0 ? 1 : 0 }));
  const mats = [];
  for (const spiral of [false, true]) {
    const at = list.filter((c) => !!c.spiral === spiral); if (!at.length) continue;
    const mat = spiral ? columnWood() : columnStone(); mats.push(mat);
    const m = new Mesh(mergeGeometries(at.map((c) => columnGeometry(c.spiral).applyMatrix4(c.m))), mat);
    m.name = spiral ? 'spiral wooden columns' : 'stone columns'; m.castShadow = m.receiveShadow = true; root.add(m);
  }
  root.userData.applyColors = (col, night) => mats.forEach((m) => m.userData.setNight(night));
  return root;
}
