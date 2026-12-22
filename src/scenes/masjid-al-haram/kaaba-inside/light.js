// The light in the room. No lamp is added to the scene (a new light would recompile every material of the mosque): the
// room's materials work it out themselves: daylight from the open doorway, the portable lamps that are carried in when
// the Kaaba is opened, light thrown back by the marble floor, and the corners' shade; `polish` also mirrors the bright
// doorway and the lamps in the stone. The scene's own sun and sky are kept out (they do not reach the room).
import { Vector3, Color } from 'three';
import { DOOR, ROOM as R } from './dims.js';
import { ROT } from '../plan.js';

const U = { uDoor: { value: 0 }, uDay: { value: 1 }, uSky: { value: new Color(1, 1, 1) } };
export const lightUniforms = U;
const N = (v) => v.toFixed(3);
export function inner(m, M, kind = '', o = {}) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { uLamp: M.U.uLamp }, o.uniforms);
    const c = Math.cos(ROT), s = Math.sin(ROT);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying vec3 vLN; varying vec2 vM;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { mat4 iM = modelMatrix;
          #ifdef USE_INSTANCING
            iM = modelMatrix * instanceMatrix;
          #endif
          mat3 iR = mat3(${N(c)}, 0.0, ${N(s)}, 0.0, 1.0, 0.0, ${N(-s)}, 0.0, ${N(c)});
          vL = iR * (iM * vec4(position, 1.0)).xyz; vLN = iR * mat3(iM) * normal; vM = uv; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vL; varying vec3 vLN; varying vec2 vM; uniform float uDoor, uDay, uLamp; uniform vec3 uSky; ${o.uniforms ? 'uniform sampler2D tW;' : ''}
        const vec3 LA = vec3(-2.9, ${N(R.y0 + 3.0)}, 4.2), LB = vec3(1.0, ${N(R.y0 + 3.0)}, -2.5), LD = vec3(${N(R.hx + 0.2)}, ${N(R.y0 + 1.7)}, ${N(DOOR.z)});
        vec3 roomLight(vec3 p, vec3 n) {
          vec3 a = LA - p, b = LB - p, d = LD - p; float ia = dot(a, a), ib = dot(b, b), id = dot(d, d);
          vec3 lamp = vec3(1.0, 0.95, 0.86) * (max(0.0, dot(n, a) / sqrt(ia) * 0.75 + 0.25) * 9.0 / (ia + 5.0) + max(0.0, dot(n, b) / sqrt(ib) * 0.75 + 0.25) * 9.0 / (ib + 5.0));
          vec3 dl = uSky * max(0.0, dot(n, d) / sqrt(id) * 0.8 + 0.2) * max(0.0, d.x / sqrt(id)) * 11.0 / (id + 3.0);
          float up = (p.y - ${N(R.y0)}) / ${N(R.h)};
          vec3 fill = mix(vec3(0.50, 0.50, 0.46), vec3(0.30, 0.36, 0.30), up) * (0.8 + 0.2 * -n.y);
          vec3 q = vec3(${N(R.hx)} - abs(p.x), min(p.y - ${N(R.y0)}, ${N(R.y0 + R.h)} - p.y), ${N(R.hz)} - abs(p.z));
          vec3 w = 1.0 - abs(n); vec3 ao = 1.0 - w * 0.34 * exp(-max(q, 0.0) * 2.4);
          return (lamp * 0.62 + dl * uDoor * uDay + fill * 0.62) * ao.x * ao.y * ao.z;
        }`)
      .replace('#include <lights_fragment_begin>', 'vec3 geometryPosition = - vViewPosition; vec3 geometryNormal = normal; vec3 geometryViewDir = normalize( vViewPosition ); vec3 geometryClearcoatNormal = vec3( 0.0 );\n vec3 irradiance = vec3(0.0); vec3 radiance = vec3(0.0); vec3 clearcoatRadiance = vec3(0.0); vec3 iblIrradiance = vec3(0.0);\n material.dfg = texture2D( dfgLUT, vec2( material.roughness, saturate( dot( geometryNormal, geometryViewDir ) ) ) ).rg;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 kN = normalize(vLN) * (gl_FrontFacing ? 1.0 : -1.0); vec3 kL = roomLight(vL, kN);
        totalEmissiveRadiance += diffuseColor.rgb * (1.0 - metalnessFactor * 0.86) * kL;
        ${kind === 'polish' ? `{ vec3 eye = mat3(${N(c)}, 0.0, ${N(s)}, 0.0, 1.0, 0.0, ${N(-s)}, 0.0, ${N(c)}) * cameraPosition; vec3 v = normalize(vL - eye), r = reflect(v, kN); float fr = 0.045 + 0.6 * pow(1.0 - max(0.0, -dot(v, kN)), 5.0);
          if (r.x > 0.01) { vec3 h = vL + r * ((${N(R.hx)} - vL.x) / r.x); float f = 0.05 + 0.02 * length(h - vL); totalEmissiveRadiance += fr * uSky * uDoor * uDay * 2.6 * smoothstep(${N(DOOR.w / 2)} + f, ${N(DOOR.w / 2)} - f, abs(h.z - ${N(DOOR.z)})) * smoothstep(${N(R.y0 - 0.05)} - f, ${N(R.y0)} + f, h.y) * smoothstep(${N(R.y0 + DOOR.h)} + f, ${N(R.y0 + DOOR.h)} - f, h.y); }
          for (int k = 0; k < 2; k++) { vec3 l = normalize((k == 0 ? LA : LB) - vL); totalEmissiveRadiance += vec3(1.0, 0.95, 0.86) * fr * 14.0 * pow(max(0.0, dot(r, l)), 900.0); } }` : ''}`);
    if (o.map) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', o.map);
    if (o.rough) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', o.rough);
  };
  m.customProgramCacheKey = () => 'mah-room-' + kind; (M.roomMats = M.roomMats || []).push(m); return m;
}
