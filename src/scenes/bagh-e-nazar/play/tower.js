// The play set seen through the trunks in commons-37 and from above: blue posts, a yellow winding slide, a red and blue straight one. Its make is a
// guess (D), the usual municipal set of rounded steel tube and moulded plastic: two platforms with roofs, a bridge between them, a ladder, panels.
import { Group } from 'three';
import { shared, matt } from '../context.js';
import { Mould } from '../geom.js';

export const meta = {
  id: 'bagh-e-nazar/play-tower', name: { fa: 'برج و سرسره', en: 'Play towers with slides' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 5.4, d: 9.6, h: 3.9 }, sources: ['places/bagh-e-nazar/NOTES.md#playground'], budget: { tris: 16000 },
};
const red = '#c2281f', yel = '#e6b01a', blue = '#22509a', sky = '#2f7fc0';
// a trough along points { p: [x, y, z], s: [sideways x, z] }
function trough(M, L, w, col, rim) {
  const prof = [[-w / 2 - 0.03, 0.24], [-w / 2, 0.26], [-w / 2 + 0.02, 0.1], [-w / 2 + 0.09, 0.02], [0, 0], [w / 2 - 0.09, 0.02], [w / 2 - 0.02, 0.1], [w / 2, 0.26], [w / 2 + 0.03, 0.24]], at = (q, [a, h]) => [q.p[0] + q.s[0] * a, q.p[1] + h, q.p[2] + q.s[1] * a];
  for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j + 1 < prof.length; j++) M.quad(at(L[i], prof[j]), at(L[i + 1], prof[j]), at(L[i + 1], prof[j + 1]), at(L[i], prof[j + 1]), j === 0 || j === prof.length - 2 ? rim : col);
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), H = 1.5, x = 0, zs = [-3.35, 3.35], P = 0.75;
  const post = (a, b, h) => { M.lathe(a, b, [[0.057, 0], [0.057, h], [0.05, h + 0.03], [0.001, h + 0.05]], blue, 14).lathe(a, b, [[0.12, 0], [0.12, 0.012], [0.06, 0.014]], '#6f7678', 14); for (let k = 0; k < 4; k++) { const g = k * 1.571 + 0.78; M.lathe(a + Math.cos(g) * 0.09, b + Math.sin(g) * 0.09, [[0.012, 0.012], [0.012, 0.026], [0.001, 0.027]], '#a7abab', 6); } for (const y of [H - 0.06, H + 0.75]) if (y < h) M.lathe(a, b, [[0.057, y - 0.035], [0.068, y - 0.03], [0.068, y + 0.03], [0.057, y + 0.035]], '#c9cccc', 12); };
  zs.forEach((z, n) => {
    for (const a of [-P, P]) for (const b of [-P, P]) post(x + a, z + b, n ? 2.85 : 3.05);
    // the deck: a pressed plate with raised dots
    M.box(x - P - 0.02, x + P + 0.02, H - 0.05, H, z - P - 0.02, z + P + 0.02, '#8d8f8e', { bottom: true }); for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) M.box(x - 0.63 + i * 0.21 - 0.02, x - 0.63 + i * 0.21 + 0.02, H, H + 0.004, z - 0.63 + j * 0.21 - 0.02, z - 0.63 + j * 0.21 + 0.02, '#a2a4a2');
    // the roof: four planes of moulded plastic with a turned-out rim
    const t = n ? 2.75 : 2.95, e = P + 0.32, c = n ? '#d3a09a' : '#cc7663'; M.lathe(x, z, [[e * 1.414, t - 0.06], [e * 1.414, t], [e * 0.9, t + 0.38], [0.16, t + 0.8], [0.001, t + 0.84]], c, 4, {}); M.lathe(x, z, [[0.05, t + 0.8], [0.09, t + 0.88], [0.05, t + 0.96], [0.001, t + 0.98]], sky, 10);
  });
  const bars = (a0, b0, a1, b1, y0, y1, c, n) => { M.tube([[a0, y0, b0, 0.019], [a1, y0, b1, 0.019]], 8, c).tube([[a0, y1, b0, 0.019], [a1, y1, b1, 0.019]], 8, c); for (let i = 1; i < n; i++) { const t = i / n, a = a0 + (a1 - a0) * t, b = b0 + (b1 - b0) * t; M.tube([[a, y0, b, 0.012], [a, y1, b, 0.012]], 7, c); } };
  bars(x - P, zs[0] - P, x + P, zs[0] - P, H + 0.12, H + 0.8, red, 9); bars(x - P, zs[1] - P, x - P, zs[1] + 0.06, H + 0.12, H + 0.8, red, 9);
  // a moulded panel with round holes (rings upon it), on the lower tower's east side
  M.box(x + P - 0.02, x + P + 0.02, H + 0.08, H + 0.82, zs[0] - P + 0.08, zs[0] + P - 0.08, sky, { bottom: true }); for (const [b, y, q] of [[-0.35, 0.5, 0.13], [0.05, 0.35, 0.1], [0.38, 0.55, 0.12]]) for (const s of [-1, 1]) M.tube(Array.from({ length: 17 }, (_, i) => [x + P + s * 0.022, H + y + Math.sin(i / 8 * Math.PI) * q, zs[0] + b + Math.cos(i / 8 * Math.PI) * q, 0.014]), 5, yel);
  // the bridge: slats on two chains, sagging a little
  { const a = zs[0] + P, b = zs[1] - P, n = 25, y = (t) => H - 0.03 - 0.16 * Math.sin(t * Math.PI); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, z = a + (b - a) * t; M.box(-0.42, 0.42, y(t) - 0.03, y(t), z - 0.075, z + 0.075, i % 2 ? '#d9a51f' : '#c79318', { bottom: true }); } for (const s of [-0.45, 0.45]) { for (const h of [0.02, 0.45, 0.85]) M.tube(Array.from({ length: 13 }, (_, i) => [s, y(i / 12) + h, a + (b - a) * i / 12, h ? 0.017 : 0.012]), 7, h ? red : '#8b8e8e'); for (let i = 1; i < 13; i++) { const t = i / 13; M.tube([[s, y(t), a + (b - a) * t, 0.007], [s, y(t) + 0.85, a + (b - a) * t, 0.007]], 5, '#8b8e8e'); } } }
  // the winding slide: one turn and a quarter round a post, west of the upper tower, with a hooded mouth
  { const z = zs[1] + 1.8, ze = zs[1] + 0.4, cx = x - P - 0.95, R = 0.62, L = [], n = 40;   // it winds beside the tower's far corner (aerial: yellow 1.8 m further on than the roof)
    for (let i = 0; i <= n; i++) { const t = i / n, a = -Math.PI / 2 + t * 7.6, c = Math.cos(a), s = Math.sin(a); L.push({ p: [cx + c * R, H - 0.03 - (H - 0.27) * Math.pow(t, 0.92), z + s * R], s: [c, s] }); } const f = L[0]; L.unshift({ p: [x - P + 0.04, H + 0.01, ze], s: [0, -1] }, { p: [(x - P) * 0.6 + f.p[0] * 0.4, H, ze + (f.p[2] - ze) * 0.35], s: [0, -1] }); const e = L[L.length - 1], q = L[L.length - 2], dx = e.p[0] - q.p[0], dz = e.p[2] - q.p[2], l = Math.hypot(dx, dz); for (const [k, y] of [[0.35, 0.2], [0.75, 0.18]]) L.push({ p: [e.p[0] + dx / l * k, y, e.p[2] + dz / l * k], s: e.s }); trough(M, L, 0.56, yel, '#ebc868'); post(cx, z, 1.75); for (const i of [14, 26, 36]) { const w = L[i]; M.tube([[cx, w.p[1] - 0.05, z, 0.022], [w.p[0], w.p[1] - 0.03, w.p[2], 0.022]], 7, blue); }
    for (const b of [-0.33, 0.33]) M.tube([[x - P, H, ze + b, 0.02], [x - P, H + 0.85, ze + b, 0.02]], 7, red); M.tube([[x - P, H + 0.85, ze - 0.33, 0.02], [x - P, H + 0.85, ze + 0.33, 0.02]], 7, red); }
  // the straight slide of the lower tower, red with blue sides, and a pair of feet
  { const z = zs[0], L = Array.from({ length: 19 }, (_, i) => { const t = i / 18, u = t * t * (3 - 2 * t); return { p: [x - P + 0.04 - t * 2.75, H + 0.01 - (H - 0.24) * (t < 0.07 ? 0 : Math.min(1, (0.55 * u + 0.45 * t) * 1.06)), z], s: [0, 1] }; }); trough(M, L, 0.52, red, sky); for (const s of [-0.2, 0.2]) M.tube([[x - P - 2.45, 0, z + s, 0.022], [x - P - 2.45, 0.26, z + s, 0.022]], 7, blue).tube([[x - P - 1.3, 0, z + s, 0.022], [x - P - 1.3, 0.85, z + s, 0.022]], 7, blue); for (const s of [-0.3, 0.3]) M.tube([[x - P, H, z + s, 0.02], [x - P, H + 0.9, z + s, 0.02], [x - P - 0.3, H + 0.75, z + s, 0.02], [x - P - 0.5, H + 0.18, z + s, 0.02]], 8, sky); }
  // the ladder up the upper tower's south side, its rails bent over the deck
  { const z = zs[1] + P; for (const s of [-0.26, 0.26]) M.tube([[x + s, 0, z + 0.75, 0.021], [x + s, H * 0.9, z + 0.08, 0.021], [x + s, H + 0.6, z - 0.02, 0.021], [x + s, H + 0.8, z - 0.14, 0.021], [x + s, H + 0.6, z - 0.3, 0.021], [x + s, H, z - 0.3, 0.021]], 9, red); for (let i = 1; i < 7; i++) { const t = i / 7; M.box(x - 0.25, x + 0.25, H * t - 0.015, H * t + 0.015, z + 0.75 - t * 0.72 - 0.05, z + 0.75 - t * 0.72 + 0.05, '#8d8f8e', { bottom: true }); } }
  const m = M.mesh(matt(S, 'playset', { grain: 0.12, size: 0.6, stain: 0.1, map: `{ // ten summers in the sun: the strong colours of commons-37 a little paled (the yellow slide's upper edges more: their own tone), small shoes have scratched them
    vec3 up = normalize(cross(dFdx(vWp), dFdy(vWp))); float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)), sat = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b) - min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b); vec4 w = texture2D(uNoise, vWp.xz * 0.37 + vWp.y * 0.21); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l * 1.15 + 0.11), smoothstep(0.1, 0.3, sat) * (0.02 + 0.07 * w.r + 0.03 * abs(up.y)));
    float a = texture2D(uNoise, vec2(vWp.x * 0.5 + vWp.y * 0.6, vWp.z * 9.0)).r, b = texture2D(uNoise, vec2(vWp.z * 0.7 - vWp.y * 0.4, vWp.x * 8.0)).b, s1 = smoothstep(0.02, 0.0, abs(a - 0.5)) + smoothstep(0.016, 0.0, abs(b - 0.47)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l * 0.9 + 0.2), min(1.0, s1) * 0.4 * smoothstep(0.42, 0.62, w.g)); }
    { float sc = smoothstep(0.66, 0.76, texture2D(uNoise, vWp.xz * 0.9 + vWp.y * 1.3).g * 0.7 + texture2D(uNoise, vWp.zy * 0.33).b * 0.4); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.45 + vec3(0.09, 0.075, 0.06), sc * 0.55); }` }, { side: 2 }), { name: 'play-towers' }); G.add(m); G.userData.solids = [m]; return G;
}
