// The Shahdad - Nehbandan road where it crosses the Kaluts: two lanes of sun-bleached asphalt on a low bank, sand blown in
// from its edges, worn white lines. The line is the true one (road-line.js); the paint is estimated (no close photo).
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { road } from './road-line.js';
import { U } from './material.js';

export const meta = {
  id: 'lut-kaluts/road', name: { fa: 'جادهٔ شهداد به نهبندان', en: 'Shahdad - Nehbandan road' }, kind: 'terrain', place: 'lut-kaluts', made: 'code',
  size: { w: 7.4, d: 4400, h: 0.1 }, sources: ['places/lut-kaluts/NOTES.md#the-plan'], budget: { tris: 9000 },
};
function material() {
  const m = new MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aSide; varying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aSide;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vS; uniform vec3 uHaze; uniform float uHazeK, uNight;
      float h2(vec2 p){ p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.3); return fract((p.x + p.y) * p.x); }
      float n2(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.0), f.x), f.y); }`)
      .replace('#include <color_fragment>', `
      { float e = 3.7 - abs(vS.x), d = vFogDepth, aa = clamp(d * 0.002, 0.01, 0.5);
        vec3 c = vec3(0.092, 0.089, 0.086) * (0.82 + 0.3 * n2(vS * vec2(1.3, 0.12)) + 0.22 * (n2(vS * vec2(31.0, 29.0)) - 0.5) * (1.0 - smoothstep(6.0, 25.0, d)));
        c *= 1.0 + 0.16 * exp(-pow(abs(abs(vS.x) - 1.85) - 0.8, 2.0) * 9.0);                                                   // polished by wheels
        float wear = smoothstep(0.25, 0.6, n2(vS * vec2(9.0, 1.7)) * 0.6 + n2(vS * 14.0) * 0.4);
        float line = (1.0 - smoothstep(0.06, 0.06 + aa, abs(e - 0.35))) + (1.0 - smoothstep(0.06, 0.06 + aa, abs(vS.x))) * step(fract(vS.y / 12.0), 0.33);
        c = mix(c, vec3(0.52, 0.51, 0.47), clamp(line, 0.0, 1.0) * (0.3 + 0.6 * wear) * 0.8);
        float sand = smoothstep(0.62, 0.0, e + (n2(vS * vec2(1.1, 0.35)) - 0.5) * 1.1 + (n2(vS * vec2(5.0, 2.0)) - 0.5) * 0.4);
        c = mix(c, vec3(0.31, 0.225, 0.165), max(sand, 0.16 * n2(vS * vec2(0.6, 0.05)))); c = mix(c, vec3(dot(c, vec3(0.33))), 0.4 * uNight); diffuseColor.rgb = c; }`)
      .replace('#include <fog_fragment>', `
      #ifdef USE_FOG
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, 1.0 - exp(-uHazeK * vFogDepth));
      #endif`);
  };
  m.customProgramCacheKey = () => 'lut-road'; return m;
}
export function makeRoad(level = road.level) {
  const pos = [], sd = [], ix = [], n = Math.floor(road.len / 8), X = [-3.95, -3.6, 0, 3.6, 3.95], Y = [-0.12, 0.05, 0.12, 0.05, -0.12];
  for (let i = 0; i <= n; i++) { const s = road.len * i / n, p = road.point(s), a = road.point(Math.max(0, s - 14)), b = road.point(Math.min(road.len, s + 14)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, y = level(s);
    for (let k = 0; k < 5; k++) { pos.push(p[0] + nx * X[k], y + Y[k], p[1] + nz * X[k]); sd.push(X[k], s); } }
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 1, c = a + 5, d = c + 1; ix.push(a, b, c, b, d, c); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aSide', new Float32BufferAttribute(sd, 2)); g.setIndex(ix); g.computeVertexNormals();
  if (g.attributes.normal.getY(2) < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.setIndex(ix); g.computeVertexNormals(); }
  const m = new Mesh(g, material()); m.name = 'road'; m.receiveShadow = true; return m;
}
export function build() { const m = makeRoad(() => 0), p = road.point(2000); m.position.set(-p[0], 0, -p[1]); return m; }
