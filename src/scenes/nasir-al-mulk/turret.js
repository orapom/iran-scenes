// A lantern (goldasteh) of the south iwan (Nasir al-Mulk; r23, r26, r38): six-sided, 2.3 m across, on a low base of
// star tiles; a round-headed opening in each side with a wooden rail across, slender three-quarter columns in a lozenge
// weave of white, turquoise and yellow at the corners, a tiled muqarnas cornice under wide sloping eaves, a flat pyramid
// roof with a large pear-shaped finial, a small ball and an open hand on it.
import { Group, Mesh, CylinderGeometry, ConeGeometry, LatheGeometry, SphereGeometry, Vector2, MeshBasicMaterial, MeshStandardMaterial, Color } from 'three';
import { bayGeo, box, Parts } from './arch.js';
import { glassPatch, lightUniforms } from './light.js';
import * as brick from './mat/brick.js';
import * as bannai from './mat/bannai.js';
import * as haft from './mat/spandrel.js';
import * as stone from './mat/stone.js';

export const meta = {
  id: 'nasir-al-mulk/turret', name: { fa: 'گلدسته', en: 'Lantern (goldasteh)' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 2.7, d: 2.7, h: 4.9 }, sources: ['SOURCES.md r23 r26 r38', 'NOTES.md#turrets'], budget: { tris: 3000 },
};
export function build(ctx = {}, at = { x: 0, y: 0, z: 0 }) {
  const P = new Parts(), mB = brick.build(), mK = bannai.build(), mS = stone.build(), R = 1.12, ap = R * Math.cos(Math.PI / 6), W = R;   // R: corner radius; the side is as long
  P.add(mK, new CylinderGeometry(R + 0.1, R + 0.1, 0.5, 6).translate(0, 0.25, 0)); P.add(mB, new CylinderGeometry(R + 0.16, R + 0.16, 0.08, 6).translate(0, 0.52, 0));
  for (let k = 0; k < 6; k++) {
    const a = (k + 0.5) / 6 * Math.PI * 2, face = bayGeo(-W / 2, W / 2, 0, 2.05, 0.2, { u: 0, w: 0.72, spring: 1.2, crown: 1.56 }).translate(0, 0.56, -ap);
    P.add(mB, face.rotateY(a)); P.add(mB, box(0.72, 0.09, 0.1, 0, 1.2, -ap + 0.1).rotateY(a)); P.add(haft.build(), bayGeo(-W / 2 + 0.1, W / 2 - 0.1, 1.25, 1.95, 0.02, { u: 0, w: 0.76, spring: 1.2, crown: 1.6 }).translate(0, 0.56, -ap - 0.02).rotateY(a));
    const c = k / 6 * Math.PI * 2; P.add(mK, new CylinderGeometry(0.13, 0.13, 2.05, 12).translate(Math.sin(c) * R, 1.58, Math.cos(c) * R));
  }
  for (const [r, y, h] of [[R + 0.12, 2.6, 0.12], [R + 0.2, 2.72, 0.12], [R + 0.3, 2.84, 0.1]]) P.add(haft.build(), new CylinderGeometry(r, r - 0.07, h, 6).translate(0, y + h / 2, 0));
  P.add(mB, new CylinderGeometry(R + 0.36, R + 0.46, 0.07, 6).translate(0, 2.97, 0), new ConeGeometry(R + 0.4, 0.36, 6).translate(0, 3.18, 0));
  P.add(mS, new LatheGeometry([[0.0, 0], [0.13, 0], [0.12, 0.12], [0.24, 0.3], [0.31, 0.5], [0.27, 0.72], [0.14, 0.92], [0.04, 1.06], [0.0, 1.08]].map(([r, y]) => new Vector2(r, y)), 20).translate(0, 3.26, 0));
  const g = P.build('turret');
  const metal = glassPatch(new MeshStandardMaterial({ color: 0x8a7250, metalness: 0.5, roughness: 0.5 }), lightUniforms(), { key: 'finial', out: true });
  g.add(new Mesh(new SphereGeometry(0.075, 10, 8).translate(0, 4.52, 0), metal), new Mesh(new CylinderGeometry(0.014, 0.014, 0.4, 6).translate(0, 4.5, 0), metal), new Mesh(box(0.1, 0.11, 0.02, 0, 4.68, 0), metal));
  for (let k = 0; k < 5; k++) g.add(new Mesh(new CylinderGeometry(0.008, 0.01, 0.13, 5).rotateZ((k - 2) * -0.16).translate((k - 2) * 0.028, 4.84 - Math.abs(k - 2) * 0.012, 0), metal));
  // the light in it by night (r28)
  const lamp = new Mesh(new CylinderGeometry(0.3, 0.3, 1.3, 10).translate(0, 1.4, 0), new MeshBasicMaterial({ color: new Color(0.2, 0.9, 0.5) })); lamp.visible = false; lamp.name = 'turret-light'; lamp.userData.noCollide = true; g.add(lamp);
  g.position.set(at.x, at.y, at.z); g.userData.lamp = lamp; return g;
}
