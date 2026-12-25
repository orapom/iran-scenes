// Rooms keep their own light: the sky's grade (src/lib/sky/grade.js) dyes every lit material by the hour, gold before sunset and blue after it. Under lamps, behind walls,
// that turned white shirts orange and silver brown, while the mirrors and the plain rooms, which light themselves, stayed as they were. Only a fifth of the hour's colour gets in.
//   indoors(material) before its first compiling; the grade leaves a shader alone that already asks for `uSkyGrade`, and lends it its uniform
import { Color } from 'three';

const WHITE = { value: new Color(1, 1, 1) }, done = new WeakSet();
export function indoors(m) {
  if (!m || done.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) return m; done.add(m);
  const f = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = function (sh, r) { f?.call(this, sh, r); sh.uniforms.uSkyGrade ||= WHITE; if (sh.fragmentShader.includes('uSkyGrade')) sh.fragmentShader = sh.fragmentShader.replace('gl_FragColor.rgb *= uSkyGrade;', 'gl_FragColor.rgb *= mix(vec3(1.0), uSkyGrade, 0.2);'); else sh.fragmentShader = 'uniform vec3 uSkyGrade;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb *= mix(vec3(1.0), uSkyGrade, 0.2);\n#include <tonemapping_fragment>'); };
  m.customProgramCacheKey = () => key() + '-indoors'; return m;
}
