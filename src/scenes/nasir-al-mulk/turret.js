// A turret (goldasteh) of the Nasir al-Mulk Mosque: one of the two on the top corners of the south iwan's pishtaq
// (r17, r20, r22, r23, r26, r38): a square tiled base, an open lantern of four pointed arches on corner piers (banna'i
// and tile, r26), a moulded cornice, a small ribbed cupola, a gilt ball and a spike. By night lit in colour (r28).
import { Group, Mesh, Vector2, LatheGeometry, CylinderGeometry, SphereGeometry, MeshStandardMaterial, MeshBasicMaterial, Color } from 'three';
import { bayGeo, box, Parts } from './arch.js';
import * as haft from './mat/haft-rangi.js';
import * as bannai from './mat/bannai.js';
import * as brick from './mat/brick.js';

export const meta = {
  id: 'nasir-al-mulk/turret', name: { fa: 'گلدسته', en: 'Turret (goldasteh)' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 1.9, d: 1.9, h: 5.2 }, sources: ['SOURCES.md r17 r20 r23 r26 r28 r38', 'NOTES.md#turrets'], budget: { tris: 2500 },
};

export function build(ctx = {}, at = { x: 0, y: 0, z: 0 }) {
  const P = new Parts(), B = 1.9, mH = haft.build(), mK = bannai.build(), mB = brick.build();
  // the base (1.1 m) and the lantern's four faces, each an arched opening (0.9 m wide) between corner piers
  P.add(mH, box(B, 1.1, B, 0, 0, 0));
  P.add(mB, box(B + 0.12, 0.12, B + 0.12, 0, 1.1, 0));
  for (let k = 0; k < 4; k++) {
    const face = bayGeo(-B / 2, B / 2, 0, 2.2, 0.22, { u: 0, w: 0.92, spring: 1.25, crown: 1.85 });
    face.translate(0, 1.22, B / 2 - 0.22).rotateY(k * Math.PI / 2);
    P.add(mK, face);
  }
  P.add(mH, box(B + 0.2, 0.3, B + 0.2, 0, 3.42, 0), box(B + 0.3, 0.1, B + 0.3, 0, 3.72, 0));   // the cornice
  P.add(mB, box(B - 0.5, 0.25, B - 0.5, 0, 3.82, 0));
  const dome = new LatheGeometry([[0.75, 0], [0.74, 0.18], [0.66, 0.42], [0.5, 0.62], [0.3, 0.76], [0.12, 0.84], [0.0, 0.86]].map(([r, y]) => new Vector2(r, y)), 16);
  P.add(mK, dome.translate(0, 4.07, 0));
  const g = P.build('turret');
  const gilt = new MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.8, roughness: 0.35 });
  const ball = new Mesh(new SphereGeometry(0.17, 14, 10).translate(0, 5.08, 0), gilt), spike = new Mesh(new CylinderGeometry(0.012, 0.025, 0.45, 6).translate(0, 5.45, 0), gilt);
  // the coloured light in the lantern by night (r28): a small glowing core, hidden by day
  const lamp = new Mesh(new CylinderGeometry(0.42, 0.42, 1.6, 12).translate(0, 2.25, 0), new MeshBasicMaterial({ color: new Color(0.2, 0.9, 0.5) }));
  lamp.visible = false; lamp.name = 'turret-light'; lamp.userData.noCollide = true;
  g.add(ball, spike, lamp);
  g.position.set(at.x, at.y, at.z);
  g.userData.lamp = lamp;
  return g;
}
