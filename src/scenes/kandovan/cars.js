// The cars parked along the stream and by the street (satellite view, photographs c38, c49, c66): one plain saloon with real
// glass, lamps and wheels, drawn many times in the colours seen there, mostly white, silver and grey. No make or badge.
import { BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, MeshStandardMaterial, Object3D } from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { heights } from './heights.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kandovan/cars', name: { fa: 'خودروهای کنار رود', en: 'Parked cars' }, kind: 'prop', place: 'kandovan', made: 'code',
  size: { w: 4.3, d: 1.7, h: 1.42 }, sources: ['places/kandovan/NOTES.md#streets-and-lanes'], budget: { tris: 60000 },
};
function carGeometry() {
  const P = [], C = [], I = [], v = (p, c) => { P.push(...p); C.push(...c); return P.length / 3 - 1; }, quad = (a, b, c, d, k) => { const o = [a, b, c, d].map((p) => v(p, k)); I.push(o[0], o[1], o[2], o[0], o[2], o[3]); };
  const BODY = [1, 1, 1], GL = [0.05, 0.06, 0.07], BK = [0.03, 0.03, 0.035];
  // stations from tail to nose: [x, belt height, roof height, half width at sill, belt, roof]
  const S = [[-2.15, 0.62, 0.62, 0.72, 0.74, 0.7], [-2.08, 0.88, 0.9, 0.8, 0.8, 0.72], [-1.5, 0.93, 0.97, 0.83, 0.82, 0.7], [-0.98, 0.92, 1.36, 0.84, 0.82, 0.6], [-0.3, 0.9, 1.42, 0.84, 0.82, 0.62], [0.35, 0.88, 1.38, 0.84, 0.82, 0.6], [1.08, 0.86, 0.92, 0.83, 0.81, 0.68], [1.9, 0.76, 0.79, 0.79, 0.78, 0.66], [2.12, 0.58, 0.6, 0.72, 0.72, 0.62]];
  for (const s of [-1, 1]) for (let i = 0; i < S.length - 1; i++) {
    const a = S[i], b = S[i + 1], f = (p, q, r, t, k) => (s > 0 ? quad(p, q, r, t, k) : quad(t, r, q, p, k)), g = i >= 2 && i <= 5;
    f([a[0], 0.24, s * a[3]], [b[0], 0.24, s * b[3]], [b[0], 0.55, s * (b[3] + 0.02)], [a[0], 0.55, s * (a[3] + 0.02)], BODY); f([a[0], 0.55, s * (a[3] + 0.02)], [b[0], 0.55, s * (b[3] + 0.02)], [b[0], b[1], s * b[4]], [a[0], a[1], s * a[4]], BODY); f([a[0], a[1], s * a[4]], [b[0], b[1], s * b[4]], [b[0], b[2], s * b[5]], [a[0], a[2], s * a[5]], g ? GL : BODY);
    if (g) { const x = a[0] + 0.04; f([x - 0.05, a[1], s * (a[4] + 0.004)], [x + 0.05, a[1], s * (a[4] + 0.004)], [x + 0.05, a[2], s * (a[5] + 0.006)], [x - 0.05, a[2], s * (a[5] + 0.006)], BODY); }
  }
  for (let i = 0; i < S.length - 1; i++) { const a = S[i], b = S[i + 1]; quad([a[0], a[2], a[5]], [b[0], b[2], b[5]], [b[0], b[2], -b[5]], [a[0], a[2], -a[5]], i === 2 || i === 5 ? GL : BODY); }
  for (const [k, d] of [[0, -1], [8, 1]]) { const a = S[k], x = a[0] + d * 0.01, q = (y0, y1, z0, z1, c, e = 0) => (d > 0 ? quad([x + e, y0, z1], [x + e, y0, z0], [x + e, y1, z0], [x + e, y1, z1], c) : quad([x - e, y0, z0], [x - e, y0, z1], [x - e, y1, z1], [x - e, y1, z0], c)); q(0.24, a[2], -a[4], a[4], BODY); q(0.24, 0.4, -0.72, 0.72, [0.12, 0.12, 0.13], 0.02); for (const s of [-1, 1]) q(0.46, 0.59, s * 0.46 - 0.17, s * 0.46 + 0.17, d > 0 ? [0.8, 0.8, 0.76] : [0.35, 0.02, 0.02], 0.02); q(0.44, 0.53, -0.2, 0.2, [0.7, 0.7, 0.66], 0.03); }
  for (const x of [-1.32, 1.3]) for (const s of [-1, 1]) { const n = 12, z = s * 0.855; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, p = (t, q, w) => [x + Math.cos(t) * q, 0.3 + Math.sin(t) * q, w]; const e = (p0, p1, p2, p3, c) => (s > 0 ? quad(p0, p1, p2, p3, c) : quad(p3, p2, p1, p0, c)); e(p(a, 0.17, z), p(a, 0.3, z), p(b, 0.3, z), p(b, 0.17, z), BK); e(p(a, 0, z + s * 0.01), p(a, 0.17, z + s * 0.01), p(b, 0.17, z + s * 0.01), p(b, 0, z + s * 0.01), [0.38, 0.38, 0.4]); e(p(a, 0.3, z), p(a, 0.3, z - s * 0.2), p(b, 0.3, z - s * 0.2), p(b, 0.3, z), BK); } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); g.setIndex(I); return toCreasedNormals(g, 0.62);
}
export function build(ctx) {
  const T = heights(), r = rng(6301), R = (a, b) => a + r() * (b - a), L = [];
  const free = (x, d) => !T.houses.some((h) => Math.hypot(h.x - x, h.d - d) < Math.hypot(h.w, h.dp) / 2 + 1.6) && !T.bridges.some((b) => Math.abs(b.x - x) < b.w / 2 + 2.5);
  // the car park: two ranks nose-in between the road and the stream's wall
  for (let x = 28; x < 166; x += 2.55) { const w = T.waterAt(x), road = x < 54 ? 25.8 : x < 86 ? 25.8 - (x - 54) * 0.165 : 20.5 - (x - 86) * 0.236, a = Math.atan2(w[4], w[3]); for (const [d, p] of [[w[1] + 7.6, 0.72], [road - 6.4, x < 95 ? 0.4 : 0]]) if (r() < p && free(x, d) && d > w[1] + 6.6) L.push([x + R(-0.15, 0.15), d + R(-0.3, 0.3), a + Math.PI / 2 * (r() < 0.8 ? 1 : -1) + R(-0.05, 0.05)]); }
  for (const id of ['street', 'quay', 'west-lane']) { const q = T.roads.find((k) => k.id === id); for (let i = 5; i < q.pts.length - 4; i += 3) { const p = q.pts[i], s = r() < 0.7 ? 1 : -1, x = p[0] - p[4] * (q.w - 0.95) * s, d = p[1] + p[3] * (q.w - 0.95) * s; if (Math.abs(x) < 240 && r() < 0.24 && free(x, d)) L.push([x, d, Math.atan2(p[4], p[3]) + (r() < 0.5 ? Math.PI : 0)]); } }
  const g = carGeometry(), m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.15 }), I = new InstancedMesh(g, m, L.length), o = new Object3D(), c = new Color(), K = ['#dedede', '#dcdcda', '#e4e2dc', '#9ea2a5', '#7b8084', '#33363a', '#5a1f1f', '#2b3c55', '#b9b4a8'];
  L.forEach(([x, d, a], i) => { const y = T.height(x, d), e = 1.3, px = Math.cos(a), pd = Math.sin(a), up = (T.height(x + px * e, d + pd * e) - T.height(x - px * e, d - pd * e)) / (2 * e); o.position.set(x, y + 0.02, -d); o.rotation.set(0, a, Math.atan(up), 'YXZ'); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.set(K[Math.floor(r() * K.length)]).multiplyScalar(R(0.85, 1))); });
  I.castShadow = I.receiveShadow = true; const G = new Group(); G.add(I); G.userData.count = L.length; G.userData.applyColors = (col, night) => m.color.setScalar(1 - 0.55 * night); return G;
}
