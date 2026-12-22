// The asphalt road that bends past the enclosure's north side, 7 m wide with gravel shoulders, its faded lines, and the poles of the
// power line beside it (photo o11; line from the satellite view).
import { Mesh, Group, BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial } from 'three';
import { ROAD_LINE, POLES, along, lengthOf } from './plan.js';
import { height } from './heights.js';
import { Boxes } from './boxes.js';
import { landMaterial } from './shade.js';

export const meta = {
  id: 'radkan-tower/road', name: { fa: 'جاده و تیرهای برق', en: 'Road and power line' }, kind: 'terrain', place: 'radkan-tower', made: 'code',
  size: { w: 950, d: 866, h: 20 }, sources: ['places/radkan-tower/SOURCES.md', 'photo o11'], budget: { tris: 6000 },
};
export function build() {
  const g = new Group(); g.name = 'road'; const L = lengthOf(ROAD_LINE), n = Math.round(L / 6), P = [], U = [], N = [], I = [], X = [-5.4, -3.5, 0, 3.5, 5.4];
  for (let i = 0; i <= n; i++) { const s = L * i / n, a = along(ROAD_LINE, Math.max(0, s - 7)), b = along(ROAD_LINE, s), c = along(ROAD_LINE, Math.min(L, s + 7)), x = (a[0] + b[0] * 2 + c[0]) / 4, z = (a[1] + b[1] * 2 + c[1]) / 4, dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz), y = height(x, z);
    X.forEach((o, k) => { P.push(x - dz / l * o, y + (Math.abs(o) > 4 ? 0.02 : 0.16) + (o === 0 ? 0.04 : 0), z + dx / l * o); U.push(o, s); N.push(0, 1, 0); if (i && k < 4) { const q = i * 5 + k; I.push(q - 5, q - 4, q, q - 4, q + 1, q); } }); }
  const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(P, 3)); b.setAttribute('uv', new Float32BufferAttribute(U, 2)); b.setAttribute('normal', new Float32BufferAttribute(N, 3)); b.setIndex(I);
  const m = landMaterial({ key: 'road', wrap: 0.05, vpars: 'varying vec2 vW;', vert: 'vW = uv;', pars: 'varying vec2 vW;',
    color: `{ float x = abs(vW.x); vec4 n = texture2D(uNoise, vP.xz * 0.21), f = texture2D(uNoise, vP.xz * 0.013); vec3 c = vec3(0.135, 0.132, 0.128) * (0.82 + 0.26 * n.a + 0.24 * f.g); c *= 1.0 + 0.12 * smoothstep(0.7, 0.0, abs(x - 1.75));
      vec3 sh = vec3(0.34, 0.275, 0.2) * (0.72 + 0.5 * n.g); c = mix(c, sh, smoothstep(3.3, 3.55, x + (n.r - 0.5) * 0.3));
      float w = fwidth(vW.x), ln = max(smoothstep(0.07 + w, 0.07, abs(x - 3.12)), smoothstep(0.06 + w, 0.06, x) * step(0.6, fract(vW.y / 9.0))); c = mix(c, vec3(0.5), ln * 0.55 * smoothstep(0.25, 0.6, n.b)); diffuseColor.rgb = c; }` });
  const o = new Mesh(b, m); o.name = 'road'; o.receiveShadow = true; o.matrixAutoUpdate = false; g.add(o);
  const B = new Boxes(), W = []; let last = null;
  for (const [x, z, a] of POLES) { const y = height(x, z), C = Math.cos(a), S = -Math.sin(a); B.tube([x, y - 0.3, z], [x, y + 8.4, z], 0.12, 0.075, 0x6b5445, 6); B.tube([x - C * 0.8, y + 8.0, z - S * 0.8], [x + C * 0.8, y + 8.0, z + S * 0.8], 0.045, 0.045, 0x5d5148, 4); const E = [-0.7, 0, 0.7].map((o_) => [x + C * o_, y + 8.2, z + S * o_]); for (const e of E) B.tube([e[0], e[1] - 0.15, e[2]], [e[0], e[1] + 0.05, e[2]], 0.035, 0.03, 0xb9b2a4, 4);
    if (last) E.forEach((e, k) => { const q = last[k]; for (let j = 0; j < 8; j++) for (const t of [j / 8, (j + 1) / 8]) W.push(q[0] + (e[0] - q[0]) * t, q[1] + (e[1] - q[1]) * t - 4 * 0.75 * t * (1 - t), q[2] + (e[2] - q[2]) * t); }); last = E; }
  const p = new Mesh(B.geometry(), landMaterial({ key: 'paint', wrap: 0.02 }, { vertexColors: true })); p.name = 'poles'; p.castShadow = false; p.matrixAutoUpdate = false; g.add(p);
  const wg = new BufferGeometry(); wg.setAttribute('position', new Float32BufferAttribute(W, 3)); const w = new LineSegments(wg, new LineBasicMaterial({ color: 0x3a3632, transparent: true, opacity: 0.55 })); w.name = 'wires'; w.matrixAutoUpdate = false; g.add(w);
  g.userData.applyColors = (col, night) => { w.material.color.copy(col.sky3).multiplyScalar(0.28); w.material.opacity = 0.55 * (1 - 0.6 * night); }; return g;
}
