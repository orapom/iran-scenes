// The two fire altars at the foot of the hill's west slope: a pair of tapering blocks cut from the living rock, 80 cm
// apart on a levelled ledge reached by three steps at its southern end. Each has round columns at its corners on square
// blocks, a blind arch on every side, a cornice of two bands and five blunt merlons to a side round a small basin.
// The northern one is smaller. Sizes from the excavation report; the shape from it and from photos.
import { Group, Mesh, MeshStandardMaterial, CylinderGeometry, SphereGeometry, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise2, fbm } from '../../tex.js';
import { carving } from './carve.js';
import { sm, lerp, hex, mix3, hash, clamp } from './util.js';
import { at } from './path.js';

export const meta = {
  id: 'naqsh-e-rostam/fire-altars', name: { fa: 'دو آتشدان سنگی', en: 'The two fire altars' }, kind: 'building', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 9, d: 7, h: 3 }, sources: ['NOTES.md#fire-altars'], budget: { tris: 34000 },
};
export const ALTARS = { s: -292, n: 5, list: [{ x: 1.05, w: 1.7, d: 1.5, h: 1.75 }, { x: -1.27, w: 1.35, d: 1.3, h: 1.55 }] };   // local x toward the south
const LEDGE = 1.15, nA = noise2(8701, 64), nB = noise2(8702, 128);
const C = { pale: hex(0xd9c9ae), tan: hex(0xbf9f78), stain: hex(0x6b5138), dark: hex(0x4a4238) };

