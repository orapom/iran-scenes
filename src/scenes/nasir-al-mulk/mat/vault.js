// The prayer hall's vaults (Nasir al-Mulk). The decoration is chosen per surface from where it is (refs r01, r05,
// r08, r11, r13, r16): the arches (within 0.36 m of a column line) are banna'i lozenges with kufic knots, framed along
// their edges by a white-cobalt-white band; the middle aisle's transverse arches carry arabesque cartouches on their
// soffits; the side aisles' bay vaults a darker banna'i net (cobalt lozenges with turquoise stars on buff, r05, r11);
// the middle aisle's shallow domes the rose-pink floral medallion (turned a little differently in each bay), ringed by
// sixteen pointed cells and an eight-pointed star of white-and-cobalt ribs running out to the pendentives (r13, r16).
// Laid by a triplanar projection in world space at the real tile scale. In the shade the glaze reads buff and cool
// blue-black with rose accents (r01, r13, r16); only the sunlit patches go warm.
import { MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { bannaiTexture, floralTexture, medallionTexture } from '../tex.js';
import { HALL } from '../layout.js';

export const meta = {
  id: 'nasir-al-mulk/mat-vault', name: { fa: 'کاشی و معقلی طاق‌های شبستان', en: "Prayer hall vault tiling" }, kind: 'material',
  place: 'nasir-al-mulk', made: 'code', size: null, sources: ['SOURCES.md r01 r05 r08 r11 r13 r16', 'NOTES.md#vaults'],
  budget: { textures: '3 canvases 1024' },
};

export function build(ctx = {}) {
  const U = ctx.U || lightUniforms();
  const bannai = bannaiTexture(), bannai2 = bannaiTexture(1024, 1), floral = floralTexture(), med = medallionTexture();
  const P = HALL.PITCH.toFixed(2), R = HALL.ROWS, H = HALL.IMP / 2;
  return glassPatch(new MeshStandardMaterial({ map: bannai, vertexColors: true, roughness: 0.42, metalness: 0 }), U, {
    key: 'vault3', out: false, uniforms: { tFloral: { value: floral }, tB2: { value: bannai2 }, tMed: { value: med } },
    decl: `uniform sampler2D tFloral, tB2, tMed;
      float archY(float u, float a, float b, float h) {     // the intrados of a two-centred pointed arch springing at 3.64
        float sp = b - a, R = (h * h + sp * sp * 0.25) / sp, c = u < 0.5 * (a + b) ? a + R : b - R, d = u - c;
        return 3.64 + sqrt(max(R * R - d * d, 0.0)); }
      vec3 tri(sampler2D t, vec3 p, vec3 n, float s) {      // triplanar, sharp blend
        vec3 w = pow(abs(n), vec3(8.0)); w /= w.x + w.y + w.z;
        return texture2D(t, p.zy / s).rgb * w.x + texture2D(t, p.xz / s).rgb * w.y + texture2D(t, p.xy / s).rgb * w.z; }`,
    map: `#include <map_fragment>
      { vec3 fn = normalize(cross(dFdx(vWp), dFdy(vWp))), wn = normalize(vWn);
        float az = abs(vWp.z), dX = abs(mod(vWp.x - ${(HALL.PITCH / 2).toFixed(2)}, ${P}) - ${(HALL.PITCH / 2).toFixed(2)}), dZ = min(abs(az - ${R.toFixed(2)}), abs(az - ${HALL.WALL_Y.toFixed(2)})), dA = min(dX, dZ);
        float bay = floor(vWp.x / ${P} + 3.5), bcx = (bay - 3.0) * ${P};
        vec3 c;
        if (dA > 0.355) {
          if (az < ${(R - H).toFixed(2)}) {
            float an = bay * 0.7; vec2 q = mat2(cos(an), -sin(an), sin(an), cos(an)) * vec2(vWp.x - bcx, vWp.z);
            float rr = length(q), th = atan(q.y, q.x);
            vec3 m = texture2D(tMed, q / 3.2 + 0.5).rgb;
            c = tri(map, vWp, wn, 1.6);
            // the ring of sixteen pointed cells round the medallion (r13, r16): each a pointed-arch outline, rose and
            // cobalt alternately on white, its back shaded as if hollowed
            float sec = 6.2831853 / 16.0, k = floor(th / sec), f = th / sec - k - 0.5;
            float cr = (rr - 1.18) / 0.42;
            if (cr > 0.0 && cr < 1.0) {
              float edge = abs(f) * 2.0, tip = 1.0 - pow(edge, 1.6);
              bool inside = cr < 0.25 + 0.75 * tip;
              vec3 cell = mod(k, 2.0) < 1.0 ? vec3(0.86, 0.56, 0.62) : vec3(0.22, 0.34, 0.66);
              vec3 back = mix(vec3(0.93, 0.91, 0.86), cell, 0.55 + 0.45 * smoothstep(0.1, 0.9, cr));
              float line = smoothstep(0.035, 0.0, abs(cr - (0.25 + 0.75 * tip))) + smoothstep(0.05, 0.0, abs(edge - 1.0));
              c = inside ? back * (0.72 + 0.28 * cr) : c;
              c = mix(c, vec3(0.12, 0.16, 0.34), clamp(line, 0.0, 1.0));
            }
            if (rr < 1.18) c = m;
            // the star's ribs: eight white bands edged in cobalt, from the ring out to the bay's corners
            if (rr > 1.55) {
              float s8 = 6.2831853 / 8.0, g = (th / s8 - floor(th / s8) - 0.5) * s8 * rr;
              float b1 = abs(g) - 0.05;
              if (b1 < 0.0) c = vec3(0.9, 0.88, 0.82); else if (b1 < 0.035) c = vec3(0.12, 0.2, 0.48);
            }
          } else c = tri(tB2, vWp, wn, 1.8);
        } else {
          c = tri(map, vWp, wn, 1.6);
          if (dX < 0.3 && az < ${(R - H - 0.07).toFixed(2)} && fn.y < -0.6) c = texture2D(tFloral, vWp.xz / 1.2).rgb;
          // the framing band: along the soffit's edges, and on the arch faces just above the intrados
          float e = -1.0;
          if (fn.y < -0.35) e = dA - 0.255;
          else if (abs(fn.y) < 0.8) {
            float iy;
            if (abs(fn.x) > abs(fn.z)) { float a = az < ${(R - H).toFixed(2)} ? -${(R - H).toFixed(2)} : ${(R + H).toFixed(2)}, b = az < ${(R - H).toFixed(2)} ? ${(R - H).toFixed(2)} : ${HALL.WALL_Y.toFixed(2)}; iy = archY(az < ${(R - H).toFixed(2)} ? vWp.z : az, a, b, (b - a) * 0.66); }
            else iy = archY(vWp.x, bcx - 1.47, bcx + 1.47, 2.058);
            e = 0.085 - (vWp.y - iy);
          }
          if (e > 0.0 && e < 0.085) c = e < 0.02 || e > 0.065 ? vec3(0.8, 0.78, 0.72) : vec3(0.1, 0.18, 0.42);
        }
        // old glaze seen through the hall's dim air: a little dulled and cooled (the buff reads pale, not orange)
        c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 0.64) * vec3(0.86, 0.9, 1.0) * 0.8;
        diffuseColor.rgb = diffuse * c; }`,
  });
}
