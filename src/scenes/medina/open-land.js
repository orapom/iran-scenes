// What lies outside the courts' fence where nothing is built, read from the satellite picture of 26 Sept 2025 (ground: no lean; +/-2 m):
// the white western court of the third enlargement with its grey ways, the grey paving round the fence, the fenced site of the Saqifah garden,
// and the bare ground of the city's largest building site in the east and north-east. Also the test that keeps invented blocks off all of it.
import { Shape, ShapeGeometry, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from '../prophets-mosque/surface.js';
export const meta = {
  id: 'medina/open-land', name: { fa: 'زمین باز پیرامون صحن‌ها', en: 'The open ground round the courts' }, kind: 'terrain', place: 'prophets-mosque', made: 'code', size: { w: 1520, d: 1240, h: 0 },
  sources: ['places/prophets-mosque/NOTES.md#open-land'], budget: { tris: 120 },
};
const R = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
export const WEST_COURT = R(-545, -347, -398, -118), SAQIFAH = [[-476, -378], [-442, -377], [-399, -363], [-399, -314], [-460, -314], [-476, -319]];
// east of the courts and north of Al-Baqi, then round its east side
export const SITE = [[334, -432], [300, -436], [300, -640], [980, -640], [980, 560], [600, 560], [640, 285], [685, 218], [735, 156], [780, 78], [797, 33], [807, 0], [821, -60], [822, -132], [809, -154], [794, -158], [761, -157], [576, -144], [431, -133.5], [389, -122], [327, -101], [327, -119], [334, -122]];
const LAYERS = [
  [K.SETTS, -0.05, [R(-347, -328, -470, 205), R(-347, 334, -470, -416), R(-20, 36, -419, -391), R(-347, 241.6, 123, 205), R(-545, -347, -440, -398), R(-480, -347, -118, -96)]],
  [K.EARTH, -0.06, [SITE]], [K.ROOF, -0.04, [WEST_COURT]],
  [K.SETTS, -0.02, [R(-545, -347, -264.8, -250), R(-545, -347, -178.6, -164.6), R(-450, -440, -250, -118), R(-476, -467, -398, -264.8)]], [K.EARTH, 0, [SAQIFAH]],
];
const within = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if ((b > z) !== (f > z) && x < (e - a) * (z - b) / (f - b) + a) c = !c; } return c; };
// is the box [x, z, w, d] on ground the picture shows open?
export const open = ([x, z, w, d]) => [SITE, WEST_COURT].some((P) => [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, b]) => within(P, x + a * w / 2, z + b * d / 2)));
export function openLand(mat) {
  const m = new Mesh(mergeGeometries(LAYERS.flatMap(([k, y, L]) => L.map((P) => tag(new ShapeGeometry(new Shape(P.map(([x, z]) => ({ x, y: -z })))).rotateX(-Math.PI / 2).translate(0, y, 0), k)))), mat);
  m.receiveShadow = true; m.userData.noReflect = true; return m;
}
import { partU, partRoot } from '../prophets-mosque/surface.js';
export function build() { const U = partU(); return partRoot(U, openLand(U.mat)); }
