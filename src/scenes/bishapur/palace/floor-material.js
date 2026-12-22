// The palace floors' gypsum: pale grey with a rosy cast, rubbed and flecked, crossed today by fine wandering cracks
// (b052, f222, b017); whole when complete. The cracks are thin contour lines of the stone's own noise.
import { stoneMat } from '../mats.js';

export const meta = {
  id: 'bishapur/palace-gypsum', name: { fa: 'گچ کف تالار', en: 'Palace: the gypsum floor' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 6, d: 6, h: 0 },
  sources: ['b052', 'f222', 'b017', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 2 },
};

export function gypsumFloor(detail, worn = true) {
  const m = stoneMat(detail, '#faf7f3', { scale: 0.33, roughness: 0.95, amp: worn ? 0.55 : 0.35, bump: worn ? 0.22 : 0.1, vertexColors: true, bounce: true });
  if (!worn) return m;
  const base = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    base(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float gd = length(vViewPosition), n1 = textureLod(map, vTP.xz * 0.029, 4.0).r + (textureLod(map, vTP.xz * 0.31, 3.0).r - 0.5) * 0.08, n2 = textureLod(map, vTP.zx * 0.025 + 0.4, 4.0).g + (textureLod(map, vTP.zx * 0.27, 3.0).g - 0.5) * 0.08;
        float w1 = fwidth(n1), w2 = fwidth(n2), c1 = 1.0 - smoothstep(0.0, 1.6, abs(n1 - 0.72) / max(w1, 0.0012)), c2 = 1.0 - smoothstep(0.0, 1.6, abs(n2 - 0.7) / max(w2, 0.0012));
        diffuseColor.rgb *= 1.0 - 0.3 * max(c1, c2) * (1.0 - smoothstep(6.0, 26.0, gd));
        float fl = texture2D(map, vTP.xz * 1.7).r; diffuseColor.rgb *= mix(1.0, 0.86 + 0.3 * smoothstep(0.55, 0.95, fl), 1.0 - smoothstep(10.0, 40.0, gd)); }`);
  };
  m.customProgramCacheKey = () => key + '-cracks';
  return m;
}
export function build(ctx = {}) { return gypsumFloor(ctx.detail); }
