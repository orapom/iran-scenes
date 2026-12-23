// The star pool (commons-03, -12, -30, -32): a low eight-pointed outline whose four tips stand on the axes, its sides of white glazed
// tiles on end, the coping painted blue and worn; inside, a narrow four-pointed star of low walls from tip to tip; in the middle a
// dark round basin on a foot, blue-rimmed; small black jets, off; a white scalloped bowl on a foot at one tip.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould, offset, signed } from './geom.js';
import { water } from './water.js';
import { POOL, POOL_INNER, POOL_OUTER } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/star-pool', name: { fa: 'حوض ستاره‌ای', en: 'Star pool' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 12, d: 12, h: 0.95 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 14000 },
};
// wear (commons-02, -14, -30): the blue flaked to the concrete in chips, most along the edges, a line of dirt and moss where the sides meet the paving, runs below the rim
const WEAR = `{ vec2 q = vWp.xz * 0.9 + vWp.y * 1.7; float a = texture2D(uNoise, q).r, b = texture2D(uNoise, q * 5.3).g, c = texture2D(uNoise, vec2(vWp.x + vWp.z, vWp.y * 0.12) * 1.9).b, blue = smoothstep(1.35, 1.9, diffuseColor.b / max(diffuseColor.r, 0.01));
  float gone = blue * smoothstep(0.645, 0.675, a * 0.62 + b * 0.42 + 0.05 * smoothstep(0.41, 0.45, vWp.y)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.43, 0.38) * (0.7 + 0.5 * b), gone); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.19, 0.235, 0.21), blue * (1.0 - gone) * 0.4 * smoothstep(0.5, 0.75, c));
  float low = smoothstep(0.17, 0.0, vWp.y + (b - 0.5) * 0.12) * step(4.2, length(vWp.xz)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.115, 0.135, 0.055), vec3(0.2, 0.165, 0.11), a), 0.8 * low); diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(0.55, 0.8, c) * (1.0 - blue); }`;
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), { rim, w } = POOL, blue = '#3f8fc4', white = '#8f918a', wet = '#7d7f66';
  const out = signed(POOL_OUTER) < 0 ? POOL_OUTER : POOL_OUTER.slice().reverse();
  M.rim(out, w, 0, rim, white, blue, blue); M.rim(offset(out, -0.035), 0.045, rim - 0.075, rim + 0.008, blue, blue, blue);
  // the tiles on end: 0.1 m, their joints sunk
  let l = 0; out.forEach((a, i) => { const b = out[(i + 1) % out.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.105), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n * L, s = 0.93 + 0.1 * Math.sin(l * 7.3 + k * 2.1); M.turned(a[0] + dx * t - dz * 0.006, a[1] + dz * t + dx * 0.006, Math.atan2(dz, dx), L / n - 0.009, 0.03, 0.02, rim - 0.075, k % 7 === 3 ? [0.55 * s, 0.7 * s, 0.8 * s] : [0.86 * s, 0.89 * s, 0.87 * s]); } l += L; });
  const inn = signed(POOL_INNER) < 0 ? POOL_INNER : POOL_INNER.slice().reverse(); M.rim(offset(inn, 0.13), 0.2, 0, rim + 0.02, wet, '#8b8c78', wet);
  // worn blue on the inner star's coping, strongest at the tips
  offset(inn, 0.13).forEach((a, i, P) => { if (Math.hypot(...a) < 3) return; for (const b of [P[(i + 1) % 8], P[(i + 7) % 8]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; for (let k = 0; k < 7; k++) if (k < 3 || (k * 7 + i) % 3) { const t = 0.35 + k * 0.42; const c = [a[0] + q[0] * t, a[1] + q[1] * t], s = Math.sign(-q[1] * -a[0] + q[0] * -a[1]) * 0.1; M.turned(c[0] - q[1] * s, c[1] + q[0] * s, Math.atan2(q[1], q[0]), 0.4, 0.17, rim, rim + 0.026, k < 3 ? blue : '#6d93a6'); } } });
  // the basin and its foot
  const R = POOL.basin, H = POOL.basinH; M.lathe(0, 0, [[0.52, 0], [0.5, 0.42], [0.62, 0.46]], '#8d8f86', 24).lathe(0, 0, [[R * 0.62, 0.42], [R * 0.86, 0.5], [R * 0.96, H - 0.07]], '#2f342c', 40).lathe(0, 0, [[R * 0.96, H - 0.07], [R + 0.02, H - 0.06], [R + 0.03, H], [R - 0.12, H + 0.01], [R - 0.15, H - 0.1]], '#4d8fb4', 40).lathe(0, 0, [[R - 0.15, H - 0.1], [R - 0.3, H - 0.3], [0.01, H - 0.32]], '#3a3f30', 40);
  for (const [x, z] of [[0, 3.1], [3.1, 0], [0, -3.1], [-3.1, 0]]) M.lathe(x, z, [[0.09, 0.1], [0.07, 0.25], [0.035, 0.27], [0.03, 0.4], [0.05, 0.41], [0.02, 0.44], [0.001, 0.44]], '#1b1d1d', 9); M.lathe(0, 0, [[0.05, H - 0.3], [0.035, H + 0.08], [0.001, H + 0.09]], '#1b1d1d', 8);
  // the white bowl by the south-eastern tip
  M.lathe(6.55, 0.1, [[0.2, 0], [0.19, 0.06], [0.11, 0.12], [0.1, 0.42], [0.17, 0.5], [0.34, 0.62], [0.37, 0.72], [0.33, 0.72], [0.18, 0.6], [0.01, 0.58]], '#dcd9cf', 24, { flute: 0.035 });
  // the white pear-shaped stone at the front tip (commons-14, -30)
  M.lathe(0.03, -6.32, [[0.1, 0], [0.165, 0.05], [0.185, 0.14], [0.17, 0.24], [0.12, 0.33], [0.075, 0.39], [0.035, 0.425], [0.002, 0.43]], '#d9d6cb', 20, { flute: 0.02 });
  const m = M.mesh(matt(S, 'pool', { grain: 0.3, size: 1.1, stain: 0.3, map: WEAR }), { name: 'pool-stone' }); G.add(m);
  const W = water(S, ctx.renderer, offset(out, w * 0.5), [], POOL.water, { body: '#77762a', deep: '#33391a', murk: 0.6 }, () => S.noMirror || []); G.add(W);
  // the water in the raised basin, still and dark
  const B = new Mould().poly(Array.from({ length: 32 }, (_, i) => [Math.sin(i / 16 * Math.PI) * (R - 0.16), Math.cos(i / 16 * Math.PI) * (R - 0.16)]), H - 0.12, '#39401c'); G.add(B.mesh(matt(S, 'basin-water', { grain: 0.5, size: 0.8 }), { cast: false }));
  G.userData.solids = [m]; G.userData.update = W.userData.update; G.userData.applyColors = W.userData.applyColors; return G;
}
