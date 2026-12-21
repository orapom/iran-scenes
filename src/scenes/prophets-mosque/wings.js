// The Saudi enlargements round the Ottoman mosque (1951-55 and 1985-94): one block on the OSM outline, 13.6 m to the
// parapet, faced in pale cream stone with two storeys of round-headed windows in 6.4 m bays (night04, umbd03, air01),
// a moulded parapet with merlons, and the great gates on the south fronts: a tall pointed portal in a projecting
// frame every few bays (day09 right, night04 left).
import { ExtrudeGeometry, Shape, BoxGeometry, Mesh, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';
import { SAUDI, SAUDI_H } from './plan.js';

export const meta = {
  id: 'prophets-mosque/wings', name: { fa: 'توسعه‌های سعودی', en: 'The Saudi enlargements' }, kind: 'building', place: 'prophets-mosque',
  made: 'code', size: { w: 417, d: 291, h: 14.2 }, sources: ['places/prophets-mosque/NOTES.md#plan'], budget: { tris: 120000 },
};

function merlons(ax, az, bx, bz, y, k, gap = 0.9) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / gap), G = [], ang = Math.atan2(-(bz - az), bx - ax);
  const sh = new Shape(); const w = 0.3, h = 0.62;
  sh.moveTo(-w, 0); sh.lineTo(-w, h * 0.32); sh.lineTo(-w * 0.62, h * 0.32); sh.quadraticCurveTo(-w * 0.95, h * 0.72, 0, h); sh.quadraticCurveTo(w * 0.95, h * 0.72, w * 0.62, h * 0.32); sh.lineTo(w, h * 0.32); sh.lineTo(w, 0); sh.lineTo(-w, 0);
  const base = new ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: false, curveSegments: 3 }); base.translate(0, 0, -0.12);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, m = new Matrix4().makeRotationY(ang); m.setPosition(ax + (bx - ax) * t, y, az + (bz - az) * t);
    G.push(tag(base.clone().applyMatrix4(m), k));
  }
  return G;
}

// a gate: a projecting frame 12 m wide with a tall pointed arch and a dark recess, rising above the parapet
function gate(x, z, face) {
  const G = [], w = 12, h = SAUDI_H + 2.4, d = 2.2;
  const g = new BoxGeometry(w, h, d); g.translate(0, h / 2, d / 2 - 0.4); G.push(tag(g, K.SAUDI));
  const a = new Shape(), r = 2.6, sp = 7.0; a.moveTo(-r, 0); a.lineTo(r, 0); a.lineTo(r, sp);
  a.quadraticCurveTo(r, sp + 2.6, 0, sp + 4.4); a.quadraticCurveTo(-r, sp + 2.6, -r, sp); a.lineTo(-r, 0);
  const ag = new ExtrudeGeometry(a, { depth: 0.1, bevelEnabled: false, curveSegments: 8 }); ag.translate(0, 0, d - 0.35); G.push(tag(ag, K.WOOD));
  const fr = new Shape(), R = 3.2; fr.moveTo(-R, 0); fr.lineTo(R, 0); fr.lineTo(R, sp); fr.quadraticCurveTo(R, sp + 3.1, 0, sp + 5.2); fr.quadraticCurveTo(-R, sp + 3.1, -R, sp); fr.lineTo(-R, 0);
  const fg = new ExtrudeGeometry(fr, { depth: 0.08, bevelEnabled: false, curveSegments: 8 }); fg.translate(0, 0, d - 0.4); G.push(tag(fg, K.LATTICE));
  const m = new Matrix4().makeRotationY(face); m.setPosition(x, 0, z);
  return mergeGeometries(G).applyMatrix4(m);
}

export function wings(mat) {
  const sh = new Shape(SAUDI.map(([x, z]) => ({ x, y: -z })));
  const g = new ExtrudeGeometry(sh, { depth: SAUDI_H, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  const G = [tag(g, K.SAUDI)];
  // the parapet's merlons along every edge, and a moulded cornice band
  for (let i = 0; i < SAUDI.length; i++) {
    const [ax, az] = SAUDI[i], [bx, bz] = SAUDI[(i + 1) % SAUDI.length];
    if (Math.hypot(bx - ax, bz - az) < 2) continue;
    G.push(...merlons(ax, az, bx, bz, SAUDI_H, K.SAUDI));
  }
  // gates on the south fronts either side of the Ottoman projection, and on the west and east sides
  for (const [x, z, f] of [[-72, -61.3, 0], [-120, -61.4, 0], [-165, -71.6, 0], [86, -71.2, 0], [139.7, -62.9, 0], [176, -70.4, 0],
    [-201.1, -130, -Math.PI / 2], [-201, -230, -Math.PI / 2], [212.6, -130, Math.PI / 2], [212.6, -240, Math.PI / 2]]) G.push(gate(x, z, f));
  const m = new Mesh(mergeGeometries(G), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// alone, in the scene's own frame
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); const o = wings(U.mat); return partRoot(U, o); }
