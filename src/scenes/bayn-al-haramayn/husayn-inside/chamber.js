// The tomb chamber round the zarih in its finished form (hi81, hi82; hi01-hi05, hi15-hi19 for the shapes): four many-sided piers in green onyx with a second
// course of blue-green slabs, over them canopies with a mirrored underside, the navy band and mirror frames that step up to the vault; four pointed arches,
// curved corners between them, and the great ring that carries the dome (dome-in.js). Heights of the canopies: level with the riwaqs' band (hi17).
import { BoxGeometry, BufferGeometry, CircleGeometry, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, Object3D } from 'three';
import { archAt } from '../../../lib/shrine/arch.js';
import { box } from '../front-geo.js';
import { turned } from './column.js';
import { flat, strip } from './faces.js';
import { join, plate } from './geo.js';
import { DOME, PIERS, ROOMS, SLIM, VOID, Y } from './rooms.js';
import { make } from './tomb-sheets.js';

export const meta = { id: 'bayn-al-haramayn/inside-chamber', name: { fa: 'گنبدخانهٔ امام حسین', en: 'Tomb chamber of Imam Husayn' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 21, d: 15, h: 8.2 }, sources: ['refs hi01, hi02, hi03, hi04, hi05, hi15, hi16, hi17, hi19, hi81, hi82', 'NOTES.md'], budget: { tris: 30000 } };

