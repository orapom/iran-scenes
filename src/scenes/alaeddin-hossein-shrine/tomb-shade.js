// The light of the mirrored rooms on everything there that is not mirror: marble, wood, cloth, beaten metal (measured on int2015-1, pano2014, dh-pierhall-1, -3 and -4). In the tomb chamber the great chandelier, the green
// lamp over the zarih and, by day, the south door are its lamps; in the halls of piers the two tulip lamps of the nave and the small ones of the aisles; what is far from them, looks away or stands on the floor's edge
// lies in half dark. Outside these rooms nothing changes, so the great hall and the porticos may use the same materials.
//   tombShade(material, { metal })      metal: its brightest places bent down: old gilt is satin, not chrome (bl17: a tenth of the cornice under 85, a tenth over 159)
import { PIERS } from './inner-plan.js';

const f = (v) => Number(v).toFixed(3), Q = PIERS;
const BOX = `step(abs(vTs.x), 9.2) * step(-8.42, vTs.z) * step(vTs.z, 5.56) * step(vTs.y, 17.6)`, PIER_BOX = `abs(vTs.x) > ${f(Q.x0 - 0.02)} && abs(vTs.x) < ${f(Q.x1 + 0.3)} && vTs.z > ${f(Q.zn - 0.3)} && vTs.z < ${f(Q.zs + 0.3)} && vTs.y < 9.5`;
export function tombShade(m, o = {}) {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { was?.call(m, sh, r); sh.uniforms.uBeaten = { value: o.metal ? 1 : 0 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTs, vTn;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 tp = vec4(transformed, 1.0); vec3 tn = normal;
      #ifdef USE_INSTANCING
      tp = instanceMatrix * tp; tn = mat3(instanceMatrix) * tn;
      #endif
      vTs = (modelMatrix * tp).xyz; vTn = mat3(modelMatrix) * tn; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTs, vTn; uniform float uBeaten;').replace('#include <opaque_fragment>', `if (${BOX} > 0.5) { vec3 n = normalize(vTn), a = vec3(0.0, 4.7, 0.0) - vTs, g = vec3(0.0, 4.5, -4.4) - vTs, d = vec3(0.0, 1.4, 5.7) - vTs; if (dot(n, cameraPosition - vTs) < 0.0) n = -n;
      float da = dot(a, a), dg = dot(g, g), dd = dot(d, d); vec3 e = vec3(0.3) + vec3(1.0, 0.97, 0.91) * 1.7 * (0.3 + 0.7 * max(0.0, dot(n, a) / sqrt(da))) / (1.0 + 0.16 * da) + vec3(0.35, 1.0, 0.6) * 0.45 * (0.35 + 0.65 * max(0.0, dot(n, g) / sqrt(dg))) / (1.0 + 0.6 * dg) + vec3(0.9, 0.96, 1.05) * 0.5 * (0.3 + 0.7 * max(0.0, dot(n, d) / sqrt(dd))) / (1.0 + 0.2 * dd);
      if (uBeaten > 0.5) { float l = dot(outgoingLight, vec3(0.3, 0.59, 0.11)); outgoingLight *= mix(0.68, 1.5, smoothstep(0.05, 0.62, l)); outgoingLight = outgoingLight / (1.0 + 0.32 * dot(outgoingLight, vec3(0.333))) * 1.1; } outgoingLight = outgoingLight * e + vec3(0.028, 0.031, 0.029); }   // the mirrors' own faint light over everything
      else if (${PIER_BOX}) { vec3 n = normalize(vTn), p = vec3(abs(vTs.x), vTs.yz); n.x *= vTs.x < 0.0 ? -1.0 : 1.0; vec3 w = vec3(cameraPosition.x * (vTs.x < 0.0 ? -1.0 : 1.0), cameraPosition.yz) - p; if (dot(n, w) < 0.0) n = -n; float e = 0.46;
        for (int i = 0; i < 4; i++) { vec3 a = (i == 0 ? vec3(11.9, 5.6, ${f(Q.ax)}) : i == 1 ? vec3(17.1, 5.6, ${f(Q.ax)}) : i == 2 ? vec3(17.1, 3.9, -11.6) : vec3(17.1, 3.9, -25.4)) - p; float d2 = dot(a, a); e += (i < 2 ? 1.25 : 0.7) * (0.25 + 0.75 * max(0.0, dot(n, a) / sqrt(d2))) / (1.0 + (i < 2 ? 0.05 : 0.11) * d2); }
        e *= mix(1.0, 0.66 + 0.34 * smoothstep(0.0, 0.7, p.y), 1.0 - abs(n.y)); outgoingLight *= mix(vec3(0.97, 0.97, 0.97), vec3(0.98, 1.0, 1.05), min(1.0, e)) * e; }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => key() + '-tomb-shade'; return m;
}
