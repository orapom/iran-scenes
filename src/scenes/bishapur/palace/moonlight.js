// By moonlight the eye sees almost no colour: the palace's own materials lose theirs with the night, so the stones do not
// stay cream and rosy on blue ground, nor the far walls yellow. Laid over any of the palace's materials.
import { MeshStandardMaterial } from 'three';

export const meta = {
  id: 'bishapur/palace-moonlight', name: { fa: 'رنگ‌باختن سنگ‌ها در مهتاب', en: 'Palace: colours fading in moonlight' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 0, d: 0, h: 0 },
  sources: ['places/bishapur/NOTES.md#palace'],
  budget: { tris: 2 },
};

export const NIGHT = { value: 0 };   // one switch for all of them, set by the palace's applyColors
export function moonlit(m) {
  if (!m) return m; const base = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r); sh.uniforms.uMoon = NIGHT;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMoon;')
      .replace('#include <roughnessmap_fragment>', 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))) * vec3(0.93, 0.99, 1.1), uMoon * 0.82);\n#include <roughnessmap_fragment>');
  };
  m.customProgramCacheKey = () => key + '-moon'; return m;
}
export function build() { return moonlit(new MeshStandardMaterial({ color: 0xd8cbb4, roughness: 0.95 })); }
