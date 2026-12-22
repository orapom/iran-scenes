// The plain from the enclosure's wall out to 2 km: its true (almost level) ground, the fields as they lie on the satellite view within
// 600 m, beyond them strips of the same size and direction made by rule. Colours follow the season.
import { Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { RINGS, BEARINGS as N, height } from './heights.js';
import { WALL, FIELD_HALF, inPoly, toLine } from './plan.js';
import { landMaterial } from './shade.js';
import { fieldMap } from './field-map.js';

export const meta = {
  id: 'radkan-tower/plain', name: { fa: 'دشت و کشتزارهای گرد برج', en: 'Plain and fields round the tower' }, kind: 'terrain', place: 'radkan-tower', made: 'code',
  size: { w: 3920, d: 3920, h: 40 }, sources: ['places/radkan-tower/SOURCES.md', 'photos c04, c05, c12, c44, o11'], budget: { tris: 90000 },
};
export const JOIN = RINGS.findIndex((r) => r > 1900);
// the colour of tilled land by its three shares; used by the near and the far ground
export const FIELD_GLSL = `vec3 fieldCol(vec3 k, vec4 n, vec4 f){
    float g = clamp(k.r * 1.1, 0.0, 1.0);
    vec3 tan_ = vec3(0.36, 0.262, 0.172), dark = vec3(0.17, 0.122, 0.082), pale = mix(vec3(0.37, 0.295, 0.205), vec3(0.47, 0.37, 0.235), uDry), crop = mix(mix(vec3(0.225, 0.19, 0.11), vec3(0.46, 0.35, 0.16), uDry * uDry), vec3(0.066, 0.112, 0.032), smoothstep(0.05, 0.75, uGreen + 0.22 * (n.g - 0.4)));
    vec3 c = mix(tan_, dark, clamp(k.g * 1.2, 0.0, 1.0)); c = mix(c, pale, clamp(k.b * 1.25, 0.0, 1.0)); c = mix(c, crop, g);
    c = mix(c, vec3(0.09, 0.14, 0.035), uGreen * 0.45 * k.b * smoothstep(0.45, 0.7, f.g));
    return c * (0.76 + 0.3 * n.b + 0.2 * f.r); }
  // fields made by rule: long strips across a slowly turning direction
  vec3 madeFields(vec2 p, out float edge){ float turn = (texture2D(uNoise, p * 0.00006).r - 0.5) * 1.6 + 0.52; float z = floor(texture2D(uNoise, p * 0.00011 + 0.3).g * 5.0); turn += z * 0.33; float C = cos(turn), S = sin(turn); vec2 q = vec2(p.x * C + p.y * S, p.y * C - p.x * S) / vec2(58.0, 230.0); q.y += floor(q.x) * 0.37; vec2 i = floor(q), u = fract(q);
    float h = fract(sin(dot(i, vec2(12.9898, 78.233)) + z * 3.7) * 43758.5453), h2 = fract(h * 57.31); edge = min(min(u.x, 1.0 - u.x) * 58.0, min(u.y, 1.0 - u.y) * 230.0);
    return h < 0.27 ? vec3(0.85, 0.15, 0.05) : h < 0.42 ? vec3(0.4, 0.35, 0.2) : h < 0.53 ? vec3(0.1, 0.75, 0.05) : h < 0.72 ? vec3(0.04, 0.1, 0.15) : vec3(0.05, 0.12, 0.75 + 0.2 * h2); }`;
export function build() {
  const rs = [36, 50, 56, 60, 64, 68, 72, 77, 83, 90, 98, 107, 117, 128, 141, 155, 171, 189, 208, 229, 252, 277, 305, 336, 370, 407, 448, 493, 542, 596, 656, 722, 795, 875, 963, 1060, 1167, 1284, 1413, 1555, 1700, RINGS[JOIN]];
  const p = [], n = [], id = [], M = rs.length, y = new Float32Array(M * N);
  rs.forEach((r, i) => { for (let j = 0; j < N; j++) { const a = j / N * 2 * Math.PI, x = Math.sin(a) * r, z = -Math.cos(a) * r; let h = height(x, z); if (r < 86) h = inPoly(WALL, x, z) && toLine([...WALL, WALL[0]], x, z) > 0.4 ? -0.3 : -0.012; y[i * N + j] = h; p.push(x, h, z); } });
  for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) {
    const r = rs[i], a = j / N * 2 * Math.PI, dr = i && i < M - 1 && r > 92 ? (y[(i + 1) * N + j] - y[(i - 1) * N + j]) / (rs[i + 1] - rs[i - 1]) : 0, da = r > 92 ? (y[i * N + (j + 1) % N] - y[i * N + (j + N - 1) % N]) / (4 * Math.PI / N * r) : 0, s = Math.sin(a), c = Math.cos(a);
    n.push(-(dr * s + da * c), 1, dr * c - da * s); if (i < M - 1) { const k = i * N + j, q = i * N + (j + 1) % N; id.push(k, q, k + N, q, q + N, k + N); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setIndex(id); g.normalizeNormals();
  const m = landMaterial({ key: 'plain', wrap: 0.035, uniforms: { uField: { value: fieldMap() } }, pars: `uniform sampler2D uField; vec3 gB;\n${FIELD_GLSL}`,
    color: `{ vec2 p = vP.xz; float d = distance(p, cameraPosition.xz); vec4 n = texture2D(uNoise, p * 0.0043), f = texture2D(uNoise, p * 0.057), q = texture2D(uNoise, p * 0.61), w = texture2D(uNoise, p * 0.137 + 0.21);
      float edge, A = ${FIELD_HALF.toFixed(1)}; vec3 far = madeFields(p, edge); vec3 k = mix(texture2D(uField, p / (2.0 * A) + 0.5).rgb, far, smoothstep(A - 24.0, A - 4.0, max(abs(p.x), abs(p.y)) + (n.r - 0.5) * 20.0));
      if (max(abs(p.x), abs(p.y)) > A - 10.0) k = mix(k, vec3(0.1, 0.2, 0.5), smoothstep(2.0, 0.6, edge) * (1.0 - smoothstep(400.0, 1500.0, d)));
      vec3 c = fieldCol(k, n, f); float close = 1.0 - smoothstep(12.0, 48.0, d); c *= 0.84 + 0.16 * mix(0.5, mix(q.a, q.g, 0.5), close) + 0.2 * mix(0.5, w.a * 0.6 + w.b * 0.4, 1.0 - smoothstep(120.0, 420.0, d));
      diffuseColor.rgb = c; vec2 b = (texture2D(uNoise, p * 0.61 + 0.01).ga - q.ga) * close; gB = vec3(b.x * 2.4, 0.0, b.y * 2.4); }`,
    normal: 'normal = normalize(normal + (viewMatrix * vec4(gB, 0.0)).xyz);' });
  const o = new Mesh(g, m); o.name = 'plain'; o.receiveShadow = true; o.matrixAutoUpdate = false; return o;
}
