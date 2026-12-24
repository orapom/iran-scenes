// The temple's limestone near by (b088, b042, f272): fine beds lying level, which weather into furrows, pits and thin cracks, more on some blocks than on others; ochre and rust in soft clouds, grey where rain runs.
// Laid on along the temple's own walls; the blocks' tones come from their vertex colours (geom.js). worn: 1 today, a trace in 270.
import { stoneMat } from '../mats.js';
import { stoneDetail, noiseTex } from '../tex.js';
import { GRID } from '../site.js';

export const meta = {
  id: 'bishapur/temple-stone', name: { fa: 'سنگ آهک معبد آناهیتا', en: 'Limestone of the Temple of Anahita' },
  kind: 'material', place: 'bishapur', made: 'code', size: { w: 2, d: 0, h: 2 }, sources: ['b088', 'b042', 'f272', 'f111'], budget: { tris: 2 },
};
export function templeStone(detail, noise, worn = 1) {
  const m = stoneMat(detail, '#f2f0eb', { scale: 0.9, roughness: 0.9, amp: 0.6, vertexColors: true, bounce: true, turn: GRID }), base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    base(sh, r); sh.uniforms.uNse = { value: noise };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNse; float fuH;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 wn = abs(normalize(cross(dFdx(vTP), dFdy(vTP))));   // (by the face itself: the smoothed normals at a block's edge drew the picture out)
          vec2 q = wn.y > 0.7 ? vTP.xz : vec2(wn.x > wn.z ? vTP.z : vTP.x, vTP.y); float side = 1.0 - smoothstep(0.55, 0.8, wn.y), near = smoothstep(26.0, 6.0, length(vViewPosition)), w = ${worn.toFixed(2)};
          vec4 a = texture2D(uNse, q * 0.19 + 0.13), b = texture2D(uNse, q * 0.63 + 0.41), c = texture2D(uNse, vec2(q.x * 0.33, q.y * 2.1)), d = texture2D(uNse, vec2(q.x * 0.9 + 0.3, q.y * 5.3));
          float some = smoothstep(0.42, 0.6, a.g * 0.7 + b.r * 0.32), fur = smoothstep(0.5, 0.74, c.r * 0.72 + d.g * 0.3) * side * some, line = smoothstep(0.05, 0.0, abs(texture2D(uNse, vec2(q.x * 0.12, q.y * 0.8) + 0.2).g - 0.5)) * smoothstep(0.5, 0.66, b.b) * side * some;
          float pit = smoothstep(0.55, 0.78, texture2D(uNse, q * 1.7).g * 0.55 + texture2D(uNse, q * 4.1 + 0.3).r * 0.25 + b.a * 0.22);
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(1.05, 0.965, 0.86), vec3(0.93, 0.93, 0.94), smoothstep(0.4, 0.62, a.r)), 0.8 * w);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, 0.84, 0.6), smoothstep(0.6, 0.74, b.g * 0.6 + a.b * 0.42) * 0.6 * w);   // rust
          diffuseColor.rgb *= 1.0 - w * (0.29 * fur + 0.28 * line + 0.26 * pit);
          fuH = -w * near * smoothstep(0.3, 2.6, length(vViewPosition)) * (fur * 0.02 + line * 0.008 + pit * 0.012); }`)
      .replace('#include <lights_fragment_begin>', `{ vec3 p0 = dFdx(-vViewPosition), p1 = dFdy(-vViewPosition), r1 = cross(p1, normal), r2 = cross(normal, p0); float dt = dot(p0, r1); vec3 gr = sign(dt) * (dFdx(fuH) * r1 + dFdy(fuH) * r2); normal = normalize(abs(dt) * normal - gr); }
        #include <lights_fragment_begin>`);
  };
  m.customProgramCacheKey = () => 'bsp-temple-stone-' + worn; return m;
}
export function build() { return templeStone(stoneDetail(512), noiseTex(512)); }
