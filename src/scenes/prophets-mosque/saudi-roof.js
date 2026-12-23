// The roofs of the two Saudi enlargements (air01, air04, p2-aer05): a pale paved prayer deck, open over the two courts;
// on it the 27 sliding domes, each a shallow cream dome on a square 18 m box with a row of small arches; a parapet round
// the first enlargement and round each court, and its ribbed side strips.
import { Group, InstancedMesh, Mesh, Object3D, Shape, Path } from 'three';
import { K, tag } from './surface.js';
import { at, box, extrude, lathe, panel, merge, finial } from './kit.js';
import { SAUDI } from './plan.js';
import { DOMES, COURTS, FIRST, ESCALATORS, escRect } from './plan-halls.js';

export const meta = {
  id: 'prophets-mosque/saudi-roof', name: { fa: 'بام سعودی و گنبدهای لغزان', en: 'The Saudi roof and its sliding domes' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 417, d: 243, h: 5.6 }, sources: ['places/prophets-mosque/NOTES.md#halls'], budget: { tris: 60000 },
};
export const SDECK = 12.75;

function dome() {
  const R = 7.35, G = [box(18.4, 0.3, 18.4, 0, 3.1, 0, K.CREAM)];
  for (let s = 0; s < 4; s++) { const L = []; L.push(box(18, 3, 0.2, 0, 1.5, 9.1, K.CREAM), box(18.7, 0.16, 0.2, 0, 2.4, 9.25, K.CREAM), box(18.5, 0.5, 0.14, 0, 0.25, 9.24, K.SAUDI)); for (let i = 0; i < 9; i++) L.push(at(panel(1.0, 0.75, 0.05, K.SHADE, 0, 5), -7.2 + i * 1.8, 0.8, 9.18)); for (const g of L) G.push(at(g, 0, 0, 0, s * Math.PI / 2)); }
  G.push(at(lathe([[R + 0.35, 0], [R + 0.35, 0.25], ...Array.from({ length: 9 }, (_, i) => { const t = i / 8 * Math.PI / 2; return [R * Math.cos(t), 0.25 + 3.1 * Math.sin(t)]; })], 40, K.WHITE), 0, 3.1, 0), at(finial(1.1), 0, 6.4, 0));
  return merge(G);
}
// from afar: the box with one dark strip a side, and the dome
function domeFar() { const R = 7.35, G = [box(18.2, 3.2, 18.2, 0, 1.6, 0, K.CREAM), box(18.7, 0.3, 18.7, 0, 3.1, 0, K.CREAM), box(16, 0.7, 18.3, 0, 1.35, 0, K.SHADE), box(18.3, 0.7, 16, 0, 1.35, 0, K.SHADE)]; G.push(lathe([[R + 0.35, 3.1], [R + 0.35, 3.35], ...Array.from({ length: 5 }, (_, i) => { const t = i / 4 * Math.PI / 2; return [R * Math.cos(t), 3.35 + 3.1 * Math.sin(t)]; })], 20, K.WHITE)); return merge(G); }
export function saudiRoof(mat) {
  const g = new Group(), o = new Object3D(), sh = new Shape(SAUDI.map(([x, z]) => ({ x, y: -z }))), G = [];
  for (const [x0, x1, z0, z1] of COURTS) sh.holes.push(new Path([[x0, -z0], [x1, -z0], [x1, -z1], [x0, -z1]].map(([x, y]) => ({ x, y }))));
  for (const [x, z] of DOMES) sh.holes.push(new Path([[x - 8.9, -z - 8.9], [x + 8.9, -z - 8.9], [x + 8.9, -z + 8.9], [x - 8.9, -z + 8.9]].map(([a, b]) => ({ x: a, y: b }))));
  for (const e of ESCALATORS) { const [a, b, c, d] = escRect(e, 0, 0.1, 22); sh.holes.push(new Path([[a, -c], [b, -c], [b, -d], [a, -d]].map(([x, y]) => ({ x, y })))); }   // over the moving stairs
  const d = extrude(sh, 0.45, K.ROOF); d.rotateX(-Math.PI / 2); d.translate(0, SDECK - 0.45, 0);
  const deck = new Mesh(d, mat); g.add(deck);
  const wall = (ax, az, bx, bz, h, t = 0.5, y = SDECK) => G.push(box(Math.abs(bx - ax) + t, h, Math.abs(bz - az) + t, (ax + bx) / 2, y + h / 2, (az + bz) / 2, K.CREAM), box(Math.abs(bx - ax) + t + 0.24, 0.16, Math.abs(bz - az) + t + 0.24, (ax + bx) / 2, y + h, (az + bz) / 2, K.CREAM));
  wall(FIRST.x0, -73, FIRST.x0, FIRST.z1, 1.7); wall(FIRST.x1, -73, FIRST.x1, FIRST.z1, 1.7); wall(FIRST.x0, FIRST.z1, FIRST.x1, FIRST.z1, 1.7);
  for (const [x0, x1, z0, z1] of COURTS) { if (z0 < -80) wall(x0, z0, x1, z0, 0.9); wall(x0, z1, x1, z1, 0.9); wall(x0, z0, x0, z1, 0.9); wall(x1, z0, x1, z1, 0.9); }
  for (const [a, b] of [[-57, -44], [46.4, 59.4]]) for (let z = -78; z > -210; z -= 3) G.push(box(b - a, 0.5, 0.9, (a + b) / 2, SDECK + 0.25, z, K.ROOF));
  // the lit stairheads and plant rooms at the first enlargement's north end (air04)
  for (const [x, z, w, dd, h] of [[-40, -199, 14, 8, 3.4], [49, -199, 14, 8, 3.4], [4.2, -205, 20, 11, 2.6]]) G.push(box(w, h, dd, x, SDECK + h / 2, z, K.CREAM), box(w + 0.4, 0.2, dd + 0.4, x, SDECK + h, z, K.CREAM));
  g.add(new Mesh(merge(G), mat));
  const im = new InstancedMesh(dome(), mat, DOMES.length), lo = new InstancedMesh(domeFar(), mat, DOMES.length); DOMES.forEach(([x, z], i) => { o.position.set(x, SDECK, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); lo.setMatrixAt(i, o.matrix); }); g.add(im);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData.deck = deck; g.userData.domes = im; lo.userData.noCollide = true; g.userData.far = lo; return g;
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, saudiRoof(U.mat)); }
