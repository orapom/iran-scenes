// The palace floors' gypsum: pale grey with a rosy cast, rubbed and flecked, crossed today by fine wandering cracks
// (b052, f222, b017); whole when complete. The cracks are thin contour lines of the stone's own noise.
import { MeshStandardMaterial } from 'three';
import { stoneMat } from '../mats.js';

export const meta = {
  id: 'bishapur/palace-gypsum', name: { fa: 'گچ کف تالار', en: 'Palace: the gypsum floor' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 6, d: 6, h: 0 },
  sources: ['b052', 'f222', 'b017', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 2 },
};

export function gypsumFloor(detail, worn = true) {
  const m = stoneMat(detail, '#faf7f3', { scale: 0.33, roughness: 0.95, amp: worn ? 0.4 : 0.35, bump: worn ? 0.1 : 0.1, vertexColors: true, bounce: true });
  if (!worn) return m;
  const night = m.userData.night = { value: 0 }, base = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    base(sh, r);
    sh.uniforms.uNight = night; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float gd = length(vViewPosition), n1 = textureLod(map, vTP.xz * 0.029, 4.0).r + (textureLod(map, vTP.xz * 0.31, 3.0).r - 0.5) * 0.08, n2 = textureLod(map, vTP.zx * 0.025 + 0.4, 4.0).g + (textureLod(map, vTP.zx * 0.27, 3.0).g - 0.5) * 0.08;
        float w1 = fwidth(n1), w2 = fwidth(n2), c1 = 1.0 - smoothstep(0.0, 1.6, abs(n1 - 0.72) / max(w1, 0.0012)), c2 = 1.0 - smoothstep(0.0, 1.6, abs(n2 - 0.7) / max(w2, 0.0012));
        diffuseColor.rgb *= 1.0 - 0.3 * max(c1, c2) * (1.0 - smoothstep(6.0, 26.0, gd));
        float fl = texture2D(map, vTP.xz * 1.7).r; diffuseColor.rgb *= mix(1.0, 0.86 + 0.3 * smoothstep(0.55, 0.95, fl), 1.0 - smoothstep(10.0, 40.0, gd));
        // white scuffs where the surface is rubbed bare, and dark worn hollows (b052, f003)
        float s1 = texture2D(map, vTP.xz * 0.083 + 0.21).g * 0.55 + texture2D(map, vTP.zx * 0.37).g * 0.45, s2 = texture2D(map, vTP.xz * 0.051 + 0.63).g * 0.6 + texture2D(map, vTP.zx * 0.47).g * 0.4;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.845, 0.82), 0.45 * smoothstep(0.74, 0.785, s1)); diffuseColor.rgb *= 1.0 - 0.2 * smoothstep(0.675, 0.635, s2);
        // no green by moonlight
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))), uNight * 0.85); }`);
  };
  m.customProgramCacheKey = () => key + '-cracks';
  return m;
}
export function build(ctx = {}) { return ctx.detail ? gypsumFloor(ctx.detail) : new MeshStandardMaterial({ color: 0xd8d0c8, roughness: 0.95 }); }
