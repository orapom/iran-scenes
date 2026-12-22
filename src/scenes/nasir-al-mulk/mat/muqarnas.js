// The glazed tiles of the muqarnas hoods (Nasir al-Mulk): each cell glazed in one colour of the hood's palette with
// the floral pattern faint over it (r19, r34, r35: the north hood rose-pink, cream and yellow with cobalt; r23, r30,
// r31: the south hood and the portal cobalt, turquoise, cream and yellow); the flat undersides of the tiers' shelves
// cream. Laid in world space (triplanar); each tier takes one glaze of the palette.
import { triMat } from './tri.js';
import { roseTexture } from '../tex/facade.js';

export const meta = {
  id: 'nasir-al-mulk/mat-muqarnas', name: { fa: 'کاشی مقرنس', en: 'Muqarnas tiles' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r19 r23 r30 r31 r34 r35', 'NOTES.md#muqarnas'], budget: { textures: '1 canvas 1024 (shared)' },
};

const PAL = {   // the grounds of neighbouring cells: old rose, gold, dusk blue, cream (r34, r35); the south hood and the portal bluer
  pink: ['vec3(0.72, 0.43, 0.44)', 'vec3(0.74, 0.58, 0.36)', 'vec3(0.86, 0.77, 0.6)', 'vec3(0.36, 0.42, 0.58)'],
  blue: ['vec3(0.36, 0.43, 0.62)', 'vec3(0.72, 0.58, 0.38)', 'vec3(0.84, 0.76, 0.6)', 'vec3(0.62, 0.38, 0.42)'],
};
const cache = {};
export function build(ctx = {}, palette = 'pink') {
  const P = PAL[palette] || PAL.pink;
  return cache[palette] ||= triMat(roseTexture(), 0.62, {
    key: 'muq2-' + palette, roughness: 0.42, sky: ctx.sky ?? 0.8, vertexColors: true,
    // each facet takes the ground its direction and height give it, the scrolls of the tile drawn on it; the downward
    // tips and the cells' rims (grazing the horizontal) are edged in turquoise and gold
    tint: `{ vec3 m = normalize(vWn); float a = atan(m.z, m.x) * 1.2732395, h = fract(sin(floor(a + 0.5) * 12.9898 + floor(vWp.y * 2.6) * 78.233 + floor(vWp.x * 1.7 + 0.3) * 3.17 + floor(vWp.z * 1.7) * 5.71) * 43758.5453);
        vec3 base = h < 0.4 ? ${P[0]} : h < 0.66 ? ${P[1]} : h < 0.86 ? ${P[2]} : ${P[3]};
        float lum = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(base * (0.45 + 1.35 * lum), c * 1.15, 0.38);
        float flat_ = smoothstep(0.9, 0.97, -m.y); c = mix(c, vec3(0.3, 0.42, 0.42) * (0.6 + 0.8 * lum), flat_ * 0.7);
        c = mix(c, vec3(0.74, 0.58, 0.3), smoothstep(0.62, 0.7, -m.y) * (1.0 - smoothstep(0.78, 0.86, -m.y)) * 0.6); }`,
  });
}
