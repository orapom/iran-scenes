// The tomb's marble as it weathers and as it is lit by night: broad tone, grime toward the foot, streaks under ledges;
// after dark the floodlights at the foot of each tier, brightest low and fading upward (r333, s46, c6).
//   bases: heights (in the coordinates used) at which a new row of floodlights stands
//   local: the mesh's own coordinates instead of the world's (for the tomb, which is set in a scaled group)
//   top:   how much of the floodlight the tops catch
//   cols:  distances of the columns from the axis, for the fans of light on the cube
export function tombPatch(m, U, key, { k = 1, bases = [0], local = false, cols = null, top = 0.35 } = {}) {
  const f = (v) => v.toFixed(2);
  let yb = f(bases[0]); for (const b of bases.slice(1)) yb = `(vWq.y < ${f(b)} ? ${yb} : ${f(b)})`;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol, tNoise: { value: U.noise } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq; varying vec3 vNq;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\n${local ? 'vWq = transformed; vNq = normalize(objectNormal);' : 'vWq = (modelMatrix * vec4(transformed, 1.0)).xyz; vNq = normalize(mat3(modelMatrix) * objectNormal);'}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol; uniform sampler2D tNoise; varying vec3 vWq; varying vec3 vNq;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          float tq = abs(vNq.z) > abs(vNq.x) ? vWq.x : vWq.z;
          vec4 nz = texture2D(tNoise, vec2(tq, vWq.y) * 0.04);
          vec4 st = texture2D(tNoise, vec2(tq * 0.9, vWq.y * 0.035));
          diffuseColor.rgb *= 0.9 + 0.16 * nz.r;
          float streak = smoothstep(0.55, 0.8, st.b) * 0.12;                       // thin vertical runs of grime
          diffuseColor.rgb *= 1.0 - streak * vec3(0.9, 1.0, 1.15);
          diffuseColor.rgb *= mix(0.86, 1.0, smoothstep(0.0, 1.4, vWq.y - ${f(bases[0])}));   // dust and splash low down
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float h = max(vWq.y - ${yb}, 0.0);
          float tq = abs(abs(vNq.z) > abs(vNq.x) ? vWq.x : vWq.z);
          float fan = 0.0;
          ${cols ? `if (vWq.y > ${f(bases[bases.length - 1])}) { ${cols.map((c, i) => `float d${i} = tq - ${f(c)}; fan += exp(-d${i} * d${i} * 1.2);`).join(' ')} fan *= exp(-h / 5.0); }` : ''}
          float flood = 0.62 + 0.4 * exp(-h / 5.0) + 0.22 * fan;
          float up = vNq.y > 0.45 ? ${top.toFixed(2)} : 1.0, down = vNq.y < -0.6 ? 1.3 : 1.0;    // tops catch less, soffits glow
          vec3 Lv = normalize(mat3(viewMatrix) * normalize(vec3(vNq.x, 0.0, vNq.z) + vec3(0.0, -0.3, 0.001)));   // the lamps stand before each face, low
          float lam = 0.5 + 0.6 * max(dot(normal, Lv), 0.0);
          totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * ${(0.68 * k).toFixed(3)} * flood * up * down * lam;
        }`);
  };
  m.customProgramCacheKey = () => 'tf-tomb-' + key;
}
