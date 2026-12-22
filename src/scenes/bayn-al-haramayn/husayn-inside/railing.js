// The low railing before the tarma (ho01, ho15, ho101): panels of turned silver balls in pale frames on a plinth of dark red marble, between turned
// posts with a bud on top. Open before the gold iwan and at both ends.
import { BoxGeometry, Group, InstancedMesh, Mesh, Object3D } from 'three';
import { box } from '../front-geo.js';
import { turned } from './column.js';
import { join, plate, rectP } from './geo.js';
import { make } from './mats.js';
import { BLK, UC } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-railing', name: { fa: 'نردهٔ طارمه', en: 'Railing of the tarma' }, kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 31, d: 0.4, h: 1.65 }, sources: ['refs ho01, ho15, ho101'], budget: { tris: 16000, textures: 1 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), P = 2.3, n = 5, x0 = 3.6; g.name = 'inside-railing'; g.position.set(UC, 0, BLK.v1 + 0.75);
  const at = [-1, 1].flatMap((s) => Array.from({ length: n }, (_, i) => s * (x0 + (i + 0.5) * P))), posts = [-1, 1].flatMap((s) => Array.from({ length: n + 1 }, (_, i) => s * (x0 + i * P)));
  const put = (geo, mat, list) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach((x, i) => { o.position.set(x, 0, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.userData.noCollide = true; g.add(m); };
  put(plate(rectP(0, 2.2, 0, 0.95)).translate(-1.1, 0.42, 0), M.rail, at); put(join([box(P, 0.36, 0.3, 0, 0.18, 0), box(P, 0.05, 0.36, 0, 0.38, 0)]), M.red, at); put(join([box(2.1, 0.05, 0.07, 0, 1.38, 0), box(2.1, 0.05, 0.07, 0, 0.44, 0)]), M.steel, at);
  put(turned([[0.4, 0.13, 0, 1], [0.6, 0.13, 0, 1], [0.62, 0.08, 0], [0.7, 0.1, 0], [0.78, 0.08, 0], [0.95, 0.105, 0.1], [1.12, 0.08, 0], [1.2, 0.11, 0], [1.3, 0.11, 0], [1.34, 0.06, 0], [1.4, 0.12, 0.1], [1.5, 0.115, 0.1], [1.6, 0.05, 0], [1.66, 0.005, 0]], 16), M.red, posts);
  const s = new Mesh(join([-1, 1].map((k) => new BoxGeometry(n * P + 0.3, 1.6, 0.35).translate(k * (x0 + n * P / 2), 0.8, 0))), M.red); s.position.copy(g.position); g.userData.solids = [s]; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
