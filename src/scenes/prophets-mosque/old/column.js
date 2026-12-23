// The columns of the old hall under their capitals, four kinds (p2-raw02, p2-raw07, p2-ott04, p2-raw01, p2-sah06): 'reed', a rose marble shaft whose thicker lower part bears groups of
// gilded reeds with a flower under each, between gilded rings; 'inlay' and 'eye', whose lower 2.25 m is a round casing in eight panels of white marble with inlays under a crown of
// gilded leaves; 'court', the red ones of the court's front.
import { Mesh, Group, SphereGeometry, CylinderGeometry, BufferGeometry, BufferAttribute } from 'three';
import { O, tag, shade, oldSurface, dress } from './surface.js';
import { at, box, lathe, merge, drum } from '../kit.js';
import { capital } from './capital.js';
export const meta = {
  id: 'prophets-mosque/old-column', name: { fa: 'ستون‌های تالار کهن', en: 'Columns of the old hall' }, kind: 'building-part', place: 'prophets-mosque', made: 'code', size: { w: 1.4, d: 1.4, h: 5.7 },
  sources: ['places/prophets-mosque/NOTES.md#old-columns'], budget: { tris: 14000 },
};
const c8 = Math.cos(Math.PI / 8);
// a crown of upright leaves that lean out, each ridged and rounded (over the casing: p2-raw03, p2-raw05)
export function crown(r, y, h, n, fine, k = O.GOLD) {
  const v = [], id = [], J = fine ? 5 : 2, I = fine ? 4 : 2; for (let q = 0; q < n; q++) for (let j = 0; j <= J; j++) for (let i = 0; i <= I; i++) { const s = i / I * 2 - 1, t = j / J, top = 1 - 0.38 * s * s * t, a = (q + 0.5 + s * 0.5) / n * Math.PI * 2, rr = r + 0.02 + t * t * 0.085 + (1 - s * s) * 0.030 + 0.012 * Math.sin(t * 3.14); v.push(Math.sin(a) * rr, y + h * t * top, Math.cos(a) * rr); }
  const w = I + 1, m = (J + 1) * w; for (let q = 0; q < n; q++) for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) { const a = q * m + j * w + i, b = a + w; id.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); g.setIndex(id); g.computeVertexNormals(); return shade(tag(g, k), (x, yy) => (1 - (yy - y) / h) * 0.35);
}
// a round casing, each eighth of it bearing the sheet's panel `half` (0 inlay, 1 eye) from the floor to 2.25 m; r: from the middle to a face
export function casing(r, half, h = 2.25, seg = 40) {
  const g = tag(at(new CylinderGeometry(r, r, h, seg, 1, true), 0, h / 2, 0), O.PANEL), u = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < u.count; i += 3) { const f = Math.floor(Math.min(u.getX(i), u.getX(i + 1), u.getX(i + 2)) * 8 + 1e-3); for (let j = 0; j < 3; j++) u.setXY(i + j, (half + 0.004 + 0.992 * Math.min(1, Math.max(0, u.getX(i + j) * 8 - f))) / 2, p.getY(i + j) / 2.25); } return g;
}
const casingFoot = (r, s, fine) => [lathe([[r + 0.11, 0], [r + 0.11, 0.09], [r + 0.05, 0.11], [r + 0.04, 0.15], [r, 0.19]], s, O.MARBLE), ...(fine ? [lathe([[r, 0.69], [r + 0.03, 0.71], [r + 0.03, 0.75], [r, 0.78]], s, O.MARBLE)] : [])];

export function column(kind, fine, far = false) {   // far: eight sides, for 24 m and more
  const s = fine ? 32 : far ? 8 : 12, G = [capital(fine, far)], shaft = kind === 'court' ? O.RED : O.SHAFT;
  if (kind === 'reed' || kind === 'court') {
    G.push(lathe([[0.405, 0.30], [0.405, 1.0], [0.395, 2.28]], s, shaft), lathe([[0.355, 2.52], [0.352, 3.4], [0.335, 4.72]], s, shaft));
    G.push(lathe([[0.395, 2.26], [0.425, 2.28], [0.43, 2.31], [0.40, 2.335]], s, O.GOLD), lathe([[0.40, 2.335], [0.385, 2.45]], s, shaft), lathe([[0.36, 2.44], [0.40, 2.46], [0.405, 2.49], [0.355, 2.53]], s, O.GOLD));
    // the foot: a stepped brass shoe (p2-ott02)
    G.push(...[[0.56, 0, 0.09], [0.52, 0.09, 0.16], [0.47, 0.16, 0.30]].map(([r, a, b]) => shade(drum(r / c8, (r - 0.012) / c8, a, b, 8, O.GOLD, Math.PI / 8), (x, y) => (y < 0.02 ? 0.5 : 0.1))), lathe([[0.45, 0.30], [0.44, 0.34], [0.405, 0.37]], s, O.GOLD));
    if (kind === 'reed' && fine) for (let q = 0; q < 4; q++) { const a0 = q * Math.PI / 2; for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.205, top = 2.24, bot = 1.30 + Math.abs(i) * 0.07, r = 0.398, b = new CylinderGeometry(0.019, 0.019, top - bot, 7, 1, true); G.push(tag(at(b, Math.sin(a) * r, (top + bot) / 2, Math.cos(a) * r), O.GOLD), tag(at(new SphereGeometry(0.021, 7, 5), Math.sin(a) * r, bot, Math.cos(a) * r), O.GOLD)); }
      const f = []; for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, e = new SphereGeometry(0.034, 7, 5); e.scale(1.25, 0.62, 0.45); e.rotateZ(a); f.push(tag(at(e, Math.cos(a) * 0.055, 1.12 + Math.sin(a) * 0.055, 0.405), O.GOLD)); } f.push(tag(at(new SphereGeometry(0.03, 8, 6), 0, 1.12, 0.415), O.GOLD)); G.push(at(merge(f), 0, 0, 0, a0)); }
    else if (kind === 'reed') for (let q = 0; q < 4; q++) for (let i = -1; i <= 1; i++) { const a = q * Math.PI / 2 + i * 0.27; G.push(box(0.05, 0.92, 0.012, Math.sin(a) * 0.402, 1.78, Math.cos(a) * 0.402, O.GOLD, a)); }
  } else {
    const r = 0.62; G.push(casing(r, kind === 'eye' ? 1 : 0, 2.25, fine ? 40 : 16), ...casingFoot(r, fine ? 40 : 16, fine), lathe([[r, 2.22], [r + 0.045, 2.25], [r + 0.05, 2.31]], fine ? 40 : 16, O.MARBLE), crown(0.60, 2.30, 0.19, fine ? 24 : 16, fine), lathe([[0.62, 2.31], [0.40, 2.40], [0.38, 2.44]], s, O.GOLD));
    G.push(lathe([[0.375, 2.40], [0.355, 3.2], [0.335, 4.72]], s, shaft));
  }
  return merge(G);
}
// alone: the four kinds side by side
import { partU, partRoot } from '../surface.js';
export function build() { const U = partU(), m = oldSurface(U), g = new Group(); ['reed', 'inlay', 'eye', 'court'].forEach((k, i) => { const o = new Mesh(column(k, true), m); o.position.x = i * 2 - 3; g.add(o); }); dress(m); return partRoot(U, g); }
