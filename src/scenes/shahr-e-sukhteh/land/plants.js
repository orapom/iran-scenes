// What grows here: grey-green saltbush tufts scattered on the mound, tamarisk bushes on the plain's edge and along the
// washes (photos c2016-01, -04; the dots on the satellite image), and the few trees of the orchard by the road.
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshLambertMaterial, Object3D } from 'three';
import { bounced } from './light.js';
import { rng, noise2 } from '../../../tex.js';
import { WAYS } from '../plan/ways.js';
export const meta = { id: 'shahr-e-sukhteh/saltbush', name: { fa: 'شور و گز', en: 'Saltbush and tamarisk' }, kind: 'plant', place: 'shahr-e-sukhteh', made: 'code', size: { w: 1, d: 1, h: 0.6 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#plants'], budget: { tris: 700 } };
export const WIND = { value: 0 };
export function bush(kind, n) {   // thin tapering twigs from the root, each with short side twigs or feathery tips
  const r = rng(kind === 'gaz' ? 91 : 17), P = [], Nn = [], C = [], c0 = new Color(kind === 'gaz' ? '#5a4a38' : '#54452f'), c1 = new Color(kind === 'gaz' ? '#6f7d55' : '#7f7f58'), c = new Color();
  const twig = (a, b, w, t0, t1) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[2]) || 1, sx = -d[2] / l * w, sz = d[0] / l * w; P.push(a[0] - sx, a[1], a[2] - sz, a[0] + sx, a[1], a[2] + sz, b[0], b[1], b[2]); for (const t of [t0, t0, t1]) { c.copy(c0).lerp(c1, t).multiplyScalar(0.75 + 0.5 * t); C.push(c.r, c.g, c.b); } const y = 0.75, k = 0.66; for (let i = 0; i < 3; i++) Nn.push(d[0] / (l + 0.2) * k, y, d[2] / (l + 0.2) * k); };
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, e = kind === 'gaz' ? 0.5 + r() * 0.9 : 0.25 + r() * 1.1, L = 0.45 + r() * 0.6, dir = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], o = [Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05], m = dir.map((v, k) => o[k] + v * L * 0.5), t = dir.map((v, k) => o[k] + v * L + (k === 1 ? -0.05 * L : 0)); twig(o, m, 0.014, 0, 0.3); 
    for (let k = 0; k < 6; k++) { const s = 0.3 + r() * 0.7, p = m.map((v, q) => v + (t[q] - v) * s), b = a + (r() - 0.5) * 2.2; twig(p, [p[0] + Math.cos(b) * 0.2 * (0.5 + r()), p[1] + 0.05 + r() * 0.17, p[2] + Math.sin(b) * 0.2 * (0.5 + r())], kind === 'gaz' ? 0.03 : 0.022, 0.45 + r() * 0.3, 1); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g;
}
export function leafMaterial() {
  const m = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  m.onBeforeCompile = (s) => { s.uniforms.uT = WIND; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      { float p = instanceMatrix[3].x + instanceMatrix[3].z; transformed.xz += (sin(uT * 2.3 + p) + 0.5 * sin(uT * 5.1 + p * 3.0)) * 0.03 * position.y * position.y; }
    #endif`).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>').replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };   // lit the same from both sides
  return bounced(m);
}
export function plants(G) {
  const r = rng(505), n = noise2(12, 64), A = new Group(), mat = leafMaterial(), o = new Object3D(), free = (x, z) => !G.fields.some((f) => x > f.x0 + 4 && z > f.z0 + 4 && x < f.x1 - 4 && z < f.z1 - 4); A.name = 'plants';
  const put = (geo, L, far) => { const m = new InstancedMesh(geo, mat, L.length), c = new Color(); L.forEach(([x, z, s], i) => { o.position.set(x, G.height(x, z) - 0.03, z); o.rotation.set(0, i * 2.4, 0); o.scale.set(s, s * (0.7 + (i % 5) * 0.12), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL(0.11 + (i % 7) * 0.012, 0.12, 0.72 + (i % 4) * 0.09)); }); m.computeBoundingSphere(); m.castShadow = !far; A.add(m); };
  const near = [], mid = [], gaz = [];
  for (let i = 0; i < 9000 && near.length < 420; i++) { const x = -350 + r() * 1200, z = -850 + r() * 1100; if (n(x * 0.02, z * 0.02) > 0.56 && free(x, z)) near.push([x, z, 0.35 + r() * 0.6]); }
  for (const [x, z, s] of [[271.5, -447.6, 0.5], [246, -449, 0.62], [281, -461, 0.55], [226, -447, 0.7], [290, -452, 0.6]]) near.push([x, z, s]);
  for (let i = 0; i < 9000 && gaz.length < 700; i++) { const x = -1900 + r() * 1750, z = -1750 + r() * 1300; if (z < -600 - (x + 150) * -0.15 && n(x * 0.012 + 9, z * 0.012) > 0.47) gaz.push([x, z, 1.3 + r() * 2.6]); }
  for (let i = 0; i < 9000 && mid.length < 260; i++) { const x = 560 + r() * 900, z = -900 + r() * 2000; if (x > 860 - z * 0.05 && n(x * 0.02 + 4, z * 0.02) > 0.55) mid.push([x, z, 0.9 + r() * 1.6]); }
  if (WAYS.orchard) for (let i = 0; i < 90; i++) { const a = WAYS.orchard[0], b = WAYS.orchard[2], t = r(), u = r(); gaz.push([a[0] + (b[0] - a[0]) * t + u * 20, a[1] + (b[1] - a[1]) * t + u * 10, 2.2 + r() * 1.6]); }
  put(bush('shur', 26), near); put(bush('gaz', 34), gaz, true); put(bush('gaz', 20), mid, true); return A;
}
export function build() { return new Mesh(bush('shur', 26), leafMaterial()); }
