// The pool in the walled garden south of the terrace (satellite: a rectangle 11.6 x 8.6 m with rounded corners, a pale kerb, dark water): kerb, walls going down into the water, and the water itself, which shows
// its tiled bottom straight below and the sky at a slant.
import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial } from 'three';
import { litMaterial, noiseTex } from './stone.js';

const ring = (hx, hz, r, n = 20) => { const P = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * Math.PI / 2; P.push([sx * (hx - r) + Math.cos(a) * r, sz * (hz - r) + Math.sin(a) * r]); } return P; };
export function gardenPool({ hx = 5.8, hz = 4.3, kerb = 0.5, rise = 0.32, water = 0.14 } = {}) {
  const g = new Group(), o = ring(hx, hz, 1.6), q = ring(hx - kerb, hz - kerb, 1.15), p = [], n = [], N = o.length; g.name = 'garden-pool';
  const quad = (a, b, c, d, m) => { p.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) n.push(...m); };
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, [a, b] = o[i], [c, d] = o[j], [e, f] = q[i], [s, t] = q[j], l = Math.hypot(c - a, d - b) || 1, nx = (d - b) / l, nz = -(c - a) / l;
    quad([a, 0, b], [a, rise, b], [c, rise, d], [c, 0, d], [nx, 0, nz]); quad([a, rise, b], [e, rise, f], [s, rise, t], [c, rise, d], [0, 1, 0]); quad([e, rise, f], [e, water - 0.1, f], [s, water - 0.1, t], [s, rise, t], [-nx, 0, -nz]); }
  const kg = new BufferGeometry(); kg.setAttribute('position', new Float32BufferAttribute(p, 3)); kg.setAttribute('normal', new Float32BufferAttribute(n, 3)); const k = new Mesh(kg, litMaterial({ color: 0xd2ccbe, roughness: 0.8, side: 2 })); k.castShadow = k.receiveShadow = true; g.add(k);
  const wp = []; for (let i = 0; i < N; i++) { const [a, b] = q[i], [c, d] = q[(i + 1) % N]; wp.push(0, water, 0, c, water, d, a, water, b); } const wg = new BufferGeometry(); wg.setAttribute('position', new Float32BufferAttribute(wp, 3)); wg.setAttribute('normal', new Float32BufferAttribute(wp.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const time = { value: 0 }, sky = { value: new Color(0.36, 0.5, 0.68) }, m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.12 });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { nTex: { value: noiseTex() }, gpT: time, gpS: sky }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec2 vQ;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vQ = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec2 vQ; uniform sampler2D nTex; uniform float gpT; uniform vec3 gpS; vec2 gpR; float gpF;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 V = normalize(cameraPosition - vWp); vec4 a = texture2D(nTex, vQ * 0.11 + gpT * vec2(0.004, 0.003)), b = texture2D(nTex, vQ.yx * 0.19 - gpT * vec2(0.003, 0.005)); gpR = (a.rg + b.rg - 1.0) * 0.1; vec3 n9 = normalize(vec3(gpR.x, 1.0, gpR.y)); gpF = 0.02 + 0.98 * pow(1.0 - max(dot(n9, V), 0.0), 5.0);
        // the bottom, 1.2 m down, seen through green water: pale tiles, silt in the corners
        vec2 q = vQ - V.xz / max(V.y, 0.25) * 0.9 + gpR * 1.5, t = abs(fract(q / 0.3) - 0.5); float fw = length(fwidth(q)) / 0.3, j = smoothstep(0.46 - fw, 0.5, max(t.x, t.y)) * (1.0 - smoothstep(0.1, 0.5, fw)), d = 1.2 / max(V.y, 0.25); vec3 bed = vec3(0.3, 0.42, 0.42) * (1.0 - 0.25 * j) * (0.75 + 0.5 * a.b); bed *= smoothstep(-0.5, 0.5, min(${(hx - kerb).toFixed(2)} - abs(q.x), ${(hz - kerb).toFixed(2)} - abs(q.y))) * 0.5 + 0.5;
        diffuseColor.rgb = mix(vec3(0.03, 0.085, 0.075), bed, exp(-0.55 * d)); }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(normalize(vec3(gpR.x, 1.0, gpR.y)), 0.0)).xyz);').replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, gpS, gpF);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'garden-pool'; const w = new Mesh(wg, m); w.name = 'garden-water'; w.receiveShadow = true;
  w.onBeforeRender = (r, scene) => { time.value = performance.now() / 1000; const h = scene.children.find((c) => c.isHemisphereLight); if (h) sky.value.copy(h.color).multiplyScalar(0.62 * Math.min(1, h.intensity)); };
  g.add(w); return g;
}
export const meta = {
  id: 'persepolis-site/garden-pool', name: { fa: 'حوض باغ جنوبی', en: 'The pool of the southern garden' }, kind: 'water', place: 'persepolis-site', made: 'code',
  size: { w: 11.6, d: 8.6, h: 0.32 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 220 },
};
export function build() { return gardenPool(); }
