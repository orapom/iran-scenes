// The White Dome west of the Green Dome (OSM "White Dome", 10 m across), seen behind the portico in every photo from
// the southern courtyard (day02, day09): a white drum with small round-headed windows, and a ribbed hemispherical dome
// of silver-grey sheathing, slightly raised, under a small gilded finial. Measured from day02 (8.4 m wide at the
// facade's scale, ~9.6 m at its own depth; top of the sheathing 21 m).
import { CylinderGeometry, LatheGeometry, ExtrudeGeometry, Shape, Vector2, Mesh, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';
import { WHITE as D } from './plan.js';
import { finial } from './green-dome.js';

export const meta = {
  id: 'prophets-mosque/white-dome', name: { fa: 'گنبد سفید', en: 'The White Dome' }, kind: 'building-part', place: 'prophets-mosque',
  made: 'code', size: { w: 11.2, d: 11.2, h: 9.4 }, sources: ['places/prophets-mosque/NOTES.md#white-dome'], budget: { tris: 12000 },
};

export function whiteDome(mat) {
  const G = [], tr = (g, x, y, z, ry = 0) => { const m = new Matrix4().makeRotationY(ry); m.setPosition(x, y, z); return g.applyMatrix4(m); };
  G.push(tag(tr(new CylinderGeometry(D.r0 - 0.2, D.r0, D.drumTop - D.base, 32), 0, (D.base + D.drumTop) / 2, 0), K.WHITE));
  G.push(tag(tr(new CylinderGeometry(D.r0 + 0.1, D.r0 - 0.1, 0.25, 32), 0, D.drumTop - 0.1, 0), K.WHITE));
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, s = new Shape(); s.moveTo(-0.3, 0); s.lineTo(0.3, 0); s.lineTo(0.3, 0.6); s.absarc(0, 0.6, 0.3, 0, Math.PI, false); s.lineTo(-0.3, 0);
    const g = new ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -0.05);
    tr(g, Math.sin(a) * (D.r0 - 0.08), D.base + 0.6, Math.cos(a) * (D.r0 - 0.08), a); G.push(tag(g, K.GLASS));
  }
  const H = D.top - D.drumTop, P = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20 * Math.PI / 2; P.push(new Vector2(Math.max(D.r * Math.cos(t), 0.001), D.drumTop + H * Math.sin(t))); }
  G.push(tag(new LatheGeometry(P, 48), K.SILVER));
  G.push(tr(finial(1.6), 0, D.top - 0.05, 0));
  // the small white dome on the roof just south of the Green Dome (day02, dome01), 5 m across
  const S = [], sx = 35.1 - D.x, sz = -24.2 - D.z;
  for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI / 2; S.push(new Vector2(Math.max(2.5 * Math.cos(t), 0.001), 13.6 + 2.3 * Math.sin(t))); }
  G.push(tag(tr(new CylinderGeometry(2.6, 2.7, 0.6, 24), sx, 13.4, sz), K.WHITE), tag(tr(new LatheGeometry(S, 32), sx, 0, sz), K.SILVER));
  G.push(tr(finial(0.9), sx, 15.85, sz));
  const m = new Mesh(mergeGeometries(G), mat);
  m.position.set(D.x, 0, D.z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

// alone, in the scene's own frame
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); const o = whiteDome(U.mat); return partRoot(U, o); }
