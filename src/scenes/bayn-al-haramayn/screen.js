// The big screen at the north side before the Husayn front: a turquoise housing (blue in p02, older) with rounded corners on one flaring foot, its picture off (p02, p42).
import { BoxGeometry, ExtrudeGeometry, Group, Mesh, Shape } from 'three';
import { materials } from './mats.js';
import { RY, SCREEN as S, uv } from './plaza-plan.js';

export const meta = {
  id: 'bayn-al-haramayn/screen', name: { fa: 'نمایشگر بزرگ', en: 'Big screen' },
  kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 6.2, d: 1.2, h: 9.6 }, sources: ['plaza-plan.js', 'NOTES.md'], budget: { tris: 400 },
};

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(), [x, z] = uv(S.u, S.d), w = S.w / 2, r = 0.5, y0 = S.y, y1 = S.y + S.h, s = new Shape(); g.name = 'screen';
  // housing and foot in one outline, flared under the panel
  s.moveTo(-0.7, 0); s.lineTo(-0.7, y0 - 2); s.quadraticCurveTo(-0.8, y0 - 0.7, -w + 0.4, y0 - 0.25); s.quadraticCurveTo(-w, y0 - 0.1, -w, y0 + r); s.lineTo(-w, y1 - r); s.quadraticCurveTo(-w, y1, -w + r, y1); s.lineTo(w - r, y1); s.quadraticCurveTo(w, y1, w, y1 - r); s.lineTo(w, y0 + r); s.quadraticCurveTo(w, y0 - 0.1, w - 0.4, y0 - 0.25); s.quadraticCurveTo(0.8, y0 - 0.7, 0.7, y0 - 2); s.lineTo(0.7, 0);
  const add = (geo, mat, n) => { const m = new Mesh(geo, mat); m.name = n; m.castShadow = m.receiveShadow = true; m.userData.noCollide = true; g.add(m); };
  add(new ExtrudeGeometry(s, { depth: 1, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -0.5), M.screenBlue, 'housing');
  add(new BoxGeometry(S.w - 0.7, S.h - 1.05, 0.06).translate(0, y0 + S.h / 2 - 0.05, 0.6), M.screenOff, 'panel');
  g.position.set(x, 0, z); g.rotation.y = Math.PI / 2 + RY; g.userData.posts = [[x, z, 0.9]]; return g;
}
