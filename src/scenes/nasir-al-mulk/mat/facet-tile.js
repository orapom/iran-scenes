// The tiles of the muqarnas hoods and of the star vault (Nasir al-Mulk): every facet a tile cut to its shape, a black, a
// yellow and a white line round it, a small painted medallion in scrollwork on a pale ground, and in the star facets a cut-tile
// star of black and white round a turquoise heart (r33, r34 from below; r35, r37: greener edges, warmer grounds). The distances
// to the edges and the place on the facet come from ../facets.js. Two colourings: 'blue' (south iwan, portal), 'pink' (north).
import { MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { groundTex } from '../tex/panels.js';
import { domeFloralTexture } from '../tex/vaults.js';

export const meta = {
  id: 'nasir-al-mulk/mat-facet-tile', name: { fa: 'کاشی مقرنس و رسمی‌بندی', en: 'Muqarnas and star-vault tiles' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r19 r30 r31 r33 r34 r35 r37', 'NOTES.md#muqarnas'], budget: { textures: '2 canvases (shared)' },
};
const PAL = {   // line outside, the coloured band, line inside; the grounds; the star's heart
  blue: { band: 'vec3(0.83, 0.62, 0.13)', g: ['vec3(0.80, 0.80, 0.90)', 'vec3(0.93, 0.88, 0.80)', 'vec3(0.66, 0.72, 0.88)', 'vec3(0.90, 0.76, 0.80)'], heart: 'vec3(0.05, 0.50, 0.60)' },
  pink: { band: 'vec3(0.34, 0.60, 0.50)', g: ['vec3(0.93, 0.80, 0.66)', 'vec3(0.90, 0.70, 0.68)', 'vec3(0.95, 0.88, 0.70)', 'vec3(0.74, 0.72, 0.80)'], heart: 'vec3(0.10, 0.50, 0.52)' },
};
const cache = {};
export function build(ctx = {}, palette = 'blue', sky = 1.0) {
  const P = PAL[palette] || PAL.blue, key = palette + sky;
  return cache[key] ||= glassPatch(new MeshStandardMaterial({ map: groundTex('cream'), vertexColors: true, roughness: 0.4 }), ctx.U || lightUniforms(), {
    key: 'facet-' + key, sky, out: 'auto', uniforms: { tDome: { value: domeFloralTexture() } },
    vdecl: 'attribute vec4 aEdge, aTile; attribute float aRho; varying vec4 vEdge, vTile; varying float vRho;', vmain: 'vEdge = aEdge; vTile = aTile; vRho = aRho;',
    decl: 'uniform sampler2D tDome; varying vec4 vEdge, vTile; varying float vRho;',
    map: `#include <map_fragment>
      { float e = min(min(vEdge.x, vEdge.y), min(vEdge.z, vEdge.w)), px = fwidth(e) + 1e-5, R = vRho, kind = floor(vTile.z + 0.5), h = vTile.w; vec2 q = vTile.xy;
        vec3 ground = h < 0.36 ? ${P.g[0]} : h < 0.62 ? ${P.g[1]} : h < 0.84 ? ${P.g[2]} : ${P.g[3]}; ground = mix(ground, ${P.g[1]}, 0.3);
        vec3 fl = sqrt(texture2D(map, q / 0.46 + h * 7.0).rgb), c = ground * mix(vec3(1.0), fl / vec3(0.89, 0.83, 0.71), 0.85);   // (the colours here are display values, squared at the end)
        // the medallion in the middle
        float m = length(q / vec2(0.62, 0.86)) / max(R, 0.03), mw = fwidth(m) + 1e-4;
        vec3 md = mix(h < 0.5 ? vec3(0.13, 0.20, 0.46) : vec3(0.56, 0.17, 0.30), sqrt(texture2D(map, q / 0.3 + 0.37).rgb), 0.6);
        if (kind != 2.0 && kind != 4.0 && kind != 6.0) { c = mix(c, vec3(0.95, 0.90, 0.76), smoothstep(0.52 + mw, 0.52 - mw, m) * 0.8); c = mix(c, md, smoothstep(0.43 + mw, 0.43 - mw, m) * 0.75); }
        if (kind == 2.0) {   // the cut-tile star
          float a = atan(q.x, q.y), r = length(q) / max(R, 0.03), w = fwidth(r) + 1e-4, n = 10.0, s = abs(fract(a / 6.2831853 * n + 0.5) - 0.5) * 2.0;
          float star = 0.96 - 0.34 * s, inner = 0.40 + 0.10 * (1.0 - s);
          vec3 k = mix(vec3(0.94, 0.92, 0.86), vec3(0.05, 0.05, 0.09), smoothstep(0.62, 0.50, abs(r - 0.66) / 0.2) * smoothstep(0.86, 0.72, abs(s * 2.0 - 1.0)));
          k = mix(k, ${P.heart}, smoothstep(inner + w, inner - w, r)); k = mix(k, vec3(0.94, 0.92, 0.86), smoothstep(0.05 + w, 0.05, abs(r - inner - 0.03)) * 0.9);
          c = mix(c, k, smoothstep(star + w, star - w, r)); c = mix(c, ${P.band}, smoothstep(0.045 + w, 0.045 - w, abs(r - star)));
        }
        if (kind == 4.0 || kind == 6.0) { vec2 d = q / max(R, 0.05) * 0.5 + 0.5; c = sqrt(texture2D(tDome, d).rgb) * 1.1; float rr = length(q) / max(R, 0.05), w = fwidth(rr); if (kind == 6.0) { c = mix(c, ${P.band}, smoothstep(0.945 - w, 0.945 + w, rr)); c = mix(c, vec3(0.08, 0.08, 0.13), smoothstep(0.985 - w, 0.985 + w, rr)); } }
        else {   // the lines round the tile, thinner on small ones; far off they melt into the ground
          float t = clamp(R / 0.11, 0.45, kind == 5.0 ? 2.2 : 1.0);
          c = mix(vec3(0.94, 0.91, 0.82), c, smoothstep(0.0215 * t - px, 0.0215 * t + px, e)); c = mix(${P.band}, c, smoothstep(0.0175 * t - px, 0.0175 * t + px, e)); c = mix(vec3(0.07, 0.07, 0.13), c, smoothstep(0.0065 * t - px, 0.0065 * t + px, e));
        }
        diffuseColor.rgb = diffuse * c * c * 1.12; }`,
  });
}
