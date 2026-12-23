// Light that adds nothing is not worked out: a lamp that is dark by day or too far to reach a point, and the sun where a
// shadow or the surface's own back keeps it out, are left out of the shader's sum. The picture is the same to the last bit; the
// four night lamps alone cost the graphics chip about 1 ms in the daylight view. Each material's own patch runs first.
import { ShaderChunk } from 'three';

const CALL = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
const LIGHTS = ShaderChunk.lights_fragment_begin.replaceAll(CALL, `if ( dot( directLight.color, vec3( 1.0 ) ) > 0.0 && dot( geometryNormal, directLight.direction ) > 0.0 ) { ${CALL} }`);
const seen = new WeakSet();
export function skipDark(root) {
  root.traverse((o) => { for (const m of [].concat(o.material || [])) {
    if (seen.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial) || m.clearcoat > 0) continue; seen.add(m);
    const f = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = function (sh, r) { f.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', LIGHTS); };
    m.customProgramCacheKey = () => `${key}|skip`; m.needsUpdate = true;
  } });
}
