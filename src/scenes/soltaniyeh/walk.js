// Where one can walk: thin blocking walls on the building's plan lines (the drawn walls are single big sheets with arches
// in them, which would close the doors), for the ground floor, the tribunes and the open gallery. Never drawn.
import { Group, Mesh, MeshBasicMaterial, BoxGeometry, Matrix4 } from 'three';
import { A, NX, H8, T8, C8, AH, IW, ABACK, AG, GT, ACORE, HG, HT, DOOR, CH, OUTLINE, ROT, merge, ring } from './plan.js';
import { PW } from './hall.js';

const seg = (list, a, b, y0, h) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 0.02) list.push(new BoxGeometry(L, h, 0.12).applyMatrix4(new Matrix4().makeRotationY(Math.atan2(-(b[1] - a[1]), b[0] - a[0])).setPosition((a[0] + b[0]) / 2, y0 + h / 2, (a[1] + b[1]) / 2))); };
const made = (list) => { const G = new Group(), m = new Mesh(merge(list), new MeshBasicMaterial()); G.add(m); G.rotation.y = ROT; G.updateMatrixWorld(true); return G; };
const onFace = (k, x, z) => { const t = k * Math.PI / 4; return [Math.cos(t) * x + Math.sin(t) * z, -Math.sin(t) * x + Math.cos(t) * z]; };
const oct = (ap) => Array.from({ length: 8 }, (_, i) => { const t = (i + 0.5) * Math.PI / 4; return [Math.sin(t) * ap / C8, Math.cos(t) * ap / C8]; });

export function groundWalls() {
  const L = [], h = 3, s = (a, b) => seg(L, a, b, 0, h), D = DOOR.w;
  // outside: the outline, open at the portal, whose recess narrows to the door
  OUTLINE.forEach((a, i) => { const b = OUTLINE[(i + 1) % 8]; if (i === 0) { s(a, [-2.7, A]); s([2.7, A], b); } else if (i === 4) { /* the south side stands behind the chapel */ } else s(a, b); });
  for (const q of [-1, 1]) { s([q * 2.7, A], [q * 2.7, A - 1.3]); s([q * 2.7, A - 1.3], [q * D, A - 1.3]); s([q * D, A - 1.3], [q * D, ABACK]); }
  for (let k = 0; k < 8; k++) { const f = (x0, z0, x1, z1) => s(onFace(k, x0, z0), onFace(k, x1, z1)), e = AH * T8; for (const q of [-1, 1]) { f(q * e, AH, q * IW, AH); f(q * IW, AH, q * IW, ABACK); } const g = k === 0 ? D : k === 4 ? PW : 0; if (g) for (const q of [-1, 1]) f(q * IW, ABACK, q * g, ABACK); else f(-IW, ABACK, IW, ABACK); }
  for (const q of [-1, 1]) { s([q * PW, -ABACK], [q * PW, CH.z0]); s([q * PW, CH.z0], [q * CH.hx, CH.z0]); s([q * CH.hx, CH.z0], [q * CH.hx, CH.z1]); s([q * CH.ox, -A + 0.6], [q * CH.ox, CH.oz]); }
  s([-CH.hx, CH.z1], [CH.hx, CH.z1]); s([-CH.ox, CH.oz], [CH.ox, CH.oz]); s([3.0, CH.z1 + 1.2], [6.2, CH.z1 + 1.2]); s([-6.4, CH.z1 + 1.2], [-4.8, CH.z1 + 1.2]);
  void NX; void H8; return made(L);
}
export function tribuneWalls() { const L = []; for (let k = 0; k < 8; k++) { const f = (x0, z0, x1, z1) => seg(L, onFace(k, x0, z0), onFace(k, x1, z1), HT, 3), u = ACORE - 0.35; f(-IW, AH + 0.12, IW, AH + 0.12); f(-IW, ABACK, IW, ABACK); for (const q of [-1, 1]) { f(q * IW, AH, q * IW, ABACK); f(q * IW, u, q * 2.1, u); } } return made(L); }
export function galleryWalls() { const L = []; for (const ap of [ACORE + 0.05, AG - GT]) { const P = oct(ap); P.forEach((a, i) => seg(L, a, P[(i + 1) % 8], HG, 3)); } return made(L); }
export function galleryFloor() { const m = new Mesh(ring(ACORE, AG - GT + 0.05, HG + 0.02, 1), new MeshBasicMaterial()); return m; }
