// The light the pale ground throws back, for everything that stands or lies on it: one uniform, set by the scene each frame.
import { Color } from 'three';
export const LIGHT = { bounce: { value: new Color(0, 0, 0) } };
export function bounced(m) {
  const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { old?.call(m, s, r); s.uniforms.bounce = LIGHT.bounce; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 bounce;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * bounce * 0.8;'); };
  m.customProgramCacheKey = () => 'sokhteh-bounced-' + m.type + (m.flatShading ? 'f' : '') + (old && old.toString().length > 60 ? old.toString().length : ''); return m;
}
