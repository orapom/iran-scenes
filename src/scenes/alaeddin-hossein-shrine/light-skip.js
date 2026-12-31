// Light that adds nothing is not worked out: a lamp that is dark by day or too far to reach a point, and the sun where a
// shadow or the surface's own back keeps it out, are left out of the shader's sum. The picture is the same to the last bit; the
// four night lamps alone cost the graphics chip about 1 ms in the daylight view. Each material's own patch runs first.
import { ShaderChunk } from 'three';

const CALL = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
// closed boxes that keep the sun out of the tomb and the halls: x0, x1, z0, z1, from the ground up to LID_H; one lies flat over the way in (alaeddin-hossein-shrine.js casts shadow with them)
export const LIDS = [[-9.25, 9.25, -9, 5.75], [-9.25, 9.25, 5.75, 7.7, 'flat'], [-25.3, 24.9, -82, -8.9], [-25.3, 16.4, -87.6, -82]], LID_H = 11.8;
// The shadow's picture is not asked where the surface looks away from the sun, nor half a metre inside such a box's walls and lid (the ground belongs to it: the sun never stands lower than 17 degrees), where it always says shadow; and a dark lamp is passed over before its way to the point is reckoned
const g = (v) => Number(v).toFixed(2), IN = LIDS.filter((b) => !b[4]).map(([a, b, c, d]) => `all( lessThan( abs( lidP - vec3( ${g((a + b) / 2)}, ${g((LID_H - 0.6) / 2)}, ${g((c + d) / 2)} ) ), vec3( ${g((b - a) / 2 - 0.5)}, ${g((LID_H - 0.4) / 2)}, ${g((d - c) / 2 - 0.5)} ) ) )`).join(' || ');
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('light-skip: three.js writes its lights otherwise now: ' + a.slice(0, 60)); return s.replace(a, () => b); };
let L = swap(ShaderChunk.lights_fragment_begin, 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]', 'directLight.color *= ( directLight.visible && receiveShadow ) ? ( lidIn || dot( geometryNormal, directLight.direction ) <= 0.0 ) ? 0.0 : getShadow( directionalShadowMap[ i ]');
L = swap(L, 'IncidentLight directLight;', `IncidentLight directLight; vec3 lidP = cameraPosition + geometryPosition * mat3( viewMatrix ); bool lidIn = ${IN};`);
{ const a = 'pointLight = pointLights[ i ];', i = L.indexOf(a), j = L.indexOf('#pragma unroll_loop_end', i), k = L.lastIndexOf('}', j); if (i < 0 || j < 0) throw new Error('light-skip: no loop over the lamps'); L = L.slice(0, i) + a + ' if ( pointLight.color.r + pointLight.color.g + pointLight.color.b > 0.0 ) {' + L.slice(i + a.length, k) + '}\n' + L.slice(k); }
export const LIGHTS = L.replaceAll(CALL, `if ( dot( directLight.color, vec3( 1.0 ) ) > 0.0 && dot( geometryNormal, directLight.direction ) > 0.0 ) { ${CALL} }`);
const seen = new WeakSet();
export function skipDark(root) {
  root.traverse((o) => { for (const m of [].concat(o.material || [])) {
    if (seen.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial) || m.clearcoat > 0) continue; seen.add(m);
    const f = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = function (sh, r) { f.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', LIGHTS); };
    m.customProgramCacheKey = () => `${key}|skip`; m.needsUpdate = true;
  } });
}
