// The movable screens that part the men's and the women's side (hi02, hi11, hi16): steel posts with ball tops, a dark flower frame, a yellow-green lit panel with a
// lobed arch and two rosettes. About 2.2 m high. They stand elsewhere at every feast; here they leave gaps to walk through.
import { BoxGeometry, CylinderGeometry, Group, InstancedMesh, Mesh, Object3D, SphereGeometry } from 'three';
import { box } from '../front-geo.js';
import { fit, join, plate, rectP } from './geo.js';
import { SCREENS } from './rooms.js';
import { make } from './tomb-sheets.js';

export const meta = { id: 'bayn-al-haramayn/inside-screens', name: { fa: 'پاراوان‌های زنانه و مردانه', en: 'Screens' }, kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 1.1, d: 0.1, h: 2.3 }, sources: ['refs hi02, hi11, hi16'], budget: { tris: 12000 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), pan = [], post = [], sol = []; g.name = 'sanct-screens';
  for (const [a, b] of SCREENS) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.1)), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let i = 0; i < n; i++) pan.push([...at((i + 0.5) / n), ry, l / n / 1.1]); for (let i = 0; i <= n; i++) post.push([...at(i / n), ry, 1]); sol.push(new BoxGeometry(l, 2.2, 0.12).translate(0, 1.1, 0).rotateY(ry).translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2)); }
  const put = (q, m, l) => { const e = new InstancedMesh(q, m, l.length); l.forEach(([u, v, ry, s], i) => { o.position.set(u, 0, v); o.rotation.y = ry; o.scale.set(s, 1, 1); o.updateMatrix(); e.setMatrixAt(i, o.matrix); }); g.add(e); };
  const f = fit(plate(rectP(-0.5, 0.5, 0.14, 2.14), [], 0.02), -0.5, 0.14, 1, 2); put(join([f, f.clone().rotateY(Math.PI)]), M.screen, pan); put(join([box(1.06, 0.05, 0.06, 0, 0.12, 0), box(1.06, 0.05, 0.06, 0, 2.17, 0)]), M.steel, pan); put(join([new CylinderGeometry(0.032, 0.032, 2.24, 10).translate(0, 1.12, 0), new SphereGeometry(0.055, 10, 8).translate(0, 2.28, 0), box(0.09, 0.05, 0.5, 0, 0.03, 0)]), M.steel, post);
  g.traverse((q) => { q.userData.noCollide = true; }); g.userData.solids = [new Mesh(join(sol), M.steel)]; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
