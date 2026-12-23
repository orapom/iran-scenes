// Parked cars of the kinds one sees everywhere here, without any badge: a small saloon with a square back, a hatchback, a long saloon.
// Each a body lofted from cross-sections, windows, wheels, lamps; painted when it is set down (abshar-street-of-kazerun-2.jpg, taleghani-park-of-kazerun.jpg).
import { Group, Mesh, ShaderMaterial, FrontSide, InstancedMesh, Matrix4, Quaternion, Vector3, Color, MeshLambertMaterial, BufferGeometry, Float32BufferAttribute } from 'three';
import { Kit, plain } from './kit.js';
import { patch } from './light.js';
import { floorY } from './field.js';
import { CARS } from './west-plan.js';
export const meta = {
  id: 'tang-e-tikab/cars', name: { fa: 'خودروهای پارک‌شده', en: 'Parked cars' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 1.7, d: 4.4, h: 1.42 }, sources: ['abshar-street-of-kazerun-2.jpg', 'taleghani-park-of-kazerun.jpg'], budget: { tris: 60000 },
};
// stations from nose to tail: [z, underside, belt, half width at the belt, roof, half width at the roof]; roof = belt where there is no cabin
const KIND = [
  { L: 3.95, S: [[-1.96, 0.42, 0.62, 0.66], [-1.9, 0.26, 0.74, 0.76], [-1.55, 0.2, 0.84, 0.8], [-0.86, 0.2, 0.93, 0.81], [-0.3, 0.2, 0.95, 0.815, 1.38, 0.58], [0.45, 0.2, 0.96, 0.815, 1.43, 0.6], [1.05, 0.2, 0.96, 0.81, 1.38, 0.58], [1.5, 0.2, 0.96, 0.8], [1.86, 0.24, 0.93, 0.78], [1.97, 0.36, 0.86, 0.72]], w: [-1.22, 1.12], r: 0.27 },
  { L: 3.9, S: [[-1.94, 0.4, 0.6, 0.64], [-1.86, 0.24, 0.72, 0.78], [-1.5, 0.19, 0.83, 0.83], [-0.92, 0.19, 0.95, 0.84], [-0.2, 0.19, 0.98, 0.845, 1.4, 0.6], [0.5, 0.19, 1.0, 0.845, 1.46, 0.62], [1.3, 0.19, 1.02, 0.83, 1.4, 0.59], [1.82, 0.24, 1.0, 0.79], [1.93, 0.36, 0.84, 0.74]], w: [-1.2, 1.24], r: 0.29 },
  { L: 4.45, S: [[-2.22, 0.4, 0.6, 0.66], [-2.12, 0.25, 0.72, 0.79], [-1.7, 0.19, 0.82, 0.85], [-0.86, 0.19, 0.94, 0.86], [-0.15, 0.19, 0.97, 0.865, 1.37, 0.6], [0.55, 0.19, 0.98, 0.865, 1.42, 0.62], [1.15, 0.19, 0.99, 0.86, 1.36, 0.6], [1.72, 0.19, 1.0, 0.85], [2.1, 0.25, 0.97, 0.81], [2.23, 0.38, 0.88, 0.75]], w: [-1.36, 1.3], r: 0.3 },
];
function body(K) {
  const p = [], col = [], kd = [], put = (T, c, k) => { for (const v of T) { p.push(...v); col.push(...c); kd.push(k); } }, q4 = (a, b, c, d, cl, k) => { put([a, b, c, a, c, d], cl, k); }, W = [1, 1, 1], S = K.S, ring = ([z, u, b, w]) => [[-w * 0.82, u, z], [-w * 0.98, u + 0.1, z], [-w * 1.02, (u + b) / 2 + 0.03, z], [-w, b - 0.05, z], [-w * 0.95, b, z]];
  for (let i = 0; i < S.length - 1; i++) { const A = ring(S[i]), B = ring(S[i + 1]); for (const e of [1, -1]) { const m = (v) => [v[0] * e, v[1], v[2]]; for (let j = 0; j < 4; j++) { const Q = [m(A[j]), m(B[j]), m(B[j + 1]), m(A[j + 1])]; if (e < 0) Q.reverse(); q4(...Q, j ? W : [0.03, 0.03, 0.032], j ? 1 : 0); } }
    const flat = (r) => [r[4], [-r[4][0], r[4][1], r[4][2]]], [a, b] = flat(A), [c, d] = flat(B), ra = S[i][4], rb = S[i + 1][4]; if (ra === undefined && rb === undefined) { q4(b, a, c, d, W, 1); continue; }
    // the cabin over it: side windows between posts, windscreen, back window, roof
    const T = (s, r) => (s[4] === undefined ? r : [[-s[5], s[4], s[0]], [s[5], s[4], s[0]]]), [ta, tb] = T(S[i], [a, b]), [tc, td] = T(S[i + 1], [c, d]), gl = [0.022, 0.026, 0.03], mix = (u, v, t) => u.map((x, n) => x + (v[n] - x) * t);
    if (ra !== undefined && rb !== undefined) q4(tb, ta, tc, td, W, 1);
    for (const [lo0, lo1, hi0, hi1, e] of [[a, c, ta, tc, -1], [b, d, tb, td, 1]]) { const P = (s, t) => { const v = mix(mix(lo0, lo1, s), mix(hi0, hi1, s), t); return v; }, f = (s0, s1, t0, t1, cl, k) => { const Q = [P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)]; if (e < 0) q4(...Q, cl, k); else q4(...Q.reverse(), cl, k); }; const s0 = ra === undefined ? 0.2 : 0.05, s1 = rb === undefined ? 0.8 : 0.95; f(0, 1, 0, 0.1, W, 1); f(0, 1, 0.88, 1, W, 1); f(0, s0, 0.1, 0.88, W, 1); f(s1, 1, 0.1, 0.88, W, 1); f(s0, s1, 0.1, 0.88, gl, 2); }
    if (ra === undefined) { const P = (s, t) => mix(mix(a, b, s), mix(tc, td, s), t); q4(P(0.93, 0.06), P(0.07, 0.06), P(0.07, 0.94), P(0.93, 0.94), gl, 2); q4(P(1, 0), P(0.93, 0), P(0.93, 1), P(1, 1), W, 1); q4(P(0.07, 0), P(0, 0), P(0, 1), P(0.07, 1), W, 1); q4(P(1, 0), P(0, 0), P(0, 0.06), P(1, 0.06), W, 1); q4(P(1, 0.94), P(0, 0.94), P(0, 1), P(1, 1), W, 1); }
    if (rb === undefined) { const P = (s, t) => mix(mix(c, d, s), mix(ta, tb, s), t); q4(P(0.08, 0.1), P(0.92, 0.1), P(0.92, 0.92), P(0.08, 0.92), gl, 2); q4(P(0, 0), P(0.08, 0), P(0.08, 1), P(0, 1), W, 1); q4(P(0.92, 0), P(1, 0), P(1, 1), P(0.92, 1), W, 1); q4(P(0, 0), P(1, 0), P(1, 0.1), P(0, 0.1), W, 1); q4(P(0, 0.92), P(1, 0.92), P(1, 1), P(0, 1), W, 1); } }
  for (const [s, e] of [[S[0], 1], [S[S.length - 1], -1]]) { const R = ring(s), m = R.map((v) => [-v[0], v[1], v[2]]); for (let j = 0; j < 4; j++) { const Q = [m[j], R[j], R[j + 1], m[j + 1]]; if (e < 0) Q.reverse(); q4(...Q, W, 1); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setAttribute('aKind', new Float32BufferAttribute(kd, 1)); g.computeVertexNormals();
  // round the paint: neighbours that meet at less than 50 degrees share a normal
  const N = g.attributes.normal, at = new Map(); for (let i = 0; i < p.length / 3; i++) { if (kd[i] !== 1) continue; const q = [0, 1, 2].map((n) => Math.round(p[i * 3 + n] * 500)).join(); if (!at.has(q)) at.set(q, []); at.get(q).push(i); } const O = N.array.slice(); for (const L of at.values()) for (const i of L) { let x = 0, y = 0, z = 0; for (const j of L) { const d = O[i * 3] * O[j * 3] + O[i * 3 + 1] * O[j * 3 + 1] + O[i * 3 + 2] * O[j * 3 + 2]; if (d > 0.64) { x += O[j * 3]; y += O[j * 3 + 1]; z += O[j * 3 + 2]; } } const l = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / l, y / l, z / l); }
  return g;
}
function trim(K) { // tyres, wheels, bumpers, lamps, plates without numbers, mirrors
  const k = new Kit(), S = K.S, a = S[0], b = S[S.length - 1], w = S[3][3]; for (const z of K.w) for (const e of [-1, 1]) { k.of(0).color('#0b0b0c').tube([[e * (w - 0.02), K.r * 1.22, z, K.r * 1.24], [e * (w + 0.026), K.r * 1.22, z, K.r * 1.24]], 18); k.color('#151515').tube([[e * (w - 0.17), K.r, z, K.r], [e * (w + 0.03), K.r, z, K.r]], 18); k.color('#a3a7ab').tube([[e * (w + 0.02), K.r, z, K.r * 0.66], [e * (w + 0.042), K.r, z, K.r * 0.6]], 14); k.color('#3b3d40').tube([[e * (w + 0.03), K.r, z, K.r * 0.2], [e * (w + 0.05), K.r, z, K.r * 0.18]], 8); }
  k.of(0).color('#26282a').box(0, 0.42, a[0] - 0.02, a[3] * 1.96, 0.13, 0.1); k.box(0, 0.46, b[0] + 0.02, b[3] * 1.96, 0.14, 0.1); k.box(0, 0.62, a[0] - 0.005, 0.62, 0.1, 0.05); for (const e of [-1, 1]) { k.color('#dfe4e6').box(e * (a[3] - 0.14), 0.63, a[0] + 0.02, 0.3, 0.13, 0.09); k.color('#7d1512').box(e * (b[3] - 0.13), 0.74, b[0] - 0.02, 0.24, 0.2, 0.08); k.color('#c9781c').box(e * (b[3] - 0.13), 0.66, b[0] - 0.015, 0.24, 0.05, 0.08); k.color('#17181a').box(e * (S[3][3] + 0.08), 1.0, S[4][0] - 0.2, 0.16, 0.11, 0.07); }
  k.color('#e6e6e0').box(0, 0.44, a[0] - 0.075, 0.5, 0.1, 0.01); k.box(0, 0.62, b[0] + 0.012, 0.5, 0.1, 0.03); return k.mesh(null).geometry;
}
// the dark under a car, laid on the ground itself: full between the wheels and round the tyres, gone a hand's breadth outside the body
function contact(L) {
  const p = [], q = [], h = [], I = [], NX = 6, NZ = 10; for (const [x, z, t, K, at] of L) { const w = K.S[3][3], l = K.L / 2, o = p.length / 3, m = 0.35; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const a = (i / NX * 2 - 1) * (w + m), b = (j / NZ * 2 - 1) * (l + m); p.push(x + Math.cos(t) * a + Math.sin(t) * b, at(a, b) + 0.022, z - Math.sin(t) * a + Math.cos(t) * b); q.push(a, b); h.push(w, l, ...K.w); } for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = o + j * (NX + 1) + i, c = a + NX + 1; I.push(a, c, a + 1, a + 1, c, c + 1); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('aAt', new Float32BufferAttribute(q, 2)); g.setAttribute('aCar', new Float32BufferAttribute(h, 4)); g.setIndex(I);
  const m = new Mesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'attribute vec2 aAt; attribute vec4 aCar; varying vec2 vA; varying vec4 vC; void main() { vA = aAt; vC = aCar; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vA; varying vec4 vC; void main() { vec2 a = abs(vA), d = max(a - vC.xy + vec2(0.3), 0.0); float body = 0.72 * smoothstep(0.6, 0.0, length(d)), z = min(abs(vA.y - vC.z), abs(vA.y - vC.w)); vec2 e = max(vec2(abs(a.x - vC.x + 0.07) - 0.09, z - 0.07), 0.0); float tyre = 0.85 * smoothstep(0.2, 0.0, length(e)); gl_FragColor = vec4(0.012, 0.012, 0.014, 1.0 - (1.0 - body) * (1.0 - tyre)); }` }));
  m.name = 'car-shade'; m.renderOrder = 0.8; m.userData.noCollide = true; return m;
}
const q2 = new Quaternion(), X1 = new Vector3(1, 0, 0), Z1 = new Vector3(0, 0, 1);
const TONE = ['#e6e7e4', '#aab0b3', '#2f4f5b', '#b9b2a2', '#17191c', '#6d2020'];
export function build(ctx) {
  const g = new Group(), paint = patch(new MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), {
    key: 'car', vHead: 'attribute float aKind; varying float vK;', vert: 'vK = aKind;', head: 'varying float vK; uniform sampler2D uTile;',
    color: '{ if (vK > 1.5) diffuseColor.rgb = vec3(0.02, 0.024, 0.028); float dust = smoothstep(0.75, 0.2, vWP.y - floor(vWP.y)) * 0.0 + 0.16 * texture2D(uTile, vWP.xz * 0.7 + vWP.y).a; if (vK > 0.5 && vK < 1.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.37, 0.29), dust); }',
    // the sky and the bright ground mirrored in paint and glass
    light: '{ vec3 V = normalize(vWP - cameraPosition), R = reflect(V, wn); float f = 0.045 + 0.955 * pow(1.0 - max(dot(-V, wn), 0.0), 5.0); vec3 sky = mix(vec3(0.30, 0.27, 0.22), vec3(0.72, 0.80, 0.90), smoothstep(-0.08, 0.22, R.y)) * mix(1.0, 0.03, uNight); reflectedLight.indirectDiffuse += sky * f * (vK > 1.5 ? 1.0 : 0.6) * step(0.5, vK); }',
  }), shade = [], M = new Matrix4(), Q = new Quaternion(), U = new Vector3(0, 1, 0), P = new Vector3(), S1 = new Vector3(1, 1, 1), c = new Color();
  KIND.forEach((K, n) => { const L = ctx.standalone ? (n ? [] : [[0, 0, 0, 0, 0]]) : CARS.filter((q) => q[3] === n); if (!L.length) return; const A = new InstancedMesh(body(K), paint, L.length), B = new InstancedMesh(trim(K), plain(ctx), L.length); L.forEach(([x, z, t, , o], i) => { const [f, r] = K.w, w = K.S[3][3] - 0.07, sx = Math.sin(t), cz = Math.cos(t), at = (a, b) => (ctx.standalone ? 0 : floorY(x + cz * a + sx * b, z - sx * a + cz * b)), H = [at(-w, f), at(w, f), at(-w, r), at(w, r)], along = (H[2] + H[3] - H[0] - H[1]) / (2 * (r - f)), side = (H[1] + H[3] - H[0] - H[2]) / (4 * w), y = (H[0] + H[1] + H[2] + H[3]) / 4 - along * (f + r) / 2 - 0.008; Q.setFromAxisAngle(U, t).multiply(q2.setFromAxisAngle(X1, -Math.atan(along))).multiply(q2.setFromAxisAngle(Z1, Math.atan(side))); M.compose(P.set(x, y, z), Q, S1); A.setMatrixAt(i, M); B.setMatrixAt(i, M); shade.push([x, z, t, K, at]); A.setColorAt(i, c.set(TONE[o])); }); for (const m of [A, B]) { m.castShadow = m.receiveShadow = true; g.add(m); } });
  paint.shadowSide = FrontSide;   // the roof casts, not the floor pan: that lies within the shadow map's bias of the ground
  g.add(contact(shade)); return g;
}
