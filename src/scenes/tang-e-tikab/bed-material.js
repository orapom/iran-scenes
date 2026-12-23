// The bed of a dry mountain stream: washed gravel and cobbles of pale limestone, silt settled between and beside them, darker where it is still damp;
// also the gravel path along the plaza's north wall.
import { MeshLambertMaterial } from 'three';
import { patch, shared } from './light.js';
export const meta = {
  id: 'tang-e-tikab/bed-material', name: { fa: 'شن و سنگ‌ریزهٔ بستر', en: 'Gravel and silt of the stream bed' }, kind: 'material', place: 'tang-e-tikab', made: 'code',
  sources: ['places/tang-e-tikab/NOTES.md#slot'],
};
// aBed: x how deep in the channel (1: its middle, washed clean), y how much silt has settled, z damp
export function build(ctx) {
  shared(ctx);
  return patch(new MeshLambertMaterial({ color: 0xffffff }), {
    key: 'bed', fine: true, vHead: 'attribute vec3 aBed; varying vec3 vB;', vert: 'vB = aBed;',
    head: /* glsl */`uniform sampler2D uTile; varying vec3 vB; vec2 bS; float bH;
      vec2 b2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.xx + p.yx) * p.xy * 7.13); }
      // pebbles: x how far inside the rim of the nearest one (cells), y its shade; g the slope of its back
      vec2 pebbles(vec2 u, float s, out vec2 g) { u /= s; vec2 i = floor(u), f = u - i; vec2 R = vec2(-1.0, 0.0); g = vec2(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = vec2(x, y), h = b2(i + c + 7.0), k = b2(i + c + 61.0), d = f - c - 0.18 - 0.64 * h; float t = k.x * 3.14, C = cos(t), S = sin(t); vec2 e = vec2(d.x * C + d.y * S, (d.y * C - d.x * S) * (1.15 + 0.6 * k.y)); float r = 0.24 + 0.30 * k.y * k.x + 0.08 * h.x, q = r - pow(pow(abs(e.x), 2.5) + pow(abs(e.y), 2.5), 0.4); if (q > R.x) { R = vec2(q, fract(h.x * 13.7 + h.y * 5.1)); g = d / r; } } return R; }`,
    color: /* glsl */`{
      float dist = length(vViewPosition), px = max(fwidth(vWP.x), fwidth(vWP.z)); vec2 u = vWP.xz; vec4 t1 = texture2D(uTile, u * 0.31), t2 = texture2D(uTile, u * 0.052 + 0.4); u += (t1.rg - 0.5) * 0.04;
      vec2 g1, g2, g3; vec2 A = pebbles(u, 0.21, g1), B = pebbles(u + 3.7, 0.075, g2), C = pebbles(u + 9.1, 0.03, g3);
      float big = smoothstep(0.55, 0.8, A.y + 0.45 * (vB.x - 0.5) + 0.5 * (t2.a - 0.5)) * smoothstep(0.0, 0.035, A.x), mid = smoothstep(0.42, 0.6, B.y + 0.35 * (vB.x - 0.3) + 0.4 * (t1.a - 0.5)) * smoothstep(0.0, 0.06, B.x), fd = smoothstep(0.035, 0.012, px), fc = smoothstep(0.014, 0.004, px);
      vec3 sand = mix(vec3(0.34, 0.285, 0.21), vec3(0.50, 0.44, 0.345), t1.a * 0.6 + t2.a * 0.5), c = sand;
      vec3 grit = mix(vec3(0.27, 0.24, 0.195), vec3(0.62, 0.575, 0.49), C.y) * mix(0.55, 1.05, smoothstep(-0.12, 0.08, C.x)); float gritK = (1.0 - 0.8 * smoothstep(0.35, 0.75, vB.y + 0.7 * (t2.a - 0.5))); c = mix(c, mix(vec3(0.42, 0.38, 0.315), grit, fc), gritK);
      vec3 pb = mix(mix(vec3(0.33, 0.31, 0.275), vec3(0.70, 0.655, 0.57), fract(B.y * 3.7)), vec3(0.50, 0.375, 0.25), step(0.88, fract(B.y * 9.1))), pa = mix(mix(vec3(0.36, 0.34, 0.305), vec3(0.72, 0.68, 0.60), fract(A.y * 3.7)), vec3(0.52, 0.39, 0.265), step(0.9, fract(A.y * 9.1)));
      mid *= 1.0 - smoothstep(0.55, 0.9, vB.y + 0.5 * (t2.a - 0.5)); big *= 1.0 - smoothstep(0.75, 1.0, vB.y);
      c *= mix(1.0, 0.62, smoothstep(-0.16, -0.01, B.x) * (1.0 - mid) * gritK * fd); c = mix(c, pb * (0.82 + 0.35 * t1.b), mid * mix(0.6, 1.0, fd)); c *= mix(1.0, 0.55, smoothstep(-0.10, -0.005, A.x) * (1.0 - smoothstep(-0.005, 0.035, A.x)) * step(0.62, A.y + 0.45 * (vB.x - 0.5) + 0.5 * (t2.a - 0.5)) * (1.0 - smoothstep(0.5, 0.8, vB.y))); c = mix(c, pa * (0.78 + 0.45 * t1.b), big);
      float damp = vB.z * smoothstep(0.35, 0.6, t2.a + 0.25 * vB.x); c = mix(c, c * vec3(0.50, 0.47, 0.42), damp * 0.8);
      float gr = smoothstep(0.55, 0.72, t2.a * 0.6 + t1.a * 0.4) * smoothstep(0.3, 0.8, vB.y) * (1.0 - vB.x); c = mix(c, mix(vec3(0.13, 0.15, 0.05), vec3(0.25, 0.26, 0.10), t1.a), gr * 0.55);
      c *= 0.82 + 0.32 * t2.a; diffuseColor.rgb = c; bS = big > 0.5 ? -g1 * 0.75 : mid > 0.5 ? -g2 * 0.7 * fd : -g3 * 0.4 * fc * gritK; bS += (t1.rg - 0.5) * 0.9;
    }`,
    normal: '{ wn = normalize(wn - vec3(bS.x, 0.0, bS.y) * vec3(1.0, 0.0, 1.0)); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }',
  });
}
const SETS = new WeakMap();
export const bed = (ctx) => { let m = SETS.get(ctx); if (!m) SETS.set(ctx, m = build(ctx)); return m; };
