// Still water in the dark: clear and yellow-brown under a lamp, so that the plastered sides are seen going down in it, and a mirror at a low angle. What it
// mirrors is worked out for each basin from its own walls (a box, or a rounded tank), and far off the one bright thing in the dark: the cave's mouth.
import { BufferAttribute, BufferGeometry, Mesh, MeshLambertMaterial } from 'three';
import { LIGHT_GLSL } from './light.js';
import { shared } from './shared.js';
export const meta = {
  id: 'shapur-cave/cave-water', name: { fa: 'آب آرام آب‌انبارها', en: 'Still water of the cisterns' }, kind: 'water', place: 'shapur-cave', made: 'code',
  size: { w: 4, d: 2, h: 1 }, sources: ['places/shapur-cave/NOTES.md#cisterns-built'], budget: { tris: 400 },
};
const made = new WeakMap();
function material(ctx) {
  const { light } = shared(ctx); if (made.has(light)) return made.get(light);
  const m = new MeshLambertMaterial({ transparent: true, depthWrite: false }); m.userData.caveLit = light; m.name = 'cave-water'; made.set(light, m);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, light.U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aIn, aOf; varying vec4 vIn, vOf; varying vec3 vCp; uniform mat4 cToCave;').replace('#include <project_vertex>', '#include <project_vertex>\nvIn = aIn; vOf = aOf; vCp = (cToCave * modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vIn, vOf; varying vec3 vCp;\n' + LIGHT_GLSL).replace('#include <lights_fragment_end>', /* glsl */`#include <lights_fragment_end>
      { // vIn: place in the basin (across, along) and its half sizes; vOf: which way "across" points (x, z), the rim over the water, the depth (negative: a rounded tank)
        vec3 P = vCp, V = normalize(cEye - P), N = normalize(vec3(0.0012 * sin(P.x * 9.0 + P.z * 4.0), 1.0, 0.0012 * sin(P.z * 11.0 - P.x * 3.0))), R = reflect(-V, N); R.y = max(R.y, 0.004);
        float f = 0.05 + 0.95 * pow(1.0 - max(0.0, dot(V, N)), 4.0), depth = abs(vOf.w), way = depth / sqrt(1.0 - (1.0 - V.y * V.y) / 1.77), murk = 1.0 - exp(-1.25 * way);
        vec2 e = vOf.xy, d = vec2(dot(R.xz, e), dot(R.xz, vec2(e.y, -e.x))), p = vIn.xy, h = vIn.zw; float t;
        if (vOf.w > 0.0) { vec2 q = (h - p * sign(d)) / (abs(d) + 1e-5); t = min(q.x, q.y); }
        else { vec2 a = d / h, b = p / h; float A = dot(a, a) + 1e-6, Bq = dot(a, b), Cq = dot(b, b) - 1.0; t = (-Bq + sqrt(max(0.0, Bq * Bq - A * Cq))) / A; }
        vec3 q = P + R * t, n = -normalize(vec3(R.x, 0.0, R.z)); float over = smoothstep(-0.02, 0.02, q.y - P.y - vOf.z - 0.02 * sin(q.x * 7.0 + q.z * 5.0)), stain = 0.8 + 0.2 * sin(q.x * 5.3 + q.z * 3.1 + 2.0 * sin(q.y * 9.0));
        vec3 wall = vec3(0.42, 0.43, 0.35) * stain * (cProbe(q + n * 0.3, n) + cTorchAt(q, n)), r1 = P + R * 5.0, dark = vec3(0.17, 0.145, 0.12) * (cProbe(r1, -R) + cTorchAt(r1, -R));
        float s1 = (-50.0 - P.z) / max(R.z, 1e-3), s2 = (-5.0 - 0.16 * (P.x - 9.0) - P.z) / max(R.z + 0.16 * R.x, 1e-3); vec3 m1 = P + R * s1, m2 = P + R * s2; float mu = abs(m2.x - 8.6) / 19.0;      // through the passage and out of the mouth?
        float sky = step(0.05, R.z) * smoothstep(-11.6, -9.6, m1.x) * smoothstep(6.0, 4.0, m1.x) * smoothstep(0.8, -1.0, m1.y) * step(mu, 1.0) * smoothstep(0.2, -0.2, m2.y - 11.6 * pow(max(0.0, 1.0 - pow(mu, 2.5)), 0.55));
        vec3 mir = mix(wall, dark + sky * cDay * 0.22, over) + cTorch * vec3(1.0, 0.86, 0.66) * 1.2 * pow(max(0.0, dot(R, V)), 1400.0) / max(f, 0.05);
        vec3 body = vec3(0.036, 0.027, 0.012) * (cProbe(P + vec3(0.0, 0.3, 0.0), vec3(0.0, 1.0, 0.0)) + cTorchAt(P, vec3(0.0, 1.0, 0.0)));
        float a = 1.0 - (1.0 - murk) * (1.0 - f); reflectedLight.directDiffuse = vec3(0.0); reflectedLight.indirectDiffuse = (body * murk * (1.0 - f) + mir * f) / max(a, 1e-3); diffuseColor.a = a; }`);
  };
  m.customProgramCacheKey = () => 'cave-water-2'; return m;
}
// outline: [across, along] pairs round the basin (convex); at(u, w) -> [x, z]; e: the direction of `across`; half: half sizes; rim: height of the wall over the water
export function build(ctx, { outline, at, e, half, y, rim, depth, round = false } = { outline: [[-2, -1], [2, -1], [2, 1], [-2, 1]], at: (u, w) => [u, w], e: [1, 0], half: [2, 1], y: 0, rim: 0.3, depth: 0.7 }) {
  const n = outline.length, P = [], A = [], O = [], I = []; for (const [u, w] of [[0, 0], ...outline]) { const [x, z] = at(u, w); P.push(x, y, z); A.push(u, w, ...half); O.push(...e, rim, round ? -depth : depth); }
  const [a, b, c] = [0, 3, 6].map((k) => [P[k], P[k + 2]]), up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0; for (let i = 0; i < n; i++) { const p = 1 + i, q = 1 + (i + 1) % n; I.push(0, up ? p : q, up ? q : p); }
  const g = new BufferGeometry(); for (const [k, v, s] of [['position', P, 3], ['aIn', A, 4], ['aOf', O, 4]]) g.setAttribute(k, new BufferAttribute(new Float32Array(v), s)); g.setIndex(I); g.computeVertexNormals();
  const m = new Mesh(g, material(ctx)); m.name = 'water'; m.userData.noCollide = true; return m;
}
