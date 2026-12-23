// The four small mosques west and south of the courts together, and the plaza of the western three: pale paving with the dark round walk about
// Ghamamah (the satellite picture of 26 Sept 2025).
import { Group, Mesh, RingGeometry, PlaneGeometry } from 'three';
import { K, tag } from '../../prophets-mosque/surface.js';
import { merge } from '../../prophets-mosque/kit.js';
import { ghamamah } from './ghamamah.js';
import { abuBakr } from './abu-bakr.js';
import { ali } from './ali.js';
import { dhuAlNurayn } from './dhu-al-nurayn.js';
export const meta = {
  id: 'medina/plaza', name: { fa: 'میدان مسجدهای کوچک', en: 'Plaza of the small mosques' }, kind: 'terrain', place: 'prophets-mosque', made: 'code', size: { w: 130, d: 115, h: 0 },
  sources: ['places/prophets-mosque/NOTES.md#small-mosques'], budget: { tris: 120 },
};
export function nearby(mat) {
  const f = (w, d, x, y, z, k) => { const g = new PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(x, y, z); return tag(g, k); }, r = new RingGeometry(39.4, 40.6, 72, 1, 0.1, 4.9); r.rotateX(-Math.PI / 2); r.translate(-418, -0.01, 155);
  const land = [f(120, 108, -437, -0.06, 148, K.ROOF), f(120, 104, -437, -0.05, 42, K.SETTS), f(42, 54, -473, -0.03, 60, K.CONCRETE), tag(r, K.SETTS)];
  const g = new Group(), ground = new Mesh(merge(land), mat), walls = new Mesh(merge([ghamamah(), abuBakr(), ali(), dhuAlNurayn()]), mat); walls.castShadow = true; g.add(ground, walls); for (const m of [ground, walls]) { m.receiveShadow = true; m.userData.noReflect = true; } g.userData = { ground, walls, noReflect: true }; return g;
}
import { partU, partRoot } from '../../prophets-mosque/surface.js';
export function build() { const U = partU(), m = nearby(U.mat); m.position.set(400, 0, -140); return partRoot(U, m); }
