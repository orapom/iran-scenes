// Old asphalt: pale grey-brown, worn to its grit, with darker patches cut in and filled, cracks that run and fork, drips of oil where cars
// stand, and dust along the edges (tange-tikab-of-kazerun-5.jpg, -7.jpg; abshar-street-of-kazerun-2.jpg).
import { MeshLambertMaterial } from 'three';
import { patch, shared } from './light.js';
export const meta = {
  id: 'tang-e-tikab/asphalt-material', name: { fa: 'آسفالت کهنه', en: 'Old asphalt' }, kind: 'material', place: 'tang-e-tikab', made: 'code', sources: ['places/tang-e-tikab/NOTES.md#west-and-south'],
};
export function build(ctx) {
  shared(ctx);
  // vertex colour red: how oily (parking places); green: how dusty
  return patch(new MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), {
    key: 'asphalt', head: /* glsl */`uniform sampler2D uTile; vec4 gG;
      float ah(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float crack(vec2 u, float s) { u /= s; vec2 i = floor(u), f = u - i; float a = 9.0, b = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = vec2(ah(i + g), ah(i + g + 17.3)), d = g + o - f; float q = dot(d, d); if (q < a) { b = a; a = q; } else if (q < b) b = q; } return (sqrt(b) - sqrt(a)) * 0.5 * s; }`,
    color: /* glsl */`{
      vec2 p = vWP.xz; float d = length(vViewPosition); gG = texture2D(uTile, p * 0.9); vec4 g2 = texture2D(uTile, p * 0.06 + 0.2), g3 = texture2D(uTile, p * 0.013 + 0.6), g4 = texture2D(uTile, p * 3.1);
      vec3 c = mix(vec3(0.235, 0.222, 0.198), vec3(0.345, 0.322, 0.282), g3.a * 0.6 + g2.a * 0.45); c *= mix(1.0, 0.66 + 0.68 * g4.b, smoothstep(26.0, 6.0, d)); c *= 0.86 + 0.28 * gG.b;
      // patches: rectangles cut along the road, newer and darker, each with its seam
      vec2 q = mat2(0.832, -0.555, 0.555, 0.832) * p / vec2(6.4, 11.0), i = floor(q), f = fract(q); float id = ah(i); vec2 lo = 0.12 + 0.2 * vec2(ah(i + 2.0), ah(i + 5.0)), hi = lo + 0.2 + 0.42 * vec2(ah(i + 8.0), ah(i + 11.0)); vec2 e = min(f - lo, hi - f) * vec2(6.4, 11.0); float in1 = min(e.x, e.y) + (gG.r - 0.5) * 0.07;
      if (id > 0.72) { float k = smoothstep(0.0, 0.03, in1); c = mix(c, c * vec3(0.62, 0.63, 0.66), k); c *= 1.0 - 0.45 * smoothstep(0.05, 0.0, abs(in1)) * smoothstep(40.0, 12.0, d); }
      vec2 w = p + (g2.rg - 0.5) * 1.3 + (gG.rg - 0.5) * 0.07; float k1 = crack(w, 6.5), k2 = crack(w * 1.0 + 40.0, 1.1), px = fwidth(p.x) + fwidth(p.y);
      c *= 1.0 - 0.72 * min(1.0, 0.03 / px) * smoothstep(0.03 + px, 0.004, k1) * smoothstep(0.30, 0.42, g3.a) * smoothstep(0.09, 0.03, px); c *= 1.0 - 0.5 * smoothstep(0.014 + px * 0.4, 0.002, k2) * smoothstep(0.66, 0.76, g2.a) * 0.7 * smoothstep(0.05, 0.01, px);
      float oil = smoothstep(0.60, 0.74, texture2D(uTile, p * 0.21).a * 0.75 + gG.a * 0.25); c = mix(c, vec3(0.055, 0.05, 0.047), oil * vColor.r * 0.75);
      diffuseColor.rgb = mix(c, vec3(0.40, 0.345, 0.255) * (0.8 + 0.4 * gG.b), vColor.g * smoothstep(0.35, 0.65, g2.a * 0.6 + gG.a * 0.4) * 0.8);
    }`,
    normal: '{ vec4 g4 = texture2D(uTile, vWP.xz * 3.1); float k = smoothstep(22.0, 4.0, length(vViewPosition)); wn = normalize(wn - vec3(gG.r - 0.5, 0.0, gG.g - 0.5) * 0.5 - vec3(g4.r - 0.5, 0.0, g4.g - 0.5) * 0.9 * k); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }',
  });
}
const SETS = new WeakMap();
export const asphalt = (ctx) => { let m = SETS.get(ctx); if (!m) SETS.set(ctx, m = build(ctx)); return m; };
