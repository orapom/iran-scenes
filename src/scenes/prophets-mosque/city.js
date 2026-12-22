// What stands round the precinct: the hotels and offices of central Medina (OSM footprints within 500 m, their heights
// from the tagged levels, or ~45 m for an untagged hotel as the photos show them: 12-16 storeys of pale stone with
// rows of windows), a ring of further blocks out to ~900 m for the skyline, and on the courtyards the small white
// entrance pavilions of the underground washrooms and escalators (OSM; air01-air04).
import { BoxGeometry, InstancedMesh, Matrix4, Object3D, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';
import { box } from './kit.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'prophets-mosque/city', name: { fa: 'شهر پیرامون و ورودی‌های زیرزمینی', en: 'The city round it and the courtyard pavilions' },
  kind: 'building', place: 'prophets-mosque', made: 'code', size: { w: 1800, d: 1800, h: 70 },
  sources: ['places/prophets-mosque/SOURCES.md#other-sources'], budget: { tris: 20000 },
};

// [x, z, width, depth, height, kind] from OSM (x east, z south, metres from the pin)
export const OSM = [[175.3, -481.6, 23.4, 41.9, 45, "city"], [-158.9, -458.4, 48.7, 58.0, 45, "city"], [-72.4, -462.9, 93.6, 69.6, 18, "city"], [148.5, -471.7, 27.2, 19.7, 45, "city"], [283.7, 133.1, 69.2, 61.0, 18, "city"], [312.5, 225.4, 58.5, 30.4, 23.8, "city"], [-100.0, 367.6, 53.9, 44.5, 18, "city"], [231.2, -470.5, 42.6, 78.3, 45, "city"], [-419.9, 153.9, 34.8, 26.8, 18, "city"], [-443.0, 221.2, 50.8, 54.7, 45, "city"], [-305.1, 327.7, 48.7, 51.9, 45, "city"], [-161.8, 398.9, 26.9, 16.5, 18, "city"], [-177.1, 364.2, 51.1, 33.7, 45, "city"], [-281.5, 226.0, 23.5, 34.8, 45, "city"], [-231.5, 222.8, 50.3, 27.5, 45, "city"], [-172.3, 222.7, 51.6, 26.6, 45, "city"], [-105.2, 223.5, 72.4, 25.5, 45, "city"], [-479.8, 113.2, 24.2, 18.0, 18, "city"], [-488.5, -64.7, 51.8, 31.9, 18, "city"], [-357.5, 37.1, 33.2, 61.0, 10.2, "city"], [-355.8, -77.9, 34.7, 59.5, 18, "city"], [21.6, 233.6, 107.1, 50.9, 18, "city"], [209.6, 407.7, 45.2, 38.9, 45, "city"], [249.9, 404.7, 20.7, 32.0, 45, "city"], [315.5, 356.6, 29.9, 41.0, 45, "city"], [312.6, 402.0, 25.2, 25.0, 40.8, "city"], [-169.9, 298.8, 50.3, 19.4, 18, "city"], [-173.7, 255.8, 49.5, 26.4, 45, "city"], [13.0, -29.5, 9.8, 9.8, 6.8, "city"], [-480.0, 23.2, 31.1, 11.7, 18, "city"], [-247.1, -2.3, 14.6, 15.3, 4, "kiosk"], [-246.7, 38.6, 14.6, 15.3, 4, "kiosk"], [-147.6, 38.0, 14.6, 15.3, 4, "kiosk"], [-47.2, 38.1, 14.6, 15.3, 4, "kiosk"], [153.4, 39.5, 14.6, 15.3, 4, "kiosk"], [66.4, 386.2, 55.6, 55.2, 45, "city"], [50.0, 302.9, 173.2, 43.9, 45, "city"], [91.0, 371.6, 57.7, 43.3, 18, "city"], [35.1, -40.6, 22.2, 22.2, 18, "city"], [-245.9, -98.7, 13.2, 12.5, 4, "kiosk"], [-244.4, -203.6, 14.7, 12.5, 4, "kiosk"], [-247.1, -301.4, 14.1, 15.2, 4, "kiosk"], [-247.0, -400.6, 14.5, 14.3, 4, "kiosk"], [-141.1, -400.8, 14.1, 13.5, 4, "kiosk"], [-30.8, -347.8, 14.4, 15.6, 4, "kiosk"], [45.6, -348.2, 15.0, 14.7, 4, "kiosk"], [159.6, -348.4, 16.4, 14.4, 4, "kiosk"], [256.2, -348.0, 15.5, 15.3, 4, "kiosk"], [253.5, -225.7, 15.2, 13.6, 4, "kiosk"], [255.3, -149.2, 12.5, 11.0, 4, "kiosk"], [311.5, -347.7, 14.4, 14.3, 4, "kiosk"], [314.2, -226.9, 12.7, 12.3, 4, "kiosk"], [314.5, -148.8, 13.0, 13.2, 4, "kiosk"], [-54.1, 154.2, 490.1, 43.1, 18, "city"], [-358.3, 129.0, 23.9, 28.6, 18, "city"], [-362.7, 137.9, 13.5, 19.4, 18, "city"], [-364.6, 286.4, 26.4, 51.2, 45, "city"], [-231.6, 256.0, 49.2, 25.8, 45, "city"], [-233.0, 297.9, 51.8, 21.6, 45, "city"], [288.2, 281.7, 26.9, 47.2, 45, "city"], [323.3, 282.0, 27.7, 46.5, 45, "city"], [-116.5, 255.3, 47.1, 26.3, 45, "city"], [-80.2, 255.0, 20.2, 26.0, 45, "city"], [-222.4, 322.7, 26.6, 21.3, 45, "city"], [-169.6, 322.9, 49.0, 18.2, 45, "city"], [-418.8, 296.7, 29.6, 59.1, 45, "city"], [367.4, 223.0, 31.0, 28.4, 18, "city"], [417.6, 223.4, 56.9, 30.5, 45, "city"], [472.1, 226.5, 43.5, 38.2, 45, "city"], [360.1, 270.5, 22.0, 23.1, 45, "city"], [404.5, 285.6, 22.3, 21.1, 45, "city"], [429.8, 271.8, 16.5, 25.8, 45, "city"], [-170.4, -77.8, 21.9, 8.1, 4, "kiosk"], [76.4, -442.1, 82.1, 22.2, 45, "city"], [282.0, 146.7, 93.0, 60.0, 18, "city"], [485.6, 222.3, 254.7, 103.5, 18, "city"], [104.0, -484.0, 26.4, 31.3, 18, "city"], [178.0, -75.6, 22.0, 7.8, 4, "kiosk"], [29.8, -406.4, 5.5, 24.8, 4, "kiosk"], [-47.7, 107.3, 15.0, 13.5, 4, "kiosk"], [-312.6, -347.2, 16.3, 13.1, 4, "kiosk"], [-145.5, 108.0, 15.9, 14.2, 4, "kiosk"], [-246.4, 107.7, 14.8, 15.1, 4, "kiosk"], [-315.9, -0.8, 15.1, 13.5, 4, "kiosk"], [-313.7, -100.3, 16.1, 14.4, 4, "kiosk"], [-312.1, -200.8, 17.8, 16.5, 4, "kiosk"], [-312.4, -300.2, 15.2, 14.1, 4, "kiosk"], [54.4, 40.3, 13.5, 14.6, 18, "city"], [54.9, 108.1, 15.2, 13.3, 4, "kiosk"], [154.9, 108.9, 14.3, 12.5, 4, "kiosk"], [-140.0, -346.3, 14.5, 13.7, 4, "kiosk"], [-247.7, -346.4, 14.2, 14.5, 4, "kiosk"], [-31.0, -399.7, 15.6, 15.6, 4, "kiosk"], [47.3, -399.5, 16.0, 15.1, 4, "kiosk"], [160.7, -397.9, 17.2, 16.8, 4, "kiosk"], [-189.5, -180.0, 15.0, 9.8, 4, "kiosk"], [201.3, -177.7, 14.2, 9.1, 4, "kiosk"], [-475.6, 174.7, 44.7, 45.9, 18, "city"], [-434.3, -192.5, 7.8, 17.8, 18, "city"], [262.3, 82.0, 22.5, 16.0, 18, "city"], [296.7, 106.3, 38.2, 49.7, 18, "city"], [287.5, 403.9, 23.5, 30.2, 40.8, "city"], [-364.2, 364.4, 23.3, 25.8, 45, "city"], [-364.5, 324.9, 26.2, 26.0, 45, "city"], [209.6, 338.3, 99.3, 60.7, 45, "city"], [288.4, 356.6, 24.3, 41.0, 45, "city"], [220.6, 269.7, 81.2, 27.7, 45, "city"], [-11.3, 379.9, 65.3, 74.0, 18, "city"], [153.9, 399.2, 47.1, 23.2, 45, "city"], [-313.2, -401.3, 14.3, 15.5, 4, "kiosk"], [-235.8, -459.1, 70.3, 49.2, 45, "city"], [-72.4, -462.9, 93.6, 69.6, 18, "city"], [46.9, -476.8, 25.6, 45.3, 45, "city"], [128.2, 232.7, 65.2, 51.1, 45, "city"]];

export function city(mat) {
  const out = [], o = new Object3D(), r = rng(431);
  // (OSM also tags the domes and the pulpit as buildings: nothing inside the mosque's own outline is a city block)
  const blocks = OSM.filter((b) => b[5] === 'city' && !(b[0] > -205 && b[0] < 220 && b[1] > -310 && b[1] < -10));
  // a ring of blocks beyond 480 m (none nearer than the OSM ones), in streets about 60 m apart
  for (let i = 0; i < 260; i++) {
    const a = r() * Math.PI * 2, d = 520 + r() * 420, x = Math.sin(a) * d, z = -Math.cos(a) * d;
    blocks.push([x, z, 30 + r() * 40, 25 + r() * 35, 20 + r() * 40 * (d < 700 ? 1.2 : 0.8), 'city']);
  }
  const unit = tag(new BoxGeometry(1, 1, 1), K.HOTEL);
  const im = new InstancedMesh(unit, mat, blocks.length);
  blocks.forEach((b, i) => { o.position.set(b[0], b[4] / 2, b[1]); o.scale.set(b[2], b[4], b[3]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.receiveShadow = true; im.userData.noReflect = true; out.push(im);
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