function side(w, d, h, seed) {   // one face, width w, d / 2 out from the middle, looking along +z
  const nu = 56, nv = 60, P = [], I = [], taper = (v) => 1 - 0.17 * Math.min(v, h) / h, rc = 0.19, vb = 0.2, vc = h * 0.8, vs = h * 0.55;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const v = j / nv * h, k = taper(v), hw = w / 2 * k, hd = d / 2 * k, a = i / nu * 2 - 1, au = Math.abs(a) * hw, e = hw - au; let x = au, z = 0;
    const block = sm(vb + 0.015, vb - 0.015, v), band = sm(vc - 0.015, vc, v);
    if (e < rc) { const t = (1 - e / rc) * Math.PI / 4; x = lerp(hw - rc + rc * Math.sin(t) * 1.0, au, Math.max(block, band)); z = lerp(-rc + rc * Math.cos(t), 0, Math.max(block, band)); }
    if (e >= rc && v < vs + 0.04) z -= (rc - Math.sqrt(Math.max(0, rc * rc - Math.min(rc, e - rc) ** 2))) * 0.8 * (1 - block);   // the column's inner flank
    const r = hw - rc * 1.85, q = v < vs ? r - au : r - Math.hypot(au, v - vs);   // inside the arch when > 0
    if (v > 0.06) z = Math.min(z, lerp(z, -0.17, sm(-0.01, 0.04, q)));
    z += block * (e < rc * 2 ? 0.05 : 0) + band * 0.035 + (v > vc + h * 0.09 ? 0.035 : 0) + (Math.abs(v - vs) < 0.03 && e < rc * 1.9 ? 0.02 * sm(0, 0.05, e) : 0);
    if (block > 0.5 && e < 0.02) x += 0.05; if (band > 0.5 && e < 0.02) x += 0.035 + (v > vc + h * 0.09 ? 0.035 : 0);
    z -= sm(0.5, 0.8, fbm(nA, a * 1.6 + seed, v * 2.1, 3)) * 0.025;   // wear
    P.push(Math.sign(a) * x, v, hd + z);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b + 1, a, b + 1, b); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
}
function altar(A, n) {
  const G = [], { w, d, h } = A, kw = w * 0.83 + 0.14, kd = d * 0.83 + 0.14;
  for (let f = 0; f < 4; f++) { const g = side(f % 2 ? d : w, f % 2 ? w : d, h, n * 7 + f * 3); g.rotateY(f * Math.PI / 2); g.computeVertexNormals(); G.push(g); }
  const K = carving(), b = 0.2; K.plane([-kw / 2, h, kd / 2], [1, 0, 0], [0, 0, -1], kw, kd, [[kw / 2 - b, kd / 2 - b, kw / 2 + b, kd / 2 + b]]); K.cist(-b, b, -b, b, h, 0.15); G.push(...K.G);
  const M = (x, z, k) => { const t = 0.13 + hash(k, n, 3) * 0.05 - (hash(k, n, 9) > 0.8 ? 0.07 : 0), g = new CylinderGeometry(0.085, 0.13, t, 10, 1).toNonIndexed(), cap = new SphereGeometry(0.085, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed(); for (const q of [g, cap]) q.deleteAttribute('uv'); g.translate(x, h + t / 2 - 0.01, z); cap.scale(1, 0.8, 1); cap.translate(x, h + t - 0.01, z); G.push(g, cap); };
  for (let i = 0; i < 5; i++) { const t = i / 4 * 2 - 1, x = t * (kw / 2 - 0.12), z = t * (kd / 2 - 0.12); M(x, kd / 2 - 0.12, i); M(x, -kd / 2 + 0.12, i + 10); if (i % 4) { M(kw / 2 - 0.12, z, i + 20); M(-kw / 2 + 0.12, z, i + 30); } }
  const g = mergeGeometries(G.map((q) => { const o = q.index ? q.toNonIndexed() : q; return o; })); g.translate(A.x, LEDGE, 0); return g;
}
// the outcrop: a rough shoulder of rock, its top cut level for the altars, the steps at its southern end (+x)
const outcrop = (x, z) => {
  const rough = (fbm(nA, x * 0.55, z * 0.55, 4) - 0.5) * 1.5, ex = x > 0 ? x / 4.6 : -x / 3.6, ez = z > 0 ? z / 2.6 : -z / 3.4, e = Math.max(ex, ez) + (fbm(nB, x * 0.8 + 5, z * 0.8, 2) - 0.5) * 0.3;
  let y = lerp(LEDGE - 0.15 + rough * 0.8 + (z < -1 ? 0.7 : 0), -0.6, sm(0.72, 1.25, e));
  if (x > -2.35 && x < 2.45 && z > -1.15 && z < 1.2) y = LEDGE + (fbm(nB, x * 2, z * 2, 2) - 0.5) * 0.04;
  if (x >= 2.45 && x < 3.95 && z > -0.55 && z < 0.55) y = LEDGE - Math.min(3, Math.floor((x - 2.45) / 0.5) + 1) * 0.28 + (fbm(nB, x * 3, z * 3, 2) - 0.5) * 0.05;
  return y;
};
function rock() {
  const nx = 100, nz = 84, P = [], I = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = -4.8 + i / nx * 10.8, z = -4.6 + j / nz * 8.4; P.push(x, outcrop(x, z), z); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, b + 1, a, b + 1, a + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g.toNonIndexed();
}
function colour(g, stone) {
  const P = g.attributes.position, N = g.attributes.normal, a = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = fbm(nA, (x + z) * 0.9, y * 0.9 + 3, 3); let c = mix3(C.pale, C.tan, sm(0.4, 0.65, q) * 0.8);
    c = mix3(c, C.stain, sm(0.5, 0.72, fbm(nB, (x - z) * 2.4, y * 0.5, 3)) * (stone ? 0.75 : 0.3)); if (N.getY(i) > 0.6 && !stone) c = mix3(c, C.tan, 0.35); if (stone && y > LEDGE + 1.3) c = mix3(c, C.dark, 0.25);
    const l = (stone ? 0.8 : 1) * clamp(0.9 + (fbm(nB, x * 3 + z, y * 3, 2) - 0.5) * 0.4, 0.6, 1.1); a[i * 3] = c[0] * l; a[i * 3 + 1] = c[1] * l; a[i * 3 + 2] = c[2] * l;
  }
  g.setAttribute('color', new Float32BufferAttribute(a, 3)); g.setAttribute('nightL', new Float32BufferAttribute(new Float32Array(P.count * 3), 3)); return g;
}
export function fireAltars(groundY, mat, matT = mat) {
  const p = at(ALTARS.s, ALTARS.n), g = new Group(), base = new Mesh(colour(rock(), false), mat), top = new Mesh(colour(mergeGeometries(ALTARS.list.map(altar)), true), matT);
  for (const m of [base, top]) { m.castShadow = m.receiveShadow = true; g.add(m); }
  g.position.set(p.x, groundY(p.x, p.z), p.z); g.rotation.y = p.r; g.name = 'fire-altars'; return { group: g, floor: base, solid: top };
}
export const build = () => { const o = fireAltars(() => 0, new MeshStandardMaterial({ vertexColors: true, roughness: 0.93 })).group; o.position.set(0, 0, 0); o.rotation.y = 0; const g = new Group(); g.add(o); return g; };
