// The tall radio mast at the north-west corner of the visitor building: three-sided lattice on guy wires, two lamps on arms (photos c-089, c2019-26: it leaves the top of
// both pictures, so more than 33 m; 42 m is ours).
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, Mesh, MeshLambertMaterial, BoxGeometry, Vector3, Quaternion } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bounced } from '../land/light.js';
export const meta = { id: 'shahr-e-sukhteh/mast', name: { fa: 'دکل مهاردار', en: 'Guyed mast' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 36, d: 32, h: 42 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-visitor-building'], budget: { tris: 9000 } };
export const rod = (a, b, r, n = 5) => { const A = new Vector3(...a), d = new Vector3(...b).sub(A), l = d.length(), g = new CylinderGeometry(r, r, l, n, 1, true); g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return g; };
export function mast(x, z, height, H = 42) {
  const G = new Group(), y0 = height(x, z), P = [], R = 0.27, leg = (i, y) => { const a = i * 2.0944 + 0.4; return [Math.cos(a) * R, y, Math.sin(a) * R]; }, step = 0.62; for (let i = 0; i < 3; i++) { P.push(rod(leg(i, -0.4), leg(i, H), 0.028)); for (let k = 0; k < Math.floor(H / step); k++) P.push(rod(leg(i, k * step), leg((i + 1) % 3, (k + (k % 2 ? 0 : 1)) * step + (k % 2 ? step : 0)), 0.009, 3)); }
  for (const e of [-1, 1]) { P.push(rod([0, 16, 0], [e * 0.6, 16, 0], 0.02)); const b = new BoxGeometry(0.24, 0.3, 0.24).toNonIndexed(); b.translate(e * 0.68, 15.95, 0); P.push(b); }
  const Q = P.map((g) => { const h = g.index ? g.toNonIndexed() : g; h.deleteAttribute('uv'); return h; }), m = new Mesh(mergeGeometries(Q), bounced(new MeshLambertMaterial({ color: '#b9bcbc' }))); m.castShadow = true; G.add(m);
  const W = []; for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.4, d = 17, gx = Math.cos(a) * d, gz = Math.sin(a) * d, gy = height(x + gx, z + gz) - y0; for (const y of [12, 22, 31, 40]) W.push(Math.cos(a) * R, y, Math.sin(a) * R, gx, gy, gz); } const l = new BufferGeometry(); l.setAttribute('position', new Float32BufferAttribute(W, 3)); G.add(new LineSegments(l, new LineBasicMaterial({ color: '#83878a', transparent: true, opacity: 0.45 }))); G.position.set(x, y0, z); G.name = 'mast'; return G;
}
export function build() { return mast(0, 0, () => 0); }
