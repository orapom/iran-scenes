// The long grey mountain behind the cliff: stepped beds under a level crest, gullies and screes, about 450 m further back.
import { MeshStandardMaterial, Color } from 'three';
import { noise2, fbm } from '../../tex.js';
import { shared } from './context.js';
import { rockHeights, rockSkin, MASSIF } from './rock.js';
import { axis, gridGeo } from './grid.js';
import { sm } from './site.js';

export const meta = {
  id: 'taq-e-bostan/massif', name: { fa: 'کوه پشت طاق بستان', en: 'The mountain behind' }, kind: 'terrain', place: 'taq-e-bostan', made: 'code',
  size: { w: 1040, d: 320, h: 300 }, sources: ['places/taq-e-bostan/NOTES.md', 'refs wm-01'], budget: { tris: 60000 },
};
const CREST = [[-420, 262], [-72, 250], [18, 253], [71, 244], [129, 226], [182, 207], [309, 196], [450, 176], [620, 120]];
export function build(ctx) {
  const T = shared(ctx), R = MASSIF, Z = rockHeights(ctx.renderer, R, 520, 160, true), skin = rockSkin(ctx.renderer, R, T.half ? 1024 : 2048, T.half ? 512 : 1024, true), n = noise2(5201, 64);
  const crest = (x) => { let k = 0; while (k < CREST.length - 2 && x > CREST[k + 1][0]) k++; const [a, b] = CREST[k], [c, d] = CREST[k + 1]; return b + (d - b) * Math.min(1, Math.max(0, (x - a) / (c - a))) + (fbm(n, x * 0.03, 2, 4) - 0.5) * 14; };
  const g = gridGeo(axis(R[0], R[0] + R[2], () => 6), axis(0, 1, () => 1 / 58), (x, v) => { const y = -20 + v * (crest(x) + 20); return [x, y, -430 - y * 0.55 - Math.max(0, sm(60, 0, y)) * -40 + Z(x, y)]; }, { colors: false });
  const m = new MeshStandardMaterial({ roughness: 1, metalness: 0, fog: false });
  const U = { uAir: { value: new Color() }, uAirK: { value: 0.2 } };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tSkin = { value: skin }; Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; uniform sampler2D tSkin; uniform vec3 uAir; uniform float uAirK;')
      .replace('#include <map_fragment>', `vec4 sk = texture2D(tSkin, (vTP.xy - vec2(${R[0].toFixed(1)}, ${R[1].toFixed(1)})) / vec2(${R[2].toFixed(1)}, ${R[3].toFixed(1)}));
        diffuseColor.rgb = mix(vec3(0.36, 0.33, 0.31), vec3(0.52, 0.42, 0.33), sk.w) * (0.22 + 0.95 * sk.z);`)
      .replace('#include <normal_fragment_maps>', `vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz); vec2 s = (sk.xy * 2.0 - 1.0) * 3.2; normal = normalize((viewMatrix * vec4(normalize(nW - vec3(s, 0.0) * 0.55), 0.0)).xyz);`)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uAir, uAirK);\n#include <opaque_fragment>');
  };
  const o = T.mesh(g, m, false); o.receiveShadow = false; o.renderOrder = -1; o.userData.air = U; return o;
}
