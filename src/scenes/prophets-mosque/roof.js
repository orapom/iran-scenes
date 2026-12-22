// The roof of the old hall (air03, p2-aer02, p2-aer07): a pale deck a metre below the parapet, on it a dome over every
// bay of the column grid: low silvery caps everywhere, and on every other bay, checkerwise, one raised on an octagonal
// drum with small ochre-framed windows, some under a broad flat eave; plain small caps over the three northern rows; five broad ribbed
// domes and two long vaults along the east aisle north of the Green Dome; the little ribbed dome just south of the
// Green Dome that shows over the parapet in the classic view.
import { InstancedMesh, Mesh, Object3D, Group, SphereGeometry, CapsuleGeometry } from 'three';
import { K, tag } from './surface.js';
import { OTT, UPPER, COLUMNS, GREEN, WHITE } from './plan.js';
import { at, box, drum, lathe, panel, frame, ring, finial, merge } from './kit.js';

export const meta = {
  id: 'prophets-mosque/roof', name: { fa: 'بام و گنبدچه‌های تالار عثمانی', en: "The old hall's roof and its small domes" }, kind: 'building-part', place: 'prophets-mosque',
  made: 'code', size: { w: 94, d: 53, h: 5 }, sources: ['places/prophets-mosque/NOTES.md#roof'], budget: { tris: 120000 },
};
export const DECK = 12.05;

// every bay between four columns: its middle, spans and place in the grid
export const BAYS = (() => {
  const at2 = (r, c) => COLUMNS.find((q) => q.r === r && q.c === c)?.p, B = [];
  const rows = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = 0; i < rows.length - 1; i++) for (let c = 0; c < 12; c++) {
    const a = at2(rows[i], c) || at2(rows[i + 1], c), b = at2(rows[i], c + 1) || at2(rows[i + 1], c + 1), d = at2(rows[i + 1], c) || a, e = at2(rows[i + 1], c + 1) || b;
    if (!a || !b || !d || !e) continue;
    const x = (a[0] + b[0] + d[0] + e[0]) / 4, z0 = COLUMNS.find((q) => q.r === rows[i]).p[1], z1 = COLUMNS.find((q) => q.r === rows[i + 1]).p[1];
    B.push({ x, z: (z0 + z1) / 2, w: Math.abs(a[0] - b[0]), d: Math.abs(z1 - z0), i, c });
  }
  return B;
})();
const nearBig = (b) => Math.hypot(b.x - WHITE.x, b.z - WHITE.z) < 7 || (b.x > 25 && b.z < -31 && b.z > -56);
export const raised = (b) => !nearBig(b) && b.i >= 1 && b.i <= 8 && (b.i + b.c) % 2 === 1;

const cap = (r, h, seg = 20) => lathe(Array.from({ length: 8 }, (_, i) => { const t = i / 7 * Math.PI / 2; return [r * Math.cos(t), h * Math.sin(t)]; }), seg, K.SILVER);
function raisedDome(eave) {
  const c = Math.cos(Math.PI / 8), r = 1.55, G = [drum(r / c, r / c, -0.6, 1.5, 8, K.WHITE, Math.PI / 8), drum((r + 0.1) / c, (r + 0.1) / c, 1.42, 1.52, 8, K.WHITE, Math.PI / 8)];
  for (const [x, z, a] of ring(8, r, 8)) G.push(at(panel(0.42, 0.5, 0.05, K.GLASS, 0, 5), x, 0.5, z, a), at(frame(0.42, 0.5, 0.09, 0.08, K.OCHRE, 0, 5), x, 0.5, z, a));
  if (eave) G.push(drum((r + 0.62) / c, (r + 0.5) / c, 1.5, 1.6, 8, K.SILVER, Math.PI / 8), drum((r + 0.5) / c, 1.4, 1.6, 1.78, 8, K.SILVER, Math.PI / 8));
  G.push(at(cap(eave ? 1.36 : 1.58, 0.92), 0, eave ? 1.7 : 1.5, 0), at(finial(0.5, K.SILVER, 2), 0, eave ? 2.6 : 2.4, 0));
  return merge(G);
}

export function roof(mat) {
  const g = new Group(), o = new Object3D(), G = [];
  const L = OTT.x1 - OTT.x0, mx = (OTT.x0 + OTT.x1) / 2, z0 = UPPER.z - 0.9, z1 = OTT.zN;
  G.push(box(L - 1.6, 0.35, z0 - z1, mx, DECK - 0.17, (z0 + z1) / 2, K.ROOF));
  // the north edge: a low parapet with ball posts toward the courts
  G.push(box(L, 1.5, 0.45, mx, DECK + 0.35, z1 + 0.2, K.CREAM)); for (let x = OTT.x0 + 1; x < OTT.x1; x += 3.1) G.push(box(0.3, 0.75, 0.3, x, DECK + 1.4, z1 + 0.2, K.CREAM), tag(at(new SphereGeometry(0.17, 8, 6), x, DECK + 1.9, z1 + 0.2), K.CREAM));
  // the east aisle: five broad domes, two vaults
  for (const [x, z] of [[45.6, -52.5], [45.4, -58.6], [40.0, -57.6], [39.7, -63.6], [45.0, -64.6], [45.9, -30.6], [46.2, -47]]) G.push(at(cap(2.55, 1.35, 36), x, DECK, z));
  for (const x of [34.6, 31.0]) { const v = new CapsuleGeometry(1.25, 4.6, 6, 14); v.rotateX(Math.PI / 2); v.scale(1, 0.8, 1); G.push(tag(at(v, x, DECK, -61.4), K.SILVER)); }
  G.push(box(8.6, 0.5, 5.4, 34.7, DECK + 0.25, -52.2, K.ROOF));
  // the small ribbed dome south of the Green Dome
  G.push(at(drum(2.6, 2.6, 0, 1.55, 28, K.WHITE), 35.1, DECK, -27.0), at(cap(2.6, 2.35, 36), 35.1, DECK + 1.5, -27.0), at(finial(0.9, K.SILVER, 2), 35.1, DECK + 3.8, -27.0));
  // the western strip: vents and plant (air03)
  for (const [x, z, w, d, h] of [[-40.5, -36, 4.6, 9, 2.4], [-40.2, -48.5, 4.2, 12, 1.7], [-40.4, -63, 4.4, 10, 2.2]]) G.push(box(w, h, d, x, DECK + h / 2, z, K.CREAM), box(w * 0.8, 0.08, d * 0.9, x, DECK + h + 0.04, z, K.ROOF));
  for (const z of [-33, -39, -52]) G.push(at(cap(2.1, 1.2, 28), -33.6, DECK, z - 3));
  g.add(new Mesh(merge(G), mat));
  const low = BAYS.filter((b) => !nearBig(b) && !raised(b)), hi = BAYS.filter(raised), hiE = hi.filter((_, i) => i % 5 === 3), hiP = hi.filter((_, i) => i % 5 !== 3);
  for (const [geo, list, s] of [[cap(1.42, 0.85), low, 1], [raisedDome(false), hiP, 1], [raisedDome(true), hiE, 1]]) {
    const im = new InstancedMesh(geo, mat, list.length);
    list.forEach((b, i) => { o.position.set(b.x, DECK, b.z); const q = s * Math.min(b.w, b.d + 0.5) / 4.0 * (b.i > 8 ? 0.82 : 1); o.scale.set(q, q, q); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    g.add(im);
  }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, roof(U.mat)); }
