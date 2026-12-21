// The Green Dome (1818, green since 1837) over the chamber, as the close photos show it (dome01, dome03, day02):
// a white octagonal base with wedge buttresses rising above the roof, an overhanging green ledge, a green octagonal
// tier with a blind arch in each panel, a round drum with two rows of small round-headed windows, a cornice of small
// arches, and the slightly pointed dome of painted lead sheets (vertical seams, plate joints) under a gilded finial of
// stacked balls with a crescent. Base 16.7 m across (OSM outline), dome 14.5 m; green from 19 m to 30.2 m, the
// finial's top at 33 m (measured from day02 and night06 against the facade; NOTES.md).
import { CylinderGeometry, LatheGeometry, BoxGeometry, SphereGeometry, TorusGeometry, ExtrudeGeometry, Shape, Vector2, Mesh, Matrix4, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';
import { GREEN as D } from './plan.js';

export const meta = {
  id: 'prophets-mosque/green-dome', name: { fa: 'گنبد خضرا', en: 'The Green Dome' }, kind: 'building-part', place: 'prophets-mosque',
  made: 'code', size: { w: 16.7, d: 16.7, h: 19.9 }, sources: ['places/prophets-mosque/NOTES.md#green-dome'], budget: { tris: 40000 },
};

const tr = (g, x, y, z, ry = 0) => { const m = new Matrix4().makeRotationY(ry); m.setPosition(x, y, z); return g.applyMatrix4(m); };
function archWin(w, h, d) {
  const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
  const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -d / 2); return g;
}

// the finial: stacked gilded balls and a crescent
export function finial(h, k = K.GOLD) {
  const G = [], s = h / 2.8;
  const prof = [[0.55, 0], [0.5, 0.1], [0.18, 0.25], [0.32, 0.5], [0.16, 0.75], [0.12, 0.9], [0.26, 1.15], [0.11, 1.4], [0.08, 1.6], [0.17, 1.8], [0.05, 2.0], [0.0, 2.05]]
    .map(([r, y]) => new Vector2(r * s, y * s));
  G.push(tag(new LatheGeometry(prof, 12), k));
  const cr = new TorusGeometry(0.33 * s, 0.05 * s, 5, 16, Math.PI * 1.6); cr.rotateZ(-Math.PI * 0.3 + Math.PI / 2 - 0.5); cr.translate(0, 2.4 * s, 0);
  G.push(tag(cr, k));
  return mergeGeometries(G);
}

export function greenDome(mat) {
  const G = [];
  // white octagonal base on the roof, with eight wedge buttresses (dome01)
  G.push(tag(tr(new CylinderGeometry(D.r0 * 0.93, D.r0, D.drumTop - D.base, 8, 1), 0, (D.base + D.drumTop) / 2, 0, Math.PI / 8), K.WHITE));
  // eight sloping wedge buttresses at the corners of the octagon (dome01: white triangular prisms leaning on the base)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, hb = D.drumTop - D.base - 0.3, ws = new Shape();
    ws.moveTo(0, 0); ws.lineTo(1.5, 0); ws.lineTo(0, hb); ws.lineTo(0, 0);
    const b = new ExtrudeGeometry(ws, { depth: 1.1, bevelEnabled: false }); b.translate(0, 0, -0.55); b.rotateY(-Math.PI / 2);
    b.translate(0, D.base, D.r0 * 0.92); b.rotateY(a); G.push(tag(b, K.WHITE));
  }
  // the green ledge, the octagonal tier and its blind arches
  const y0 = D.drumTop;
  G.push(tag(tr(new CylinderGeometry(D.r0 + 0.35, D.r0 + 0.6, 0.28, 8, 1), 0, y0 + 0.14, 0, Math.PI / 8), K.GREEN));
  G.push(tag(tr(new CylinderGeometry(D.r0 - 0.35, D.r0 - 0.3, 1.72, 8, 1), 0, y0 + 0.28 + 0.86, 0, Math.PI / 8), K.GREEN));
  for (let i = 0; i < 8; i++) for (const off of [-0.27, 0, 0.27]) {
    const a = i * Math.PI / 4 + off * 0.9, rr = (D.r0 - 0.32) * Math.cos(Math.PI / 8) / Math.cos(off * 0.9);
    const w = archWin(0.95, 1.25, 0.1); w.translate(0, 0, 0); tr(w, Math.sin(a) * rr, y0 + 0.45, Math.cos(a) * rr, a); G.push(tag(w, K.GREEN));
  }
  G.push(tag(tr(new CylinderGeometry(D.r0 - 0.15, D.r0 - 0.2, 0.22, 8, 1), 0, y0 + 2.07, 0, Math.PI / 8), K.GREEN));
  // the round drum with two rows of small windows and a cornice of little arches
  const y1 = y0 + 2.18, dr = D.r + 0.15;
  G.push(tag(tr(new CylinderGeometry(dr, dr + 0.05, 2.75, 48, 1, true), 0, y1 + 1.375, 0), K.GREEN));
  for (let row = 0; row < 2; row++) for (let i = 0; i < 28; i++) {
    const a = (i + row * 0.5) / 28 * Math.PI * 2, g = archWin(0.42, 0.85, 0.12);
    tr(g, Math.sin(a) * (dr + 0.02), y1 + 0.3 + row * 1.25, Math.cos(a) * (dr + 0.02), a); G.push(tag(g, K.GLASS));
  }
  G.push(tag(tr(new CylinderGeometry(dr + 0.22, dr + 0.05, 0.3, 48, 1), 0, y1 + 2.8, 0), K.GREEN));
  // the dome: a slightly pointed profile, widest a little above its foot (dome01)
  const y2 = y1 + 2.95, H = D.top - y2, P = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28, ang = t * Math.PI / 2;
    let r = D.r * Math.cos(ang) * (1 + 0.04 * Math.sin(t * Math.PI));
    let y = H * Math.sin(ang);
    r *= 1 - 0.1 * Math.pow(t, 3); y += H * 0.0;
    P.push(new Vector2(Math.max(r, 0.001), y2 + y * (t > 0.85 ? 1 + (t - 0.85) * 0.25 : 1)));
  }
  const dome = new LatheGeometry(P, 64); G.push(tag(dome, K.GREEN));
  // the gilded finial on its little drum
  G.push(tag(tr(new CylinderGeometry(0.45, 0.6, 0.4, 12), 0, D.top + 0.05, 0), K.GOLD));
  G.push(tr(finial(D.finial - D.top - 0.2), 0, D.top + 0.2, 0));
  const m = new Mesh(mergeGeometries(G), mat);
  m.position.set(D.x, 0, D.z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

// alone, in the scene's own frame
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); const o = greenDome(U.mat); return partRoot(U, o); }
