// The complete city's plaster: gypsum and earth trowelled over rubble, kept up but lived with: splashed and worn at the
// foot, grey runs under the parapets, here and there a patch fallen off and the rubble showing (the rubble is the city's own,
// ../city-tex.js). Needs the attribute aH, a point's height over its own floor (geo.js).
import { stoneMat } from '../mats.js';
import { rubbleTex, RUBBLE_TILE } from '../city-tex.js';
import { stoneDetail, noiseTex } from '../tex.js';
import { uLamp, uLampOn, lampGLSL } from './lamplight.js';
export const meta = {
  id: 'bishapur/city-plaster', name: { fa: 'اندود گچ و خاک شهر', en: 'City plaster over rubble' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 4, d: 0, h: 4 }, sources: ['b049', 'b057', 'places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 2 },
};
// lifts: smooth white gypsum laid on in lifts, for a great building kept in repair (arch/whole.js)
const LIFTS = `
        { float hh = vH > 20.0 ? vH - 40.0 : vH, near = 1.0 - smoothstep(6.0, 26.0, length(vViewPosition)), q = hh / 1.16 + (texture2D(uNse, vec2(wq.x * 0.06, 0.3)).r - 0.5) * 0.35, k = floor(q), f = fract(q); vec4 t = texture2D(uNse, vec2(k * 0.137, floor(wq.x / 5.3 + k * 0.43) * 0.071));
          diffuseColor.rgb *= 1.0 + wl * (t.r - 0.5) * 0.2; float jn = min(f, 1.0 - f) * 1.16; diffuseColor.rgb *= 1.0 - wl * 0.11 * near * (1.0 - smoothstep(0.004, 0.02, jn)) * smoothstep(0.35, 0.6, texture2D(uNse, wq * 0.17 + 0.2).g);
          // hair cracks, and small losses where the coat was knocked, mostly low down
          vec2 cp = wq * 0.9 + (texture2D(uNse, wq * 0.35).rg - 0.5) * 1.3; vec4 c1 = texture2D(uNse, cp * 0.09 + 0.7); float cr = abs(c1.r - 0.5); diffuseColor.rgb *= 1.0 - wl * 0.34 * near * (1.0 - smoothstep(0.0015, 0.007, cr)) * smoothstep(0.5, 0.62, c1.g);
          float ch = texture2D(uNse, wq * 0.83 + 0.11).r * 0.6 + texture2D(uNse, wq * 2.9).g * 0.25 + 0.07 * (1.0 - smoothstep(0.1, 1.0, hh)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.80, 0.72, 0.62), wl * smoothstep(0.61, 0.64, ch) * 0.7); }`;
export function townPlaster(detail, noise, lifts = false) {
  const m = stoneMat(detail, lifts ? '#f1ebdf' : '#ece2cf', { scale: 0.7, roughness: 0.95, amp: 0.5, bump: 0.35, vertexColors: true, bounce: true }), base = m.onBeforeCompile, rt = rubbleTex(512);
  m.onBeforeCompile = (sh, r) => {
    base(sh, r); sh.uniforms.uRub = { value: rt.map }; sh.uniforms.uNse = { value: noise }; sh.uniforms.uLamp = uLamp; sh.uniforms.uLampOn = uLampOn;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH; varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = aH;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uRub, uNse; varying float vH; ${lampGLSL} float bare, wWl; vec2 wq;\nfloat coatH(vec2 p) { return texture2D(uNse, p * 0.07).r * 0.6 + texture2D(uNse, p * 0.21 + 0.4).a * 0.16; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float along = vTP.x * 0.8192 - vTP.z * 0.5736, acr = vTP.x * 0.5736 + vTP.z * 0.8192; float s = abs(dot(vTN.xz, vec2(0.8192, -0.5736))) > 0.7 ? acr : along, wl = 1.0 - smoothstep(0.3, 0.6, abs(vTN.y));
        { vec3 bh = diffuse * vColor.rgb; diffuseColor.rgb = mix(diffuseColor.rgb, bh * dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)) / max(0.001, dot(bh, vec3(0.3, 0.6, 0.1))), 0.85); }   // the grain keeps its light and dark, not its own hues
        wq = vec2(s + along * 0.31, vH); wWl = wl;
        vec4 n1 = texture2D(uNse, wq * 0.11), n2 = texture2D(uNse, wq * 0.31 + 0.37), n3 = texture2D(uNse, vec2(wq.x * 0.05, vH * 0.012) + 0.61);
        // where the coat has worn thin the rubble shows through it, softly, low on the wall; never a cut-out patch
        float k = n1.r * 0.7 + n2.r * 0.35 + 0.13 * (1.0 - smoothstep(0.1, 1.3, vH));
        bare = smoothstep(0.66, 0.86, k) * wl * step(-0.5, vH) * step(vH, 20.0) * ${lifts ? '0.0' : '0.7'};   // (above 20: wood, clay, cloth: Geo.raw)
        vec3 rub = texture2D(uRub, vec2(s, vH) / ${RUBBLE_TILE.toFixed(2)}).rgb; rub = vec3(dot(rub, vec3(0.34)));
        float foot = (1.0 - smoothstep(0.0, 0.85, vH - (n2.r - 0.3) * 1.1)) * wl, run = smoothstep(0.5, 0.75, n3.g) * smoothstep(1.6, 3.6, vH) * wl;
        // one family of tints: the trowelled coats differ in lightness by broad soft patches, hardly in hue
        diffuseColor.rgb *= (0.84 + 0.2 * n1.r + 0.14 * n2.g) * mix(vec3(1.0), vec3(0.78, 0.71, 0.62), foot * ${lifts ? '0.34' : '0.75'}) * (1.0 - 0.07 * run);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(1.0, 0.95, 0.87) * (0.5 + 0.62 * rub), bare);${lifts ? LIFTS : ''} }`)
      // the coat's relief (kept shallow: a low sun along the wall turned a stronger one into dark smudges): hand-laid, uneven by a few centimetres over half a metre to two metres
      .replace('normal = normalize((viewMatrix * vec4(normalize(nWd', `{ float h0 = coatH(wq); vec2 dh = vec2(coatH(wq + vec2(0.12, 0.0)) - h0, coatH(wq + vec2(0.0, 0.12)) - h0) / 0.12 * wWl / (1.0 + max(0.0, vViewPosition.z - 14.0) * 0.08); nWd = normalize(nWd - (tgt * dh.x + vec3(0.0, 1.0, 0.0) * dh.y) * 0.38); }
        normal = normalize((viewMatrix * vec4(normalize(nWd`)
      // the light of the shade takes one hue whichever way a wall faces (the ground's bounce, set by day and night)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 hue = uBounce / max(0.001, dot(uBounce, vec3(0.3, 0.6, 0.1))), al = diffuseColor.rgb / max(0.001, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))); float l = dot(reflectedLight.indirectDiffuse, vec3(0.3, 0.6, 0.1)); reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, l * al * hue, 0.97);
          l = dot(reflectedLight.directDiffuse, vec3(0.3, 0.6, 0.1)); reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, l * al * hue, 0.97); reflectedLight.directSpecular *= 0.2; reflectedLight.indirectSpecular *= 0.2; }
        if (uLampOn > 0.01) reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.5, 0.19) * (0.27 * uLampOn * lampLight(vTP, normalize(mix(normalize(vTN), nWd, 0.25))));   // the oil lamps (lamplight.js)`);
  };
  m.customProgramCacheKey = () => 'bsp-town-plaster-12' + (lifts ? 'l' : '');
  return m;
}
export function build() { return townPlaster(stoneDetail(256, 0), noiseTex(512)); }
