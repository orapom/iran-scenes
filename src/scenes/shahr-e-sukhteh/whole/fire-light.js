// Firelight on what stands in the city: the light baked at the corners of rooms and courts (light-in.js: attribute aG), and up to four fires or lit
// doorways in the open near the visitor, worked out per pixel. One set of uniforms for the ground's material and all others here; fire.js sets it.
import { Vector4, Color, ShaderChunk } from 'three';
export const FIRES = 4;
export const FIRE = { at: { value: Array.from({ length: FIRES }, () => new Vector4(0, -99, 0, 0)) }, way: { value: Array.from({ length: FIRES }, () => new Vector4(0, 0, -9, 0)) }, glow: { value: 0 }, t: { value: 0 }, col: { value: new Color(1.0, 0.53, 0.235) }, dark: { value: 0 } };
export const uniforms = (u) => { u.uFireAt = FIRE.at; u.uFireWay = FIRE.way; u.uGlow = FIRE.glow; u.uFireT = FIRE.t; u.uFireCol = FIRE.col; u.uDark = FIRE.dark; };
export const VERT = ['attribute float aG; varying float vG;', 'vG = aG;'];
// firelight(place, normal): what the fires give there, before the colour of the surface
export const FRAG = `varying float vG; uniform vec4 uFireAt[${FIRES}], uFireWay[${FIRES}]; uniform float uGlow, uFireT, uDark; uniform vec3 uFireCol;
  vec3 firelight(vec3 p, vec3 n) { float s = vG * 2.0 * uGlow * (0.93 + 0.07 * sin(uFireT * 9.0 + p.x * 0.13) * sin(uFireT * 5.3 + p.z * 0.11));
    if (uDark > 0.01) for (int i = 0; i < ${FIRES}; i++) { vec3 l = uFireAt[i].xyz - p; float d2 = dot(l, l); if (d2 > 150.0 || uFireAt[i].w <= 0.0) continue; float d = sqrt(d2), k = 1.0; if (uFireWay[i].z > -2.0) k = smoothstep(uFireWay[i].z - 0.12, uFireWay[i].z + 0.16, dot(-l.xz, uFireWay[i].xy) / max(0.05, length(l.xz))); s += uFireAt[i].w * k * ((uFireWay[i].z > -2.0 ? 0.0 : 0.2) + 0.8 * max(0.0, dot(n, l) / d)) / (0.6 + d2) * smoothstep(150.0, 60.0, d2); }
    return uFireCol * s; }`;
export const NO_POINTS = ShaderChunk.lights_fragment_begin.replace('( NUM_POINT_LIGHTS > 0 ) && defined', '( 0 > 1 ) && defined');
// a plain lit material that takes this light; point lights are left out (they are for people and animals only: life/index.js)
export function fired(m) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { old?.call(m, s, r); uniforms(s.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERT[0]} varying vec3 vFP, vFN;`).replace('#include <project_vertex>', `#include <project_vertex>\n${VERT[1]} { mat4 wm = modelMatrix;\n#ifdef USE_INSTANCING\n wm = modelMatrix * instanceMatrix;\n#endif\n vFP = (wm * vec4(transformed, 1.0)).xyz; vFN = mat3(wm) * objectNormal; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG} varying vec3 vFP, vFN;`).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * firelight(vFP, normalize(vFN));').replace('#include <lights_fragment_begin>', NO_POINTS); };
  m.customProgramCacheKey = () => 'fired-3-' + (key ? key() : m.type); return m;
}
