// The old hall's front to the inner court (p2-sah06): a red-washed wall over an arcade on red columns, round arches with a
// raised band, small round bosses between them, a cornice, posts with finials along the top and a stepped crest in the
// middle; two of its bays are faced in white marble. The panels over the white bays carry texts in truth: plain here.
import { Group, Mesh, Shape, CylinderGeometry } from 'three';
import { K, tag } from './surface.js';
import { at, box, lathe, merge, extrude } from './kit.js';
import { COLUMNS, MOVE } from './plan.js';
import { COURTS } from './plan-halls.js';

export const meta = {
  id: 'prophets-mosque/court-front', name: { fa: 'نمای سرخ رو به صحن درونی', en: 'The red front to the inner court' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 50, d: 0.6, h: 14 }, sources: ['places/prophets-mosque/NOTES.md#inner-court'], budget: { tris: 20000 },
};
const SP = 5.7, Z = -73.0 + MOVE[1], T = 0.36, TOP = 12.9;   // springing, the wall's inner face, its thickness, its top

// the bays between the arcade's columns that open to the court
export const FRONT = (() => { const L = COLUMNS.filter((q) => q.r === 9).map((q) => q.p[0]).sort((a, b) => a - b), [a, b] = COURTS[0]; return L.slice(1).map((x, i) => ({ x: (x + L[i]) / 2, w: x - L[i], l: L[i], r: x })).filter((q) => q.x > a - 1 && q.x < b + 1); })();

export function courtFront(mat) {
  const g = new Group(), G = [], n = FRONT.length, x0 = FRONT[0].l, x1 = FRONT[n - 1].r, mid = (x0 + x1) / 2;
  const s = new Shape(); s.moveTo(x0, SP);
  const arc = (P, q, r, y = SP, rev = false) => P.absellipse(q.x, y, q.w * r, Math.min(q.w, 5) * r, Math.PI * (rev ? 0 : 1), Math.PI * (rev ? 1 : 0), !rev);
  for (const q of FRONT) { s.lineTo(q.x - q.w * 0.4, SP); arc(s, q, 0.4); s.lineTo(q.r, SP); }
  s.lineTo(x1, TOP); s.lineTo(x0, TOP); s.lineTo(x0, SP);
  G.push(at(extrude(s, T, K.REDWASH, 14), 0, 0, Z - T));
  FRONT.forEach((q, i) => {
    const b = new Shape(); b.moveTo(q.x - q.w * 0.445, SP); arc(b, q, 0.445); b.lineTo(q.x + q.w * 0.4, SP); arc(b, q, 0.4, SP, true); b.lineTo(q.x - q.w * 0.445, SP);
    G.push(at(extrude(b, 0.07, K.REDWASH, 14), 0, 0, Z - T - 0.07));
    if (i) { const c = new CylinderGeometry(0.3, 0.3, 0.06, 20); c.rotateX(Math.PI / 2); G.push(tag(at(c, q.l, 8.9, Z - T - 0.03), K.REDWASH)); const d = new CylinderGeometry(0.2, 0.2, 0.1, 16); d.rotateX(Math.PI / 2); G.push(tag(at(d, q.l, 8.9, Z - T - 0.03), K.SLATE)); }
    if (i === 3 || i === n - 4) {   // a white marble bay: a taller plate round the same arch, a gilt-edged plain panel over it
      const w = q.w * 0.5, p = new Shape(); p.moveTo(q.x - w, 0); p.lineTo(q.x - w, 7.3); p.absellipse(q.x, 7.3, w, 1.9, Math.PI, 0, true); p.lineTo(q.x + w, 0); p.lineTo(q.x + q.w * 0.36, 0); p.lineTo(q.x + q.w * 0.36, 4.1); p.absellipse(q.x, 4.1, q.w * 0.36, 1.5, 0, Math.PI, false); p.lineTo(q.x - q.w * 0.36, 0); p.lineTo(q.x - w, 0);
      G.push(at(extrude(p, 0.12, K.WHITE, 10), 0, 0, Z - T - 0.14), box(q.w * 0.6, 1.2, 0.05, q.x, 7.0, Z - T - 0.16, K.GOLD), box(q.w * 0.6 - 0.16, 1.04, 0.05, q.x, 7.0, Z - T - 0.175, K.GREENTILE));
    }
  });
  const L = x1 - x0;
  for (const [y, h, d] of [[9.85, 0.14, 0.1], [10.9, 0.12, 0.14], [11.05, 0.18, 0.26], [11.24, 0.2, 0.42], [TOP, 0.16, 0.2]]) G.push(box(L, h, T + d, mid, y, Z - T / 2 - d / 2, K.REDWASH));
  // the crest, and the posts with their finials
  for (const [w, h, y] of [[7.4, 0.8, TOP + 0.4], [5.6, 0.45, TOP + 1.0], [3.4, 0.4, TOP + 1.4]]) G.push(box(w, h, 0.4, mid, y, Z - T / 2, K.REDWASH));
  G.push(box(4.6, 0.5, 0.05, mid, TOP + 0.42, Z - T - 0.04, K.SHADE));
  for (const x of [x0 + 0.3, ...FRONT.map((q) => q.r - (q === FRONT[n - 1] ? 0.3 : 0))]) { if (Math.abs(x - mid) < 4) continue; G.push(box(0.36, 0.7, 0.36, x, TOP + 0.35, Z - T / 2, K.REDWASH), at(lathe([[0.26, 0], [0.26, 0.08], [0.12, 0.16], [0.2, 0.34], [0.2, 0.46], [0.08, 0.62], [0.01, 0.95]], 10, K.REDWASH), x, TOP + 0.7, Z - T / 2)); }
  const m = new Mesh(merge(G), mat); m.castShadow = m.receiveShadow = true; g.add(m); return g;
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, courtFront(U.mat)); }
