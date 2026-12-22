// The main door of the sanctuary in the gold iwan (hi83, December 2026): two leaves of chased gold with three enamel and silver medallions in a dark blue
// border, long pull handles, a blue lunette over it. It stands open into the passage, as on the photo; the medallions' texts are left out.
import { CylinderGeometry, Group, Mesh } from 'three';
import { box } from '../front-geo.js';
import { archP, fit, join, plate, rectP, ribbon } from './geo.js';
import { make } from './mats.js';

export const meta = { id: 'bayn-al-haramayn/inside-main-door', name: { fa: 'درِ طلای ایوان', en: 'Main gold door' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 2.8, d: 0.2, h: 4.2 }, sources: ['refs hi83, ho80', 'NOTES.md'], budget: { tris: 400, textures: 1 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), w = 1.35, h = 3.3; g.name = 'inside-main-door';
  g.add(new Mesh(join([-1, 1].flatMap((s) => [1, -1].map((k) => fit(plate(rectP(0, w, 0.03, h)), 0, 0.03, w, h - 0.03).rotateY(k * s * -Math.PI / 2).translate(s * (w - 0.05) + (k > 0 ? -s : s) * 0.035, 0, k * s > 0 ? -w : 0)))), M.goldDoor));
  const lun = archP(0, 2.2, h + 0.12, h + 0.25, 4.15, 9); g.add(new Mesh(plate(lun, [], 0.04), M.floral), new Mesh(join([ribbon(lun, 0.1, 0, 0.06), box(2.95, 0.14, 0.2, 0, h + 0.05, 0.06), box(0.12, h, 0.2, -w - 0.06, h / 2, 0.06), box(0.12, h, 0.2, w + 0.06, h / 2, 0.06), ...[-1, 1].flatMap((s) => [box(0.07, h, 0.03, s * (w - 0.05), h / 2, -w - 0.01), box(0.07, 0.03, w, s * (w - 0.05), h, -w / 2), new CylinderGeometry(0.028, 0.028, 0.62, 8).translate(s * (w - 0.2), 1.25, -w + 0.12), box(0.12, 0.05, 0.05, s * (w - 0.14), 1.02, -w + 0.12), box(0.12, 0.05, 0.05, s * (w - 0.14), 1.48, -w + 0.12)])]), M.gold));
  g.traverse((o) => { o.userData.noCollide = true; }); return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
