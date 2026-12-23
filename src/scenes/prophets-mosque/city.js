// What stands round the precinct: the hotels and offices of central Medina (OSM footprints within 500 m, their heights
// from the tagged levels, or ~45 m for an untagged hotel as the photos show them: 12-16 storeys of pale stone with
// rows of windows), a ring of further blocks out to ~900 m for the skyline, the shop at the north court's edge and the city's ground.
import { BoxGeometry, InstancedMesh, Object3D, Mesh, Shape, Path, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';
import { box } from './kit.js';
import { COURT_HOUSES } from './osm.js';
import { wells } from './stair-pavilion.js';
import { RING } from '../medina/city-plan.js';
import { hotels } from '../medina/hotels.js';

export const meta = {
  id: 'prophets-mosque/city', name: { fa: 'شهر پیرامون', en: 'The city round it' },
  kind: 'building', place: 'prophets-mosque', made: 'code', size: { w: 1800, d: 1800, h: 70 },
  sources: ['places/prophets-mosque/SOURCES.md#other-sources'], budget: { tris: 20000 },
};

export function city(mat) {
  const out = [], o = new Object3D(), blocks = RING;
  const unit = tag(new BoxGeometry(1, 1, 1), K.HOTEL);
  const im = new InstancedMesh(unit, mat, blocks.length);
  blocks.forEach((b, i) => { o.position.set(b[0], b[4] / 2, b[1]); o.scale.set(b[2], b[4], b[3]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.receiveShadow = true; im.userData.noReflect = true; out.push(im, hotels(mat));
  // the shop at the north court's edge: a plain marble house, its glass front to the west (seen only from above)
  const G = [];
  for (const { x, z, w, d } of COURT_HOUSES.filter((q) => q.use === 'shop')) {
    const h = 4.2;
    G.push(box(w, h, d, x, h / 2, z, K.MARBLE));
    G.push(box(w + 0.5, 0.35, d + 0.5, x, h + 0.1, z, K.PANEL));
    for (let i = 0; i < 6; i++) G.push(box(0.08, 2.7, 3.2, x - w / 2 - 0.02, 1.6, z - d / 2 + 2.2 + i * 4.1, K.GLASS));
  }
  // the city's ground, below the courts' paving, open where the stairs go down
  const land = new Shape([[-1600, -1600], [1600, -1600], [1600, 1600], [-1600, 1600]].map(([x, y]) => ({ x, y }))); for (const [a, b, c, d] of wells) land.holes.push(new Path([[a, -c], [b, -c], [b, -d], [a, -d]].map(([x, y]) => ({ x, y }))));
  G.push(tag(new ShapeGeometry(land).rotateX(-Math.PI / 2).translate(0, -0.65, 0), K.CITY));
  const pav = new Mesh(mergeGeometries(G), mat); pav.castShadow = true; pav.receiveShadow = true; out.push(pav);
  return out;
}

// alone: the hotels
import { Group } from 'three';
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(), g = new Group(); g.add(...city(U.mat)); return partRoot(U, g); }
