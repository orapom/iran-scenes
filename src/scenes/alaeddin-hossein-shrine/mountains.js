// The valley's floor and the bare mountains round Shiraz (seen from the square on v-209IE-90, from the air on v-vwb408k-105.2), from elevation data: SRTM 1 arc-second, public domain (make-mountains.mjs). They lie 4 to 30 km
// away, farther than the camera draws: every point is brought nearer along its own line of sight and lowered in proportion, so that from the shrine each summit stands at its true bearing and height above the horizon.
import { Box3, BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial, Sphere, Vector3 } from 'three';
import { NORTH } from './plan.js';
import { GRID, HEIGHTS } from './mountains-data.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/mountains', name: { fa: 'کوه‌های گرد شیراز', en: 'The mountains round Shiraz' },
  kind: 'terrain', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 17000, d: 17000, h: 900 },
  sources: ['SRTM 1 arc-second, tile N29E052 (SOURCES.md)', 'reference photos v-209IE-90, v-vwb408k-105.2 (SOURCES.md)'], budget: { tris: 36000 },
};
const PIECES = 12;   // the ring in pieces of 30 degrees, so that only those before the eye are drawn (30 Dec 2026: all 36,000 triangles at every picture till then)
const near = (d) => (d < 2000 ? d : 2000 + (d - 2000) * 6200 / 28000);
export function build() {
  const { a: A, r: R, r0, r1 } = GRID, b = Uint8Array.from(atob(HEIGHTS), (c) => c.charCodeAt(0)), H = new Int16Array(b.buffer), P = [], N = [], I = Array.from({ length: PIECES }, () => []), F = [], T = NORTH * Math.PI / 180, D = (j) => r0 * Math.pow(r1 / r0, j / (R - 1)), h = (i, j) => H[Math.min(R - 1, Math.max(0, j)) * A + ((i % A) + A) % A];
  for (let j = 0; j < R; j++) { const d = D(j), n = near(d), blend = Math.min(1, Math.max(0, (d - 1700) / 900)); for (let i = 0; i < A; i++) {
    const t = i / A * 2 * Math.PI - T, y = h(i, j) * blend, s = Math.sin(t), c = -Math.cos(t), dr = (h(i, j + 1) - h(i, j - 1)) / (D(Math.min(R - 1, j + 1)) - D(Math.max(0, j - 1))), dt = (h(i + 1, j) - h(i - 1, j)) / (d * 4 * Math.PI / A), nx = -dr * s - dt * -c, nz = -dr * c - dt * s, l = Math.hypot(nx, 1, nz);
    P.push(s * n, -1.2 + y * n / d, c * n); N.push(nx / l, 1 / l, nz / l); F.push(d / 1000, y); } }
  for (let j = 0; j < R - 1; j++) for (let i = 0; i < A; i++) { const p = j * A + i, q = j * A + (i + 1) % A, u = p + A, v = q + A; I[Math.floor(i * PIECES / A)].push(p, q, u, q, v, u); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('aF', new Float32BufferAttribute(F, 2));
  const m = new MeshLambertMaterial({ color: '#ffffff', fog: false }), haze = { value: new Color('#b9c6d4') };
  m.onBeforeCompile = (sh) => { sh.uniforms.uHaze = haze; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aF; varying vec2 vF; varying vec3 vN0, vP0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = aF; vN0 = normal; vP0 = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uHaze; varying vec2 vF; varying vec3 vN0, vP0;
      float mh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float mn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mh(i), mh(i + vec2(1, 0)), f.x), mix(mh(i + vec2(0, 1)), mh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float st = 1.0 - normalize(vN0).y, hill = smoothstep(0.004, 0.05, st + 0.00006 * max(0.0, vF.y - 120.0)); vec2 p = vP0.xz / 90.0; float n1 = mn(p), n2 = mn(p * 4.3), n3 = mn(vec2(atan(vP0.x, vP0.z) * 170.0, vF.y / 55.0));
        vec3 town = mix(vec3(0.42, 0.4, 0.37), vec3(0.19, 0.22, 0.17), smoothstep(0.52, 0.78, n2)) * (0.8 + 0.4 * n1), rock = mix(vec3(0.42, 0.355, 0.285), vec3(0.54, 0.475, 0.4), n1) * (0.4 + 0.34 * n3 + 0.22 * n2); diffuseColor.rgb = mix(town, rock, hill); }`)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uHaze, 1.0 - exp(-vF.x / 24.0) * (1.0 - 0.25 * exp(-max(0.0, vF.y) / 160.0)));\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'alaeddin-mountains'; const G = new Group(); G.name = 'mountains'; for (const L of I) { const q = new BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(L); const b = q.boundingBox = new Box3(), v = new Vector3(); for (const i of L) b.expandByPoint(v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); q.boundingSphere = b.getBoundingSphere(new Sphere()); q.userData.boxes = [b.clone()];
    const o = new Mesh(q, m); o.userData.noCollide = true; o.onBeforeRender = (r, scene) => { if (scene.fog) haze.value.copy(scene.fog.color); }; G.add(o); } return G;
}
