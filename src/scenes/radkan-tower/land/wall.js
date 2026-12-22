// The low wall on the enclosure's west and south sides, 1.9 m high: plain buff brick on a rough stone footing, a flat top that steps up
// a course or two from one length to the next (photos c04, o03, o08, c13).
import { Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { MUD_WALL } from './plan.js';
import { landMaterial } from './shade.js';
import { noise2 } from '../../../tex.js';

export const meta = {
  id: 'radkan-tower/wall', name: { fa: 'دیوار آجری محوطه', en: 'Brick wall of the enclosure' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 80, d: 129, h: 2 }, sources: ['places/radkan-tower/NOTES.md#the-enclosure', 'photos o08, o03, c04, c13'], budget: { tris: 9000 },
};
export const WALL_H = 1.9, WALL_T = 0.42;
export function build() {
  const pts = [], L = MUD_WALL, no = noise2(4, 128); let s = 0;
  for (let i = 1; i < L.length; i++) { const n = Math.ceil(Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]) / 0.55); for (let k = i === 1 ? 0 : 1; k <= n; k++) pts.push([L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k / n, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k / n]); }
  // a section: out along the outer face, over the rounded top, down the inner
  const SEC = [[-0.56, -0.1, -1, 0], [-0.55, 0.32, -1, 0.1], [-0.43, 0.35, -1, 0.1], [-0.42, 1.8, -1, 0], [-0.47, 1.81, -1, 0.05], [-0.47, 1.9, -1, 0.05], [-0.46, 1.905, 0, 1], [0.46, 1.905, 0, 1], [0.47, 1.9, 1, 0.05], [0.47, 1.81, 1, 0.05], [0.42, 1.8, 1, 0], [0.43, 0.35, 1, 0.1], [0.55, 0.32, 1, 0.1], [0.56, -0.1, 1, 0]], P = [], N = [], U = [], I = [], w = SEC.length;
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = dz / l, nz = -dx / l; if (i) s += Math.hypot(p[0] - a[0], p[1] - a[1]);
    SEC.forEach(([o, y, no_, ny], k) => { const j = (no(s * 0.8 + 3, k * 1.7) - 0.5), up = y > 1.5 ? (Math.floor(no(Math.floor(s / 12.5) + 0.01, 9) * 3) - 1) * 0.085 + (no(s * 1.3, 4) - 0.5) * 0.015 : 0, off = o * WALL_T + (y < 0.4 ? j * 0.12 : j * 0.012); P.push(p[0] + nx * off, y + up, p[1] + nz * off); const m = Math.hypot(no_, ny); N.push(nx * no_ / m, ny / m, nz * no_ / m); U.push(s, y); if (i && k < w - 1) { const q = i * w + k; I.push(q - w, q, q - w + 1, q, q + 1, q - w + 1); } }); });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I);
  const m = landMaterial({ key: 'wall', wrap: 0.02, vpars: 'varying vec2 vW;', vert: 'vW = uv;', pars: 'varying vec2 vW; vec2 gB;',
    color: `{ vec4 a = texture2D(uNoise, vW * vec2(0.09, 0.21)), b = texture2D(uNoise, vW * vec2(0.8, 0.9)), s = texture2D(uNoise, vec2(vW.x * 0.7, vW.y * 0.06)), c2 = texture2D(uNoise, vW * 2.7);
      float row = floor(vW.y / 0.07), fr = fract(vW.y / 0.07), u = vW.x / 0.235 + 0.5 * mod(row, 2.0), fc = fract(u), h = fract(sin(dot(vec2(floor(u), row), vec2(12.98, 78.23))) * 43758.5), px = fwidth(vW.y) / 0.07;
      vec3 c = mix(vec3(0.33, 0.215, 0.125), vec3(0.45, 0.32, 0.2), a.g * 0.5 + h * 0.5); c *= 0.8 + 0.2 * b.r + 0.18 * c2.a; float mortar = max(smoothstep(0.16, 0.08, fr), smoothstep(0.05, 0.02, fc)); c = mix(c, vec3(0.4, 0.33, 0.25), mortar * 0.6 * (1.0 - smoothstep(0.5, 1.4, px)));
      if (vW.y < 0.33) c = vec3(0.3, 0.26, 0.21) * (0.5 + 0.9 * c2.a); c *= 1.0 - 0.2 * smoothstep(0.5, 0.75, s.b) * smoothstep(0.3, 1.7, vW.y); c *= 0.78 + 0.22 * smoothstep(0.1, 0.7, vW.y + (b.g - 0.5) * 0.4);
      diffuseColor.rgb = c; gB = (texture2D(uNoise, vW * vec2(0.8, 0.9) + 0.012).ra - vec2(b.r, b.a)) * 0.3; }`,
    normal: 'normal = normalize(normal + vec3(gB, 0.0) * 1.3);' }, { side: 2 });
  const o = new Mesh(g, m); o.name = 'brick wall'; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; return o;
}
