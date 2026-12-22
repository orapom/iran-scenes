// What stands round the precinct: the hotels and offices of central Medina (OSM footprints within 500 m, their heights
// from the tagged levels, or ~45 m for an untagged hotel as the photos show them: 12-16 storeys of pale stone with
// rows of windows), a ring of further blocks out to ~900 m for the skyline, and on the courtyards the small white
// entrance pavilions of the underground washrooms and escalators (OSM; air01-air04).
import { BoxGeometry, InstancedMesh, Matrix4, Object3D, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';
import { box } from './kit.js';
import { OSM } from './osm.js';
import { RING } from '../medina/city-plan.js';
import { hotels } from '../medina/hotels.js';

export const meta = {
  id: 'prophets-mosque/city', name: { fa: 'شهر پیرامون و ورودی‌های زیرزمینی', en: 'The city round it and the courtyard pavilions' },
  kind: 'building', place: 'prophets-mosque', made: 'code', size: { w: 1800, d: 1800, h: 70 },
  sources: ['places/prophets-mosque/SOURCES.md#other-sources'], budget: { tris: 20000 },
};

export function city(mat) {
  const out = [], o = new Object3D(), blocks = RING;
  const unit = tag(new BoxGeometry(1, 1, 1), K.HOTEL);
  const im = new InstancedMesh(unit, mat, blocks.length);
  blocks.forEach((b, i) => { o.position.set(b[0], b[4] / 2, b[1]); o.scale.set(b[2], b[4], b[3]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.receiveShadow = true; im.userData.noReflect = true; out.push(im, hotels(mat));
  // the white pavilions: a marble box with a cornice and a dark doorway on each long side
  const G = [];
  for (const b of OSM.filter((q) => q[5] === 'kiosk')) {
    const [x, z, w, d] = b, h = 4.2;
    const g1 = new BoxGeometry(w, h, d); g1.translate(x, h / 2, z); G.push(tag(g1, K.WHITE));
    const g2 = new BoxGeometry(w + 0.5, 0.35, d + 0.5); g2.translate(x, h + 0.1, z); G.push(tag(g2, K.PANEL));
    const g3 = new BoxGeometry(Math.min(3, w * 0.4), 2.6, d + 0.06); g3.translate(x, 1.3, z); G.push(tag(g3, K.GLASS));
  }
  G.push(box(3200, 0.2, 3200, 0, -0.75, 0, K.CITY));   // the city's ground, below the courts' paving
  const pav = new Mesh(mergeGeometries(G), mat); pav.castShadow = true; pav.receiveShadow = true; out.push(pav);
  return out;
}

// alone: the hotels and pavilions
import { Group } from 'three';
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(), g = new Group(); g.add(...city(U.mat)); return partRoot(U, g); }
