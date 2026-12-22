// The gilded plates of both shrines' domes and minarets: small square plates in courses (Husayn: 7527 plates on 301 m2, so 0.20 m a side; 50
// courses). At night lamps stand at the foot of each part: bright yellow there, deeper orange above, dark towards the edges (p03, p04).
import { Vector3 } from 'three';
import { goldMaterial } from '../../lib/shrine/gold.js';
import { shrineShared } from '../../lib/shrine/context.js';
import { onNight } from './night.js';

export const meta = {
  id: 'bayn-al-haramayn/plates', name: { fa: 'خشت‌های طلای دو حرم', en: 'Gilded plates of the two shrines' },
  kind: 'material', place: 'bayn-al-haramayn', made: 'code', sources: ['NOTES.md: Gilded plates, Gilded area', 'refs p02, p03, p04, ho105, ab70'], budget: { tris: 0, textures: 0 },
};

const CACHE = new WeakMap(), f = (v) => v.toFixed(2);
// courses: the geometry's uvs count plates and courses (dome.js); dark: above this height the plates are older and browner (p02, p04)
// lamps: [[foot height, reach, strength]]; shade: [[from, to]] heights that lie under an overhang
export function platesMaterial(ctx, key = 'plain', { lamps = [], shade = [], net = false, flood = 1.15, courses = false, dark = 0 } = {}) {
  let all = CACHE.get(ctx); if (!all) CACHE.set(ctx, all = {}); if (all[key]) return all[key]; const S = shrineShared(ctx);
  const m = goldMaterial(S, null, { world: courses ? 0 : 1, sheets: courses ? { w: 1, h: 1, bond: true, tilt: 0.03, pillow: 0.03, tone: 0.24, joint: 0.035, seam: 0.5 } : { w: net ? 0.3 : 0.2, h: net ? 0.42 : 0.2, bond: !net, net, tilt: 0.014, pillow: 0.014, tone: net ? 0.1 : 0.07, joint: 0.003, seam: 0.35 }, color: 0xf6c45e, rough: 0.3, env: 1.25, envNight: 0.8, flood, sheen: 0.8, floodY: new Vector3(10, 24, 0.3), upMin: 0.6, key: 'bh-plates-' + key });
  const base = m.onBeforeCompile, was = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    base(s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', `{
      float nv = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), y = vWp.y, lit = ${lamps.length ? '0.55' : '1.0'}, sh = 1.0;
      ${lamps.map(([y0, reach, k]) => `lit += ${f(k)} * exp(-max(y - ${f(y0)}, 0.0) / ${f(reach)}) * step(${f(y0 - 0.05)}, y);`).join('\n')}
      ${shade.map(([a, b]) => `sh *= 1.0 - 0.6 * smoothstep(${f(a)}, ${f(b)}, y) * step(y, ${f(b)});`).join('\n')}
      ${dark ? `totalEmissiveRadiance *= 1.0 - 0.35 * smoothstep(${f(dark - 0.1)}, ${f(dark + 0.1)}, y);` : ''} ${courses ? `{ float row = floor(vGu.y), r1 = fract(sin(row * 12.99) * 43758.55), fw = fwidth(vGu.y); float edge = (1.0 - smoothstep(0.0, max(0.08, fw), fract(vGu.y))) * clamp(0.5 / max(fw, 0.01) * 0.3, 0.0, 1.0); totalEmissiveRadiance *= (0.88 + 0.2 * r1) * (1.0 + 0.9 * edge); }` : ''}
      vec3 W = normalize(vWn); float round_ = 0.4 + 0.66 * smoothstep(0.05, 0.85, nv), side = 0.82 + 0.26 * sin(atan(W.z, W.x) * 2.0 + 0.6);
      totalEmissiveRadiance *= lit * sh * round_ * side; totalEmissiveRadiance += totalEmissiveRadiance * vec3(0.1, 0.42, 0.5) * clamp(lit - 0.6, 0.0, 1.2); totalEmissiveRadiance += totalEmissiveRadiance * vec3(0.6, 0.85, 1.2) * pow(nv, 6.0); }
      #include <lights_fragment_begin>`);
  };
  const inner = m.onBeforeCompile; if (courses) m.onBeforeCompile = (s, r) => { inner(s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', `{ float r1 = fract(sin(floor(vGu.y) * 12.99) * 43758.55); diffuseColor.rgb *= vec3(0.86, 0.83, 0.8) + 0.18 * r1; ${dark ? `diffuseColor.rgb *= mix(vec3(1.0), vec3(0.66, 0.6, 0.55), smoothstep(${f(dark - 0.1)}, ${f(dark + 0.1)}, vWp.y));` : ''} }\n#include <lights_physical_fragment>`); };
  m.customProgramCacheKey = () => was + key;
  const C = { m, setNight: (k) => { m.envMap = k > 0.5 ? S.env.night : S.env.day; m.envMapIntensity = k > 0.5 ? 0.9 : 1.25; } }; onNight('plates-' + key, C.setNight); return (all[key] = C);
}
