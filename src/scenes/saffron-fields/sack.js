// A picker's white woven sack slumped on the ground: one bag, its mouth sagging open with a rolled lip, its empty bottom
// lying flat behind, picked flowers inside (photos 03, 08, 09). Plain: no lettering.
import { Group, Mesh, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { U, vnoise } from './shade.js';
import { build as heap } from './heap.js';

export const meta = {
  id: 'saffron-fields/sack', name: { fa: 'گونی گل', en: 'Sack of flowers' }, kind: 'prop', place: 'saffron-fields',
  made: 'code', size: { w: 0.8, d: 0.7, h: 0.43 }, sources: ['NOTES.md'], budget: { tris: 56000 },
};
// The mouth, a sagging loop seen from above and in front (photo 08): x right, y up, z towards whoever looks in. High at the back and
// at its two corners, low in front.
const MOUTH = [[0, 0.135, 0.235], [0.15, 0.15, 0.2], [0.27, 0.225, 0.1], [0.315, 0.335, -0.03], [0.25, 0.375, -0.12], [0.08, 0.4, -0.17], [-0.1, 0.425, -0.18], [-0.25, 0.4, -0.125], [-0.315, 0.32, 0.0], [-0.275, 0.21, 0.12], [-0.15, 0.15, 0.205]];
const spline = (A, B, C, D, s) => A.map((_, i) => 0.5 * (2 * B[i] + (C[i] - A[i]) * s + (2 * A[i] - 5 * B[i] + 4 * C[i] - D[i]) * s * s + (3 * B[i] - A[i] - 3 * C[i] + D[i]) * s ** 3));
const TAIL = [0.44, -0.36];   // where the empty bottom of the sack lies, flat behind
// one line of the cloth at `a` (0..1 round the mouth): from under the sack up the outside, over the rolled lip and down inside
function line(a) {
  const n = MOUTH.length, f = a * n, i = Math.floor(f) % n, m = spline(MOUTH[(i + n - 1) % n], MOUTH[i], MOUTH[(i + 1) % n], MOUTH[(i + 2) % n], f - Math.floor(f)), wob = vnoise(Math.cos(a * 6.283) * 2 + 7, Math.sin(a * 6.283) * 2 + 3, 44) - 0.5;
  m[1] += 0.035 * wob + 0.018 * (vnoise(Math.cos(a * 6.283) * 5 + 7, Math.sin(a * 6.283) * 5 + 3, 50) - 0.5); const l = Math.hypot(m[0], m[2]) || 1, x = m[0] / l, z = m[2] / l, t = Math.hypot(...TAIL), to = Math.acos(Math.max(-1, Math.min(1, (x * TAIL[0] + z * TAIL[1]) / t))), tail = Math.exp(-((to / 0.5) ** 2)), low = m[1];
  const at = (r, y, k = 0) => [x * r + TAIL[0] * tail * k, y, z * r + TAIL[1] * tail * k], roll = 0.0085 + 0.02 * Math.max(-0.3, vnoise(a * 9, 2, 49) - 0.45);
  return [at(0.06, 0.004), at(0.17, 0.004, 0.3), at(0.235, 0.02, 0.72), at(0.255, 0.045 + 0.02 * low, 0.66), at(0.262, 0.03 + 0.32 * low, 0.34), at(l * 0.7 + 0.08, low * 0.74, 0.09), at(l + roll * 0.4, low - 0.03), at(l + roll * 1.6, low - 0.012 - 0.5 * roll), at(l + roll * 0.7, low + 0.004), at(l - roll * 0.2, low), at(l - roll * 0.6, low - 0.03), at(l * 0.86, 0.09 + 0.5 * low), at(l * 0.76, 0.115 + 0.12 * low), at(l * 0.4, 0.13), at(0.002, 0.135)];
}
const CRUMPLE = `float ch(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float cv(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); vec2 e = vec2(0.0, 1.0); return mix(mix(mix(ch(i), ch(i+e.yxx), f.x), mix(ch(i+e.xyx), ch(i+e.yyx), f.x), f.y), mix(mix(ch(i+e.xxy), ch(i+e.yxy), f.x), mix(ch(i+e.xyy), ch(i+e.yyy), f.x), f.y), f.z); }
  float crumple(vec3 p){ p = vec3(0.8 * p.x + 0.6 * p.z + 0.4 * p.y, 0.9 * p.y - 0.4 * p.x, 0.8 * p.z - 0.6 * p.x + 0.2 * p.y); float a = abs(cv(p * vec3(9.0, 6.0, 9.0) + 3.0) - 0.5), b = abs(cv(p * vec3(19.0, 13.0, 19.0) + 9.0) - 0.5), c = abs(cv(p * 41.0) - 0.5); return 0.030 * min(a, 0.22) + 0.014 * min(b, 0.25) + 0.004 * c; }\n`;
export function build({ seed = 3 } = {}) {
  const g = new Group(), N = 120, S = 5, P = [], T = [], ix = [], M = 14 * S;
  const L = Array.from({ length: N }, (_, i) => line(i / N));
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const c = L[i % N], q = Math.min(13, Math.floor(j / S)), p = spline(c[Math.max(0, q - 1)], c[q], c[q + 1], c[Math.min(14, q + 2)], j / S - q), a = (i % N) / N * 6.28318, r = Math.hypot(p[0], p[2]) || 1;
    // soft creases: a few long ones running up from the ground, slanting, and shallow dents
    const out = j < 6.5 * S ? 1 : j < 10 * S ? 0.25 : -0.8, h = 1 - Math.abs(2 * vnoise(Math.cos(a) * 2.6 + p[1] * 3 + 4, Math.sin(a) * 2.6 - p[1] * 2.4 + 8, 45) - 1), k = out * (0.034 * (h ** 4 - 0.25) + 0.036 * (vnoise(p[0] * 7 + 3, p[2] * 7 + p[1] * 6, 46) - 0.5) + 0.006 * (vnoise(p[0] * 26, p[2] * 26 + p[1] * 21, 47) - 0.5)) * Math.min(1, p[1] * 25);
    P.push(p[0] + p[0] / r * k, Math.max(0.003, p[1] + 0.35 * k), p[2] + p[2] / r * k); T.push(i / N * 330, j / S * 17);
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(P, 3)); b.setAttribute('uv', new Float32BufferAttribute(T, 2)); b.setIndex(ix); b.computeVertexNormals();
  const m = new MeshStandardMaterial({ color: '#dfe0e0', roughness: 0.62, side: DoubleSide }); m.name = 'sack'; m.defines = { USE_UV: '' };
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = position;');
    s.uniforms.uSun = U.uSun; s.uniforms.uSunCol = U.uSunCol;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSun, uSunCol; varying vec3 vS;\n' + CRUMPLE).replace('#include <color_fragment>', `#include <color_fragment>
    vec2 wv = abs(fract(vUv) - 0.5); float fine = 1.0 - smoothstep(0.2, 0.7, max(fwidth(vUv.x), fwidth(vUv.y)));   // flat tapes, over and under
    diffuseColor.rgb *= 1.0 - fine * (0.15 * smoothstep(0.36, 0.5, max(wv.x, wv.y)) + 0.07 * mod(floor(vUv.x) + floor(vUv.y), 2.0));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1), h = crumple(vS); vec3 e = vec3(0.002, 0.0, 0.0);
      vec3 gr = (vec3(crumple(vS + e), crumple(vS + e.yxz), crumple(vS + e.yzx)) - h) / e.x; vec3 q = sign(det) * (dot(gr, dFdx(vS)) * r1 + dot(gr, dFdy(vS)) * r2); normal = normalize(abs(det) * normal + clamp(q, -abs(det), abs(det))); }   // stiff cloth: flat facets between sharp little creases`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    vec3 sv = normalize((viewMatrix * vec4(uSun, 0.0)).xyz); reflectedLight.directDiffuse += uSunCol * diffuseColor.rgb * vec3(0.05, 0.052, 0.056) * (0.35 + max(dot(-normal, sv), 0.0));   // thin white cloth lets the sun through`);
  };
  g.add(new Mesh(b, m));
  const h = heap({ seed, count: 190, at: (p, q) => { const a = q * 6.283, r = Math.sqrt(p); return [0.2 * r * Math.sin(a), 0.165 + 0.05 * (1 - p) + 0.03 * (vnoise(r * Math.sin(a) * 3 + 5, r * Math.cos(a) * 3 + 5, 48) - 0.5) - 0.02 * r * Math.cos(a), 0.02 + 0.135 * r * Math.cos(a)]; } }); g.add(h);
  g.traverse((o) => { o.castShadow = true; }); g.userData.update = h.userData.update; return g;
}
