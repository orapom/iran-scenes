// The roof of the Imam Khomeini hall, from the one photo of it (cei2): mirrored pillars that flare into the vault, and over
// each bay a folded star vault of flat mirror facets, every facet edged in lapis tile and gilt, rising to an eight-sided
// skylight. The photo shows no floor and no scale: the pillars' feet and all heights are estimates.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, MeshBasicMaterial, Vector2, Vector3 } from 'three';
import { mats } from './mats.js';
import { bins, box } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/mirror-vault', name: { fa: 'طاق آینه‌کاری رواق امام خمینی', en: 'Folded mirror vault of the Imam Khomeini hall' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 17, d: 18.6, h: 14.9 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#halls', 'places/imam-reza-shrine/SOURCES.md'], budget: { tris: 1500 },
};
const FOOT = 4.6, MID = 10.4, TOP = 14.2, EYE = 0.185, FOLD = 0.62, SIDE = 0.24;   // heights in metres; plan positions as shares of half a bay
const archY = (t) => FOOT + (MID - FOOT) * (0.92 * Math.sqrt(1 - (1 - t) ** 2) + 0.08 * t);   // along a bay's edge, pillar (0) to middle (1)
// flat faces with their tile laid true to size, always turned to the floor
function faces(polys) {
  const P = [], U = [], a = new Vector3(), b = new Vector3(), n = new Vector3(), e = new Vector3(), f = new Vector3();
  for (const q of polys) { a.subVectors(q[1], q[0]); b.subVectors(q[2], q[0]); n.crossVectors(a, b).normalize(); const p = n.y > 0 ? q.slice().reverse() : q; e.copy(a).normalize(); f.crossVectors(n, e);
    for (let i = 1; i < p.length - 1; i++) for (const v of [p[0], p[i], p[i + 1]]) { P.push(v.x, v.y, v.z); a.subVectors(v, q[0]); U.push(a.dot(e) / 4, a.dot(f) / 4); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
// a flat convex outline drawn in by d metres on every side
function inset(q, d) {
  const n = new Vector3().crossVectors(new Vector3().subVectors(q[1], q[0]), new Vector3().subVectors(q[2], q[0])).normalize(), L = q.length, c = q.reduce((s, v) => s.add(v), new Vector3()).divideScalar(L);
  const E = q.map((v, i) => { const u = new Vector3().subVectors(q[(i + 1) % L], v).normalize(), m = new Vector3().crossVectors(n, u); if (m.dot(new Vector3().subVectors(c, v)) < 0) m.negate(); return { p: v.clone().addScaledVector(m, d), u, m }; });
  return E.map((e, i) => { const o = E[(i + L - 1) % L], k = e.m.dot(new Vector3().subVectors(e.p, o.p)) / (e.m.dot(o.u) || 1e-6); return o.p.clone().addScaledVector(o.u, k); });
}
const ring = (a, b) => a.map((v, i) => { const j = (i + 1) % a.length; return [v, a[j], b[j], b[i]]; });
export function mirrorVault(K, B, { x, z, bx, bz }) {
  const V = (u, v, y) => new Vector3(x + u * bx / 2, y, z + v * bz / 2), ye = EYE * Math.tan(Math.PI / 8), s1 = (TOP - MID) / (1 - EYE), yq = TOP - (FOLD - EYE) * s1, dq = (FOLD + SIDE) / 2, de = (EYE + ye) / 2, yp = yq - (FOLD - dq) * (TOP - yq) / (dq - de);
  const lapis = [], gilt = [], net = [], glass = [], N = 9;
  const framed = (q, w, out) => { const a = inset(q, w), b = inset(q, w + 0.07); lapis.push(...ring(q, a)); gilt.push(...ring(a, b)); out.push(b); };
  for (let r = 0; r < 4; r++) { const c = [1, 0, -1, 0][r], s = [0, 1, 0, -1][r], R = (u, v, y) => V(u * c - v * s, u * s + v * c, y);
    framed([R(1, 0, MID), R(FOLD, SIDE, yq), R(EYE, ye, TOP), R(EYE, -ye, TOP), R(FOLD, -SIDE, yq)], 0.3, glass);                       // the long kite on the bay's axis
    framed([R(FOLD, FOLD, yp), R(FOLD, SIDE, yq), R(EYE, ye, TOP), R(ye, EYE, TOP), R(SIDE, FOLD, yq)], 0.34, net);                      // the broad one that points at the pillar
    for (const m of [1, -1]) { framed([R(1, m, FOOT), R(FOLD, m * FOLD, yp), R(FOLD, m * SIDE, yq)], 0.16, glass);
      for (let i = 0; i < N; i++) glass.push([R(FOLD, m * SIDE, yq), R(1, m * (1 - i / N), archY(i / N)), R(1, m * (1 - (i + 1) / N), archY((i + 1) / N))]); } }
  const eye = (k, y) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4, q = EYE / Math.cos(Math.PI / 8) * k; return V(Math.cos(a) * q, Math.sin(a) * q, y); });
  lapis.push(...ring(eye(1, TOP), eye(1, TOP + 0.6))); gilt.push(...ring(eye(1, TOP - 0.01), eye(0.93, TOP - 0.01)));
  B.add(K.mirror, faces(glass)); B.add(K.ceilIn, faces(net)); B.add(K.lapisIn, faces(lapis)); B.add(K.goldIn, faces(gilt)); B.add(K.memo('skylight', () => new MeshBasicMaterial({ color: '#b9cfe2' })), faces([eye(1, TOP + 0.6)]));
}
// the band under a bay's edge: from the pillar at (x0, z0) to the next one at (x1, z1)
export function edgeRib(K, B, x0, z0, x1, z1) {
  const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L, N = 20, at = (i, o, dy) => { const t = i / N; return new Vector3(x0 + dx * L * t - dz * o, archY(1 - Math.abs(1 - 2 * t)) + dy, z0 + dz * L * t + dx * o); }, mid = [], rim = [], cheek = [];
  for (let i = 0; i < N; i++) { const q = (a, b, d0, d1) => [at(i, a, d0), at(i + 1, a, d0), at(i + 1, b, d1), at(i, b, d1)]; mid.push(q(-0.42, 0.42, -0.14, -0.14)); for (const s of [-1, 1]) { rim.push(q(s * 0.42, s * 0.55, -0.16, -0.16)); cheek.push(q(s * 0.55, s * 0.6, -0.16, 0.25)); } }
  B.add(K.lapisIn, faces(mid)); B.add(K.goldIn, faces(rim)); B.add(K.mirror, faces(cheek));
}
// a pillar: marble foot, mirrored shaft of sixteen flats, the collar and the flare that opens into the vault
export function pillar(K, B, x, z) {
  const r = 0.92, put = (m, pts, n = 16) => { let g = new LatheGeometry(pts.map(([a, b]) => new Vector2(a, b)), n).toNonIndexed(); g.computeVertexNormals(); B.add(m, g.translate(x, 0, z)); };
  B.add(K.dadoIn, box(x - r * 1.35, x + r * 1.35, 0, 0.5, z - r * 1.35, z + r * 1.35), new CylinderGeometry(r * 1.02, r * 1.06, 1.2, 16).translate(x, 1.1, z)); put(K.goldIn, [[r * 1.04, 1.7], [r * 1.12, 1.76], [r * 1.02, 1.84]]);
  put(K.mirror, [[r, 1.8], [r, 3.9]]); put(K.lapisIn, [[r + 0.02, 3.9], [r + 0.06, 4.15]]); put(K.goldIn, [[r + 0.06, 4.15], [r + 0.16, 4.22], [r + 0.06, 4.3]]);
  // the flare: two rows of points that lean out over one another
  for (const [y0, y1, r0, r1, off] of [[4.28, 5.3, r + 0.04, r + 0.36, 0], [5.0, 6.3, r + 0.2, r + 0.95, 0.5]]) { const q = [], g = [], n = 12, p = (i, a, y) => { const t = (i + off) / n * Math.PI * 2; return new Vector3(x + Math.cos(t) * a, y, z + Math.sin(t) * a); };
    for (let i = 0; i < n; i++) { const a = p(i, r0, y0), m = (y0 + y1) / 2 + 0.1, l = p(i - 0.5, (r0 + r1) / 2 - 0.08, m), e = p(i + 0.5, (r0 + r1) / 2 - 0.08, m), t = p(i, r1, y1), k = p(i, (r0 + r1) / 2 + 0.12, m); q.push([a, k, l], [a, e, k], [k, t, l], [k, e, t], [p(i + 0.5, r0 - 0.05, y0), e, a], [p(i - 0.5, r0 - 0.05, y0), a, l]); }
    B.add(K.mirror, faces(q)); }
}
export function build(ctx) { const K = mats(ctx), B = bins(), G = new Group(), bx = 16.9, bz = 18.6; mirrorVault(K, B, { x: 0, z: 0, bx, bz }); for (const s of [-1, 1]) { edgeRib(K, B, -bx / 2, s * bz / 2, bx / 2, s * bz / 2); edgeRib(K, B, s * bx / 2, -bz / 2, s * bx / 2, bz / 2); for (const t of [-1, 1]) pillar(K, B, s * bx / 2, t * bz / 2); } G.add(...B.mesh('mirror-vault').children); G.name = meta.id; return G; }
