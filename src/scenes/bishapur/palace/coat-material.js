// The old gypsum coat left on the palace's niches, the door's reveals and the court's piers today: pale grey-buff, fine
// cracks, and patches where its skin has flaked off down to a rougher, darker coat (f003, f029, f190).
import { MeshStandardMaterial } from 'three';
import { stoneMat } from '../mats.js';

export const meta = {
  id: 'bishapur/palace-coat', name: { fa: 'اندود گچ کهنهٔ دیوارها', en: 'Palace: the old gypsum coat' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 3, d: 0, h: 3 },
  sources: ['f003', 'f029', 'f190', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 2 },
};

export function coatMat(detail) {
  const m = stoneMat(detail, '#f4eee4', { scale: 0.8, roughness: 0.96, amp: 0.55, bump: 0.35, vertexColors: true, bounce: true }), base = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    base(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 q = abs(vTN.y) > 0.6 ? vTP.xz : abs(vTN.x) > abs(vTN.z) ? vTP.zy : vTP.xy; float gd = length(vViewPosition), nr = 1.0 - smoothstep(8.0, 30.0, gd);
        float f1 = textureLod(map, q * 0.17 + 0.13, 3.0).g * 0.62 + textureLod(map, q * 0.71, 2.0).g * 0.38, off = smoothstep(0.632, 0.645, f1), lip = smoothstep(0.615, 0.632, f1) * (1.0 - off);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.74, 0.71, 0.67) * (0.7 + 0.45 * texture2D(map, q * 2.3).g), off); diffuseColor.rgb *= 1.0 + 0.1 * lip;
        float n1 = textureLod(map, q * 0.06 + 0.7, 4.0).r + (textureLod(map, q * 0.6, 2.0).r - 0.5) * 0.1, c1 = 1.0 - smoothstep(0.0, 1.5, abs(n1 - 0.6) / max(fwidth(n1), 0.0015));
        diffuseColor.rgb *= 1.0 - 0.28 * c1 * nr * (1.0 - off); }`);
  };
  m.customProgramCacheKey = () => key + '-coat'; return m;
}
export function build(ctx = {}) { return ctx.detail ? coatMat(ctx.detail) : new MeshStandardMaterial({ color: 0xb9ab98, roughness: 0.95 }); }
