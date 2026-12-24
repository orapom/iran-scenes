// The light of the tomb chamber on everything there that is not mirror: marble, wood, cloth, beaten metal (measured on int2015-1 and pano2014). The great chandelier, the green lamp over the
// zarih and, by day, the south door are its lamps; what is far from them or looks away lies in half dark. Outside the chamber nothing changes, so the halls and porticos may use the same materials.
//   tombShade(material, { metal })      metal: deeper hollows and brighter edges, as beaten gold has
const BOX = `step(abs(vTs.x), 9.2) * step(-8.42, vTs.z) * step(vTs.z, 5.56) * step(vTs.y, 17.6)`;
export function tombShade(m, o = {}) {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { was?.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTs, vTn;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 tp = vec4(transformed, 1.0); vec3 tn = normal;
      #ifdef USE_INSTANCING
      tp = instanceMatrix * tp; tn = mat3(instanceMatrix) * tn;
      #endif
      vTs = (modelMatrix * tp).xyz; vTn = mat3(modelMatrix) * tn; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTs, vTn;').replace('#include <opaque_fragment>', `if (${BOX} > 0.5) { vec3 n = normalize(vTn), a = vec3(0.0, 4.7, 0.0) - vTs, g = vec3(0.0, 4.5, -4.4) - vTs, d = vec3(0.0, 1.4, 5.7) - vTs; if (dot(n, cameraPosition - vTs) < 0.0) n = -n;
      float da = dot(a, a), dg = dot(g, g), dd = dot(d, d); vec3 e = vec3(0.3) + vec3(1.0, 0.93, 0.82) * 1.7 * (0.3 + 0.7 * max(0.0, dot(n, a) / sqrt(da))) / (1.0 + 0.16 * da) + vec3(0.35, 1.0, 0.6) * 0.45 * (0.35 + 0.65 * max(0.0, dot(n, g) / sqrt(dg))) / (1.0 + 0.6 * dg) + vec3(0.9, 0.96, 1.05) * 0.5 * (0.3 + 0.7 * max(0.0, dot(n, d) / sqrt(dd))) / (1.0 + 0.2 * dd);
      ${o.metal ? 'float l = dot(outgoingLight, vec3(0.3, 0.59, 0.11)); outgoingLight *= mix(0.34, 1.9, smoothstep(0.04, 0.75, l));' : ''} outgoingLight *= e; }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => key() + '-tomb-shade' + (o.metal ? 'm' : ''); return m;
}
