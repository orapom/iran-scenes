// The tiles of the muqarnas hoods and of the star vault (Nasir al-Mulk): every facet a tile cut to its shape, a black, a
// yellow and a white line round it, a small painted medallion in scrollwork on a pale ground, and in the star facets a cut-tile
// star of black and white round a turquoise heart (r33, r34 from below; r35, r37: greener edges, warmer grounds). The distances
// to the edges and the place on the facet come from ../facets.js. Two colourings: 'blue' (south iwan, portal), 'pink' (north). The
// cells' depth comes from the shade in the corners (../muqarnas-plan.js).
import { MeshStandardMaterial, DoubleSide } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { groundTex } from '../tex/panels.js';
import { domeFloralTexture } from '../tex/vaults.js';

export const meta = {
  id: 'nasir-al-mulk/mat-facet-tile', name: { fa: 'کاشی مقرنس و رسمی‌بندی', en: 'Muqarnas and star-vault tiles' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r19 r30 r31 r33 r34 r35 r37', 'NOTES.md#muqarnas'], budget: { textures: '2 canvases (shared)' },
};
const PAL = {   // line outside, the coloured band, line inside; the grounds; the star's heart
  blue: { band: 'vec3(0.83, 0.62, 0.13)', g: ['vec3(0.62, 0.65, 0.76)', 'vec3(0.78, 0.71, 0.58)', 'vec3(0.50, 0.58, 0.72)', 'vec3(0.72, 0.60, 0.62)'], heart: 'vec3(0.08, 0.60, 0.76)' },
  pink: { band: 'vec3(0.86, 0.68, 0.16)', g: ['vec3(0.84, 0.76, 0.66)', 'vec3(0.82, 0.68, 0.64)', 'vec3(0.86, 0.79, 0.60)', 'vec3(0.66, 0.74, 0.74)'], heart: 'vec3(0.08, 0.60, 0.76)' },
  star: { band: 'vec3(0.36, 0.52, 0.40)', g: ['vec3(0.80, 0.62, 0.48)', 'vec3(0.74, 0.52, 0.46)', 'vec3(0.84, 0.70, 0.44)', 'vec3(0.62, 0.66, 0.70)'], heart: 'vec3(0.08, 0.60, 0.76)' },   // the star vault (r33)
  // the portal's hood (r30, r31): ochre and slate-blue tiles, brown lines, long out of the sun
  portal: { band: 'vec3(0.74, 0.60, 0.30)', g: ['vec3(0.60, 0.62, 0.74)', 'vec3(0.80, 0.70, 0.52)', 'vec3(0.50, 0.55, 0.70)', 'vec3(0.74, 0.60, 0.56)'], heart: 'vec3(0.10, 0.50, 0.66)' },
};
const cache = {};
export function build(ctx = {}, palette = 'blue', sky = 1.0) {
  const P = PAL[palette] || PAL.blue, key = palette + sky;
  return cache[key] ||= glassPatch(new MeshStandardMaterial({ map: groundTex('cream'), vertexColors: true, roughness: 0.4, side: DoubleSide }), ctx.U || lightUniforms(), {
    key: 'facet11-' + key, sky, out: 'auto', uniforms: { tDome: { value: domeFloralTexture() } },
    vdecl: 'attribute vec4 aEdge, aTile; attribute float aRho; varying vec4 vEdge, vTile; varying float vRho;', vmain: 'vEdge = aEdge; vTile = aTile; vRho = aRho;',
    decl: 'uniform sampler2D tDome; varying vec4 vEdge, vTile; varying float vRho;',
    map: `#include <map_fragment>
      { float e = min(min(vEdge.x, vEdge.y), min(vEdge.z, vEdge.w)), px = fwidth(e) + 1e-5, R = vRho, kind = floor(vTile.z + 0.5), h = vTile.w; vec2 q = vTile.xy;
        vec3 ground = h < 0.36 ? ${P.g[0]} : h < 0.62 ? ${P.g[1]} : h < 0.84 ? ${P.g[2]} : ${P.g[3]}; ground = mix(ground, ${P.g[1]}, 0.3);
        vec3 fl = sqrt(texture2D(map, q / 0.46 + h * 7.0).rgb), c = ground * mix(vec3(1.0), fl / vec3(0.89, 0.83, 0.71), 0.85);   // (the colours here are display values, squared at the end)
        // the medallion in the middle: a lobed cartouche on a white line, a rose in it (r34, r35)
        vec2 mq = q / vec2(0.60, 0.84) / max(R, 0.03); float ma = atan(mq.x, mq.y), m = length(mq) / (0.92 + 0.08 * cos(4.0 * ma)), mw = fwidth(m) + 1e-4;
        if (kind != 2.0 && kind != 4.0 && kind != 6.0) {
          vec3 md = h < 0.5 ? vec3(0.30, 0.45, 0.72) : vec3(0.86, 0.72, 0.36), ro = vec3(0.80, 0.34, 0.47); float pt = 0.5 + 0.5 * cos(5.0 * ma + h * 9.0), rr = m / (0.30 + 0.05 * pt);
          vec3 rs = mix(ro, vec3(0.94, 0.72, 0.76), smoothstep(0.35, 1.0, rr) * pt); rs = mix(vec3(0.55, 0.12, 0.26), rs, smoothstep(0.18, 0.36, rr));
          c = mix(c, vec3(0.96, 0.93, 0.85), smoothstep(0.55 + mw, 0.55 - mw, m)); c = mix(c, md, smoothstep(0.49 + mw, 0.49 - mw, m)); c = mix(c, rs, smoothstep(1.0 + mw * 3.0, 1.0 - mw * 3.0, rr));
        }
        float star = 9.0;
        if (kind == 2.0) {   // the cut-tile rosette, as wide as the facet lets it: a turquoise heart, gold petals, black and white petals in two rings (r34)
          float n = h < 0.5 ? 10.0 : 12.0, a = atan(q.x, q.y) / 6.2831853 * n, r = length(q) / max(R * 1.06, 0.03), w = fwidth(r) * 0.8 + 1e-4;
          float s1 = abs(fract(a) - 0.5) * 2.0, s2 = abs(fract(a + 0.5) - 0.5) * 2.0;             // 0 on a petal's axis, 1 between two
          float edge = 0.98 - 0.10 * s1; star = r - edge;
          vec3 white = vec3(0.95, 0.93, 0.87), black = vec3(0.05, 0.05, 0.08), k = white;
                    float p1 = length(vec2((r - 0.78) / 0.15, s1 * 1.75)), p2 = length(vec2((r - 0.55) / 0.14, s2 * 1.75)), p3 = length(vec2((r - 0.345) / 0.10, s1 * 1.5));
          k = mix(k, black, smoothstep(1.0 + w * 6.0, 1.0 - w * 6.0, p1)); k = mix(k, black, smoothstep(1.0 + w * 6.0, 1.0 - w * 6.0, p2)); k = mix(k, ${P.band}, smoothstep(1.0 + w * 8.0, 1.0 - w * 8.0, p3));
          k = mix(k, ${P.heart}, smoothstep(0.24 + w, 0.24 - w, r)); k = mix(k, ${P.heart}, smoothstep(0.93 - w, 0.93 + w, r + 0.08 * s1) * 0.9);
          float far = smoothstep(0.05, 0.22, w); k = mix(k, vec3(0.50, 0.55, 0.55), far * 0.8);
          c = mix(c, k, smoothstep(w, -w, star)); c = mix(c, black, smoothstep(0.022 + w, 0.022 - w, abs(star)) * 0.9);
        }
        if (kind == 4.0 || kind == 6.0) { vec2 d = q / max(R, 0.05) * 0.5 + 0.5; c = sqrt(texture2D(tDome, d).rgb) * 1.1; float rr = length(q) / max(R, 0.05), w = fwidth(rr); if (kind == 6.0) { c = mix(c, ${P.band}, smoothstep(0.945 - w, 0.945 + w, rr)); c = mix(c, vec3(0.08, 0.08, 0.13), smoothstep(0.985 - w, 0.985 + w, rr)); } }
        else if (star > 0.0) {   // the lines round the tile, thinner on small ones; far off they melt into the ground
          float t = clamp(R / 0.15, 0.3, kind == 5.0 ? 1.5 : 0.9);
          c = mix(vec3(0.94, 0.91, 0.82), c, smoothstep(0.030 * t - px, 0.030 * t + px, e)); c = mix(${P.band}, c, smoothstep(0.0245 * t - px, 0.0245 * t + px, e)); c = mix(vec3(0.07, 0.07, 0.13), c, smoothstep(0.0105 * t - px, 0.0105 * t + px, e));
        }
        c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(1.03, 1.0, 0.95), c, 0.8); diffuseColor.rgb = diffuse * c * c * 0.92; }`,
  });
}
