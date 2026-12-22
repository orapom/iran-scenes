// The prayer hall's walls (Nasir al-Mulk): buff brick over a grey stone dado (r01, r05, r08); in the middle of each bay
// of the west wall a narrow pointed tile panel (r01, r04, r11); the south (qibla) wall tiled all over, its blind arches
// framed in bands (r10, r11, r13); on the north wall a framed panel at the end of the middle aisle (r08).
import { MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { brickTexture } from '../tex.js';
import { qiblaWallTexture, Q } from '../tex/qibla-wall.js';
import { wallPanel } from '../tex/wall-panels.js';
import { HALL, WIN } from '../layout.js';

export const meta = {
  id: 'nasir-al-mulk/mat-hall-wall', name: { fa: 'دیوار شبستان', en: 'Prayer hall walls' }, kind: 'material', place: 'nasir-al-mulk',
  made: 'code', size: null, sources: ['SOURCES.md r01 r04 r05 r08 r10 r11 r13 p02', 'NOTES.md#hall'], budget: { textures: '4 canvases, 110 to 1140 px' },
};
export function build(ctx = {}) {
  const brick = brickTexture();
  return glassPatch(new MeshStandardMaterial({ map: brick, vertexColors: true, roughness: 0.8 }), ctx.U || lightUniforms(), {
    key: 'wall3', uniforms: { tQ: { value: qiblaWallTexture() }, tN: { value: wallPanel(2.6, 2.9, 'lav', 4, 230) }, tP: { value: wallPanel(0.42, 1.0, 'gold', 1, 420) }, tW: { value: wallPanel(0.88, 2.2, 'cobalt', 2, 300) } }, sky: 0.8,
    decl: `uniform sampler2D tQ, tN, tP, tW;
      // a pointed head's height at u (half width w): 1 in the middle, 0 at the jambs
      float headAt(float u, float w) { float q = clamp(1.0 - abs(u) / w, 0.0, 1.0); return q < 0.18 ? sqrt(q / 0.18) * 0.5 : 0.5 + 0.5 * (q - 0.18) / 0.82; }
      // a tile border by the distance inside its edge: cream, cobalt with gold dots, cream, turquoise
      vec4 band(float e, float s) { if (e < 0.0 || e > 0.16) return vec4(0.0); vec3 c = e < 0.015 || (e > 0.115 && e < 0.13) ? vec3(0.82, 0.74, 0.55) : e < 0.115 ? mix(vec3(0.1, 0.16, 0.38), vec3(0.75, 0.42, 0.5), smoothstep(0.034, 0.028, length(vec2(e - 0.065, (fract(s * 9.0) - 0.5) / 9.0)))) : vec3(0.12, 0.42, 0.45); return vec4(c, 1.0); }`,
    map: `vec3 wn = abs(normalize(vWn)); vec2 wq = wn.y > 0.7 ? vWp.xz : wn.x > wn.z ? vWp.zy : vWp.xy;
      vec3 wc = texture2D(map, wq / 2.2).rgb; float dA0 = 0.98, X = -vWp.x;   // X: toward the north, so the qibla wall is at X < 0
      if (vWp.y < dA0 && vWp.z > ${(-HALL.WALL_Y - HALL.T_WALL + 0.02).toFixed(2)}) {
        float blk = 0.95 + 0.07 * fract(sin(floor((vWp.x + vWp.z) / 1.3) * 12.9898) * 43758.5);
        wc = vec3(0.5, 0.47, 0.41) * blk * (0.92 + 0.16 * texture2D(map, wq * 1.7).r);
        if (vWp.y > dA0 - 0.04) wc *= 0.72;
      } else if (X < ${(-HALL.END_X + 0.02).toFixed(2)} && X > ${(-HALL.END_X - 0.7).toFixed(2)} && abs(vWp.z) < ${(HALL.WALL_Y + 0.02).toFixed(2)}) {     // the qibla wall
        vec2 g = vec2(dFdx(vWp.z), dFdy(vWp.z)) / ${Q.w.toFixed(3)}, h = vec2(dFdx(vWp.y), dFdy(vWp.y)) / ${(Q.y1 - Q.y0).toFixed(3)};
        wc = textureGrad(tQ, vec2(abs(vWp.z) / ${Q.w.toFixed(3)}, (vWp.y - ${Q.y0.toFixed(3)}) / ${(Q.y1 - Q.y0).toFixed(3)}), vec2(g.x, h.x), vec2(g.y, h.y)).rgb;
        if (wn.x < 0.5) wc = vec3(0.10, 0.40, 0.43);                                         // the arches' reveals: plain turquoise
        if (X < ${(-HALL.END_X - 0.14).toFixed(2)}) wc = texture2D(tP, vec2((wn.x > 0.5 ? vWp.z + 0.62 : vWp.x - ${HALL.END_X.toFixed(2)}) / 0.4133, (vWp.y - 0.98) / 0.99)).rgb;   // the mihrab's niche, tall narrow panels
      } else if (vWp.z > ${(HALL.WALL_Y + 0.15).toFixed(2)} && vWp.z < ${(HALL.WALL_Y + 0.4).toFixed(2)}) {                                    // the west wall's panels
        float dx = mod(vWp.x + ${(3.5 * HALL.PITCH).toFixed(3)}, ${HALL.PITCH.toFixed(3)}) - ${(HALL.PITCH / 2).toFixed(3)}, e = min(min(0.44 - abs(dx), vWp.y - 1.12), 2.95 + 0.45 * headAt(dx, 0.44) - vWp.y);
        if (e > 0.0) { vec4 b = band(e * 1.25, vWp.y); wc = b.a > 0.0 ? b.rgb : texture2D(tW, vec2(dx / 0.88 + 0.5, (vWp.y - 1.12) / 2.3)).rgb; }
      } else if (X > ${(HALL.END_X + 0.03).toFixed(2)} && X < ${(HALL.END_X + 0.12).toFixed(2)} && abs(vWp.z) < 1.31) {  // the north wall's panel
        wc = texture2D(tN, vec2(vWp.z / 2.6 + 0.5, (vWp.y - 0.98) / 2.95)).rgb;
      }
      diffuseColor.rgb = diffuse * wc;`,
  });
}
