// The dressed limestone of the platform and steps under the votive columns, close to: buff stone gone grey-brown where rain
// stands and runs (the platform and the foot of each step darkest), fine dark pits in drifts, paler rubbed patches (f047, b041,
// b070). Drawn per pixel over the blocks' own geometry (columns.js), so nothing blurs between the corners of its mesh.
// worn: 1 today, a trace (0.15) in the complete state.
import { stoneMat } from './mats.js';
import { stoneDetail, noiseTex } from './tex.js';
export const meta = {
  id: 'bishapur/ashlar', name: { fa: 'سنگ تراش سکوی ستون‌ها', en: 'Dressed stone of the columns’ platform' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 2, d: 0, h: 2 }, sources: ['f047', 'b041', 'b070', 'places/bishapur/NOTES.md#votive-columns'], budget: { tris: 2 },
};
export function ashlarMat(detail, noise, worn = 1) {
  const m = stoneMat(detail, '#e9dcc3', { scale: 1.3, roughness: 0.93, amp: 0.6, bump: 0.5, vertexColors: true, bounce: true }), base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    base(sh, r); sh.uniforms.uNse = { value: noise };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNse;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 wn = abs(vTN); vec2 q = wn.y > 0.7 ? vTP.xz : vec2(vTP.x * 0.7071 - vTP.z * 0.7071 + (vTP.x + vTP.z) * 0.7071, vTP.y);
          vec4 a = texture2D(uNse, q * 0.23), b = texture2D(uNse, q * 0.71 + 0.31), c = texture2D(uNse, vec2(q.x * 0.9, q.y * 0.12) + 0.17);
          float top = smoothstep(0.5, 0.9, vTN.y), low = 1.0 - smoothstep(0.05, 0.75, vTP.y);
          // the dark crust: in drifts, thickest on the platform, running down from the arrises
          float crust = smoothstep(0.47, 0.66, a.r * 0.62 + b.g * 0.38 + 0.13 * low + 0.05 * top) * 0.62 + smoothstep(0.52, 0.72, c.g) * (1.0 - top) * 0.3;
          float pits = smoothstep(0.62, 0.74, b.b * 0.55 + texture2D(uNse, q * 1.9).g * 0.5) * smoothstep(0.38, 0.6, a.a);
          float pale = smoothstep(0.56, 0.72, b.a) * (1.0 - crust);
          float w = ${worn.toFixed(2)};
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.50, 0.475, 0.45), clamp(crust, 0.0, 1.0) * w) * (1.0 - 0.5 * pits * w) * (1.0 + 0.12 * pale * w); }`);
  };
  m.customProgramCacheKey = () => 'bsp-ashlar-' + worn;
  return m;
}
export function build() { return ashlarMat(stoneDetail(512), noiseTex(512)); }
