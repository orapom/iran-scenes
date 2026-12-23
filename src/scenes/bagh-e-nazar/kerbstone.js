// A kerb cast in lengths and painted many times (commons-28, -30, spring-00): edges rounded by 2 to 3 cm and broken away here and there, the lengths a
// little out of line and height, joints of 1 to 2 cm filled with dirt. The paint has come off in flakes, most along the edges and near the ground: under it
// an older coat, under that grey concrete. `stone` lays one length into a mould, `kerbPaint` is what all of them are painted with.
import { Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould, rgb } from './geom.js';

export const meta = {
  id: 'bagh-e-nazar/kerbstone', name: { fa: 'جدول رنگ‌خورده', en: 'Painted kerbstone' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.4, d: 0.2, h: 0.32 }, sources: ['places/bagh-e-nazar/NOTES.md#kerbs'], budget: { tris: 1500 },
};
// line(t): the middle of the kerb at t = 0..1, [x, z]; long: its length in metres; w wide; from y0 up to y1; r: random numbers; k: radius of the edges
export function stone(M, line, long, { w = 0.2, y0 = -0.1, y1 = 0.22, col = '#c4c4b6', r, k = 0.026, gap = 0.014, lump = 0.006, step = 0.075, chips = 1.6 }) {
  const c = rgb(col), n = Math.max(3, Math.round(long / step)), s1 = r() * 9, s2 = r() * 9, tilt = (r() - 0.5) * 0.016, turn = (r() - 0.5) * 0.02, off = (r() - 0.5) * 0.014, bites = Array.from({ length: Math.round(long * chips + r()) }, () => [r(), r() < 0.7 ? 1 : -1, 0.02 + 0.045 * r() * r(), 0.03 + 0.06 * r()]), base = M.p.length / 3;
  // the section, outer foot to inner foot: [across, up, way it faces across, up, paint's coordinate: 0 and 1 at the two edges]
  const S = (t, u) => {
    const bite = (side) => bites.reduce((a, b) => (b[1] === side ? Math.max(a, b[2] * Math.max(0, 1 - ((t - b[0]) * long / b[3]) ** 2)) : a), 0), end = Math.min(t, 1 - t) * long, e = Math.max(0, 1 - end / 0.03) * 0.012, X = w / 2 - e, top = y1 + (t - 0.5) * tilt - e + 0.5 * lump * Math.sin(u * 9 + s1), l1 = lump * Math.sin(u * 7 + s1) + 0.5 * lump * Math.sin(u * 23 + s2), l2 = lump * Math.sin(u * 6 + s2), a = k + bite(1), b = k + bite(-1), h = y1 - y0;
    return [[X + l1, y0, 1, 0, -h], [X + l1 * 1.4, y0 + h * 0.45, 1, 0.02, -h * 0.55], [X + l1, top - a, 1, 0.12, -a], [X + l1 - a * 0.3, top - a * 0.3, 0.72, 0.72, 0], [X + l1 - a, top, 0.12, 1, a * 0.7], [-X + l2 + b, top + 0.003, -0.12, 1, 1 - b * 0.7], [-X + l2 + b * 0.3, top - b * 0.3, -0.72, 0.72, 1], [-X + l2, top - b, -1, 0.12, 1 + b], [-X + l2, y0, -1, 0, 1 + h]];
  };
  for (let i = 0; i <= n; i++) {
    const t0 = i / n, t = (gap / 2 + t0 * (long - gap)) / long, p = line(t), q0 = line(Math.max(0, t - 0.02)), q1 = line(Math.min(1, t + 0.02)), L = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, ox = (q1[1] - q0[1]) / L, oz = -(q1[0] - q0[0]) / L, d = off + (t0 - 0.5) * turn;
    for (const [a, y, na, ny, v] of S(t0, t0 * long)) { const m = Math.hypot(na, ny); M.vert([p[0] + ox * (a + d), y, p[1] + oz * (a + d)], [ox * na / m, ny / m, oz * na / m], [t0 * long + s1 * 3 + s2, v], c); }
  }
  const K = 9; for (let i = 0; i < n; i++) for (let j = 0; j + 1 < K; j++) { const q = base + i * K + j; M.i.push(q, q + K + 1, q + K, q, q + 1, q + K + 1); }
  // its two ends, dark with dirt
  for (const [i, flip] of [[0, 1], [n, 0]]) { const f = base + i * K, q = M.p.length / 3; const t = line(i ? 1 : 0), o = line(0.5), l = Math.hypot(t[0] - o[0], t[1] - o[1]) || 1; for (let j = 0; j < K; j++) M.vert(M.p.slice((f + j) * 3, (f + j) * 3 + 3), [(t[0] - o[0]) / l, 0, (t[1] - o[1]) / l], [0, -0.4], [0.27, 0.245, 0.2]); for (let j = 1; j + 1 < K; j++) M.i.push(...(flip ? [q, q + j + 1, q + j] : [q, q + j, q + j + 1])); }
  return M;
}
// the dirt in the joint at the end of a length
export function joint(M, p, dir, w, y0, y1) { M.turned(p[0], p[1], Math.atan2(dir[1], dir[0]), 0.03, w - 0.035, y0, y1 - 0.045, '#4a3d2c'); }
// peel: how readily the paint has gone (0.5: a fifth of it)
export const PEEL = (peel = 0.5, floor = 0) => `{ vec3 fn2 = abs(normalize(cross(dFdx(vWp), dFdy(vWp)))); vec2 q = vec2(vUv2.x, fn2.y > 0.6 ? vUv2.y * 0.2 : -vWp.y);
  vec4 A = texture2D(uNoise, q * vec2(0.83, 1.1) + 0.13), B = texture2D(uNoise, q * 3.1 + 0.4), C = texture2D(uNoise, q * vec2(1.7, 0.21)); float ed = min(abs(vUv2.y), abs(vUv2.y - 1.0)), paint = step(0.13, diffuseColor.b);
  float f = A.r * 0.55 + B.r * 0.5 + 0.09 * smoothstep(0.045, 0.0, ed) + 0.05 * smoothstep(${(floor + 0.12).toFixed(3)}, ${floor.toFixed(3)}, vWp.y), T = ${(0.68 - 0.16 * peel).toFixed(3)}, aw = max(0.006, fwidth(f));
  float old = smoothstep(T - 0.035 - aw, T - 0.035 + aw, f) * paint, bare = smoothstep(T - aw, T + aw, f) * paint; vec3 was = diffuseColor.b > diffuseColor.r * 1.25 ? vec3(0.50, 0.60, 0.62) : diffuseColor.r > diffuseColor.b * 1.35 ? vec3(0.60, 0.60, 0.54) : vec3(0.36, 0.48, 0.55);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(1.12, 1.1, 1.0), 0.32 * smoothstep(0.4, 0.62, A.b)); diffuseColor.rgb *= 0.84 + 0.32 * B.b;
  diffuseColor.rgb = mix(diffuseColor.rgb, was * (0.8 + 0.4 * B.g), old * 0.85); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.30, 0.285, 0.25), vec3(0.47, 0.45, 0.40), B.a * 0.6 + A.g * 0.4), bare);
  // the flake's edge throws a hair of shade; grime runs down the sides and gathers at the foot
  diffuseColor.rgb *= 1.0 - 0.4 * paint * smoothstep(0.022, 0.0, abs(f - T - 0.012)) * smoothstep(0.02, 0.004, aw); float side = 1.0 - smoothstep(0.35, 0.7, fn2.y);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.115, 0.085), side * (0.5 * smoothstep(0.5, 0.72, C.b) + 0.62 * smoothstep(${(floor + 0.1).toFixed(3)}, ${floor.toFixed(3)}, vWp.y + (B.g - 0.5) * 0.09))); diffuseColor.rgb *= 1.0 - 0.3 * (1.0 - side) * smoothstep(0.52, 0.7, A.b * 0.5 + B.r * 0.5); }`;
export const kerbPaint = (S, key, peel, floor) => matt(S, 'kerbpaint-' + key, { grain: 0.12, size: 0.35, map: PEEL(peel, floor) });
export function build(ctx) {
  const S = shared(ctx), M = new Mould(), G = new Group(), r = rng(12); ['#c4c4b6', '#86a3ae', '#97a860'].forEach((col, i) => stone(M, (t) => [-0.7 + 0.47 * (i + t), 0], 0.47, { col, r, y0: 0, y1: 0.32 })); G.add(M.mesh(kerbPaint(S, 'shown', 0.5))); return G;
}