const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), inn = (p, u, v) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > v !== p[j][1] > v && u < (p[j][0] - p[i][0]) * (v - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), parts = new Map(), put = (q, m) => { if (!parts.has(m)) parts.set(m, []); parts.get(m).push(q); }, sol = [], C = ROOMS.chamber; g.name = 'sanct-chamber';
  // piers: faces outwards (the outline runs so that the outside lies on its left)
  const corners = []; for (const p of PIERS) { const q = area(p) > 0 ? p : [...p].reverse(); q.forEach((a, i) => { const b = q[(i + 1) % q.length], u0 = i * 1.7; corners.push(a); put(strip(a, b, 0, Y.mould, 0, 0, u0), M.on1); put(strip(a, b, 0, 0.18, 0.06, 0.06, u0), M.on1); put(strip(a, b, 0.18, 0.24, 0.06, 0, u0), M.pale); put(strip(a, b, Y.mould - 0.06, Y.mould + 0.03, 0, 0.07, u0), M.pale); put(strip(a, b, Y.mould + 0.03, Y.mould + 0.1, 0.07, 0, u0), M.pale); put(strip(a, b, Y.mould, Y.open + 0.04, 0, 0, u0), M.on3); });
    const t = q.map(([u, v]) => [u, 0, v]), G = []; for (let i = 0; i < t.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; G.push(strip(a, b, 0, 2.6)); } sol.push(...G); sol.push(flat(q, 1.3, true)); }
  // slim square column on the south side and its twin on the north (assumed)
  for (const s of [1, -1]) { const [u, v, w] = SLIM; put(box(w, Y.mould, w, u, Y.mould / 2, s * v), M.on1); put(box(w * 0.9, Y.open - Y.mould, w * 0.9, u, (Y.open + Y.mould) / 2, s * v), M.on2); put(box(w + 0.16, 0.3, w + 0.16, u, 0.15, s * v), M.on1); put(box(w + 0.14, 0.1, w + 0.14, u, Y.mould, s * v), M.pale); sol.push(new BoxGeometry(w + 0.1, 2.6, w + 0.1).translate(u, 1.3, s * v)); } yield;
  // the low roof over the canopies: everything between the chamber's walls (and the lines of the riwaq and the hall) and the open middle
  const ring = (p) => p.map(([u, v]) => [u, -v]), out = [[C.u0, C.v0 - 1.6], [C.u1, C.v0 - 1.6], [C.u1, C.v1], [C.u0, C.v1]]; const under = plate(ring(out), [ring(VOID).map(([u, v]) => [Math.max(C.u0 + 0.001, Math.min(C.u1 - 0.001, u)), v])]).rotateX(-Math.PI / 2).translate(0, Y.open, 0), ix = under.index; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 2)); ix.setX(i + 2, a); } { const n = under.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, -1, 0); } put(under, M.mirrorPlain);
  // the canopies' faces to the open middle: outline with the inside on the left
  const V = area(VOID) > 0 ? [...VOID].reverse() : VOID; V.forEach((a, i) => { const b = V[(i + 1) % V.length], u0 = i * 2.3, side = Math.abs(a[0] - b[0]) < 0.01 && (a[0] === C.u0 || a[0] === C.u1);
    if (!side) { put(strip(a, b, Y.open, Y.b0, 0, 0, u0), M.trim); put(strip(a, b, Y.b0, Y.b1, 0, 0, u0), M.band); put(strip(a, b, Y.b1, Y.b1 + 0.3, 0, 0, u0), M.goldy); for (const [p, q, r, s] of [[Y.b1, Y.b1 + 0.1, 0.02, 0.12], [Y.b1 + 0.1, Y.b1 + 0.2, 0.12, 0.12], [Y.b1 + 0.2, Y.b1 + 0.24, 0.12, 0]]) put(strip(a, b, p, q, r, s), M.goldy); }
    const y = side ? Y.spring : Y.b1 + 0.24; put(strip(a, b, y, y + 0.02, 0, 0.16), M.goldy); put(strip(a, b, y + 0.02, y + 0.5, 0.16, 0.0), M.trim); put(strip(a, b, y + 0.5, y + 0.58, 0.03, 0.03), M.goldy); put(strip(a, b, y, 8.4, 0, 0), M.mirrorPlain); });      // (never set back: at the corners that would leave gaps)
  // the south riwaq's and the hall's side of the low beams
  const face = (a, b) => { put(strip(a, b, Y.open, Y.b0), M.on2); put(strip(a, b, Y.b0, Y.b1, 0.02, 0.02), M.band); for (const [p, q, r, s] of [[Y.b1, Y.b1 + 0.12, 0.02, 0.16], [Y.b1 + 0.12, Y.b1 + 0.26, 0.16, 0.16], [Y.b1 + 0.26, Y.spring, 0.16, 0.24]]) put(strip(a, b, p, q, r, s), M.pale); }; face([C.u1, C.v1], [C.u0, C.v1]); face([C.u0, C.v0 - 1.6], [C.u1, C.v0 - 1.6]); yield;
  // the vault: four pointed arches round the square of the dome, long barrels to west and east, curved corners up to the ring
  const Hf = 5.45, spr = 5.0, rise = (x, top) => { let a = spr, b = top; for (let k = 0; k < 20; k++) { const m = (a + b) / 2; if (archAt(Hf, spr, top, m, 1.9) > Math.abs(x)) a = m; else b = m; } return a; }, D = 0.3, P = [], U = [], push = (l) => { for (const [u, v] of l) { const r = Math.hypot(u, v); P.push(u, Math.min(Y.ring + 0.02, Math.max(r < DOME.r + 0.01 ? Y.ring + 0.02 : Y.ring + 0.02 - Math.pow((r - DOME.r) / 2.6, 1.2) * 2.4, rise(v, 7.75), Math.abs(u) < 5.5 ? rise(u, 7.75) : 0)), v); U.push(u, v); } }, snap = ([u, v]) => { const r = Math.hypot(u, v); return r < DOME.r && r > 0 ? [u / r * DOME.r, v / r * DOME.r] : [u, v]; };
  const big = VOID.map(([u, v]) => [u, v]); for (let u = C.u0; u < C.u1 - 0.01; u += D) for (let v = -5.4; v < 5.4; v += D) { const q = [[u, v], [u + D, v], [u + D, v + D], [u, v + D]]; if (q.every(([a, b]) => Math.hypot(a, b) < DOME.r) || !q.some(([a, b]) => inn(big, a * 0.985, b * 0.97))) continue; const [a, b, c, d] = q.map(snap); push([a, b, c]); push([a, c, d]); }
  const vault = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); vault.setAttribute('uv', new Float32BufferAttribute(U, 2)); vault.computeVertexNormals(); { const n = vault.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) > 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } put(vault, M.mirror);
  for (const [m, l] of parts) g.add(new Mesh(join(l), m)); yield;
  const o = new Object3D(), inst = (q, m, list) => { const e = new InstancedMesh(q, m, list.length); list.forEach(([u, y, v], i) => { o.position.set(u, y, v); o.updateMatrix(); e.setMatrixAt(i, o.matrix); }); g.add(e); };
  inst(turned([[0.24, 0.1, 0], [0.34, 0.055, 0], [0.46, 0.105, 0], [0.6, 0.075, 0.25], [2.1, 0.075, 0.25], [2.16, 0.1, 0], [2.32, 0.105, 0.1], [2.42, 0.06, 0]], 32), M.white, corners.map(([u, v]) => [u, 0, v]));
  const spots = []; for (let u = C.u0 + 1; u < C.u1; u += 1.6) for (const v of [-7.4, -5.9, 5.9]) if (!PIERS.some((p) => inn(p, u, v))) spots.push([u, Y.open - 0.012, v]); for (const [u, v] of [[-5.4, 3.8], [-4, 3.8], [5.4, 4.5], [-5.4, -3.8], [-4, -3.8], [5.4, -4.5]]) spots.push([u, Y.open - 0.012, v]); inst(new CircleGeometry(0.1, 14).rotateX(Math.PI / 2), M.halo, spots);
  void CylinderGeometry; g.traverse((q) => { q.userData.noCollide = true; }); g.userData.solids = [new Mesh(join(sol), M.on1)]; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
