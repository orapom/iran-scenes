// Rock, gravel and rubble walls inside and outside the cave: the packed colours and baked light of the sheets, with a fine surface laid on
// from three sides (gen/textures.py): small broken faces, pits, stones. One function, four kinds.
import { DoubleSide, FrontSide, MeshLambertMaterial } from 'three';
import { LIGHT_GLSL } from './light.js';
import { shared } from './shared.js';
export const meta = {
  id: 'shapur-cave/rock', name: { fa: 'سنگ آهک، شن و دیوار سنگی غار', en: 'Limestone, gravel and rubble of the cave' }, kind: 'material', place: 'shapur-cave', made: 'code',
  size: { w: 2.6, d: 2.6, h: 0.1 }, sources: ['places/shapur-cave/NOTES.md#cave'], budget: { tris: 1 },
};
// kind: 'skin' (the front hall's measured rock: gen/skin.py's two pictures, one of the stone's direction and depth, one of its colour, and near by the fine tile) | 'shell' (baked, rock on all sides) | 'floor' (baked, gravel, rock where steep) | 'wall' (probes, rubble) | 'stone' (probes, rock) | 'cliff' | 'slope' (open air, the scene's own sun)
const SKIN = /* glsl */`
        { vec3 m = texture2D(tRel, vSk).rgb; vec2 e = (m.rg - 0.5) * 3.8; float q = dot(e, e); vec3 M = normalize(vec3(e * sqrt(max(0.0, 1.0 - q / 4.0)), q / 2.0 - 1.0).xzy);
          diffuseColor.rgb = texture2D(tCol, vSk).rgb; diffuseColor.rgb *= diffuseColor.rgb; float tone = m.b, d = length(vViewPosition), k = smoothstep(30.0, 6.0, d);
          if (k > 0.01) { vec3 w = pow(abs(M), vec3(4.0)), g = vec3(0.0); w /= w.x + w.y + w.z; float t = 0.0; side(tRock, cPw / 1.1 + 0.31, w, vec3(1.0), g, t, 1.0); M = normalize(M - 0.40 * k * (g - M * dot(g, M))); tone += (t - 0.55) * 0.45 * k; }      // grain and pits finer than the pictures' 3 cm
          cNd = M; cTone = tone; diffuseColor.rgb *= clamp(0.30 + 1.25 * tone, 0.2, 1.5); }`;
export function build(ctx, { kind = 'stone', color = 0xffffff, vertexColors = kind !== 'wall' && kind !== 'stone', bump = 1, tone = kind === 'stone' ? 0.45 : 1, rim = false } = {}) {      // rim: the sheet has aRim, 0 at its edges, where it dissolves into the land under it
  const { light, tex } = shared(ctx), inside = kind !== 'cliff' && kind !== 'slope', skin = kind === 'skin', baked = kind === 'shell' || kind === 'floor' || skin;
  const m = new MeshLambertMaterial({ color, vertexColors, side: FrontSide }); if (kind === 'wall' || kind === 'stone') m.shadowSide = DoubleSide;
  m.userData.caveLit = light; m.name = 'rock-' + kind;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, light.U, { tRock: { value: tex.rock }, tGrav: { value: tex.gravel }, tRub: { value: tex.rubble } }, skin ? { tRel: { value: tex.relief }, tCol: { value: tex.colour } } : {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 cPw, cNw; uniform mat4 cToCave; ${rim ? 'attribute float aRim; varying float vRim;' : ''} ${baked ? 'attribute vec4 aBake; varying vec3 vBake;' : ''} ${skin ? 'attribute vec2 aSkin; varying vec2 vSk;' : ''}`)
      .replace('#include <color_vertex>', '#include <color_vertex>\n' + (vertexColors ? 'vColor.rgb *= vColor.rgb;' : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.0); vec3 nn = objectNormal;
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; nn = mat3(instanceMatrix) * nn;
        #endif
          mat4 cm = cToCave * modelMatrix; cPw = (cm * q).xyz; cNw = normalize(mat3(cm) * nn);${rim ? ' vRim = aRim;' : ''} ${baked ? 'vBake = aBake.xyz;' : ''} ${skin ? 'vSk = aSkin;' : ''} }`);
    const flat = kind === 'floor' || kind === 'slope';
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 cPw, cNw; ${rim ? 'varying float vRim;' : ''} ${baked ? 'varying vec3 vBake;' : ''} ${skin ? 'varying vec2 vSk; uniform sampler2D tRel, tCol;' : ''} uniform sampler2D tRock, tGrav, tRub; vec3 cNd; float cTone;\n${LIGHT_GLSL}
      vec3 cGeo(vec3 n){ vec3 f = normalize(cross(dFdx(cPw), dFdy(cPw))); return dot(f, n) < 0.0 ? -f : f; }      // the facet itself: where the smoothed normal is far off it, the texture would smear
      vec3 unS(vec4 t){ return vec3(atanh(clamp(t.rg * 2.0 - 1.0, -0.97, 0.97)), t.b); }
      // slope and tone of a texture laid on from the three sides; w weights
      void side(sampler2D t, vec3 p, vec3 w, vec3 s, inout vec3 g, inout float tone, float k){
        vec3 a = unS(texture2D(t, vec2(p.z, p.y))), b = unS(texture2D(t, vec2(p.x, p.y))), c = unS(texture2D(t, vec2(p.x, p.z)));
        g += k * (w.x * vec3(0.0, a.g, a.r) + w.y * vec3(c.r, 0.0, c.g) + w.z * vec3(b.r, b.g, 0.0)); tone += k * (w.x * a.b + w.y * c.b + w.z * b.b);
      }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${rim ? 'if (vRim < 0.999 && vRim * 1.5 - 0.25 + 0.0 < texture2D(tRock, cPw.xz / 11.0).b * 0.55 + 0.45 * fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))))) discard;' : ''}
${skin ? SKIN : `
        { vec3 N = normalize(cNw) * (gl_FrontFacing ? 1.0 : -1.0), w = pow(abs(${kind === 'shell' ? 'normalize(N * 0.3 + cGeo(N))' : 'N'}), vec3(4.0)); w /= w.x + w.y + w.z; vec3 g = vec3(0.0), gb = vec3(0.0); float tone = 0.0, tb = 0.0;
          float far = smoothstep(${inside ? '18.0, 60.0' : '30.0, 160.0'}, length(vViewPosition));
          ${kind === 'wall' ? 'side(tRub, cPw / 3.0, w, vec3(1.0), g, tone, 1.0);' : flat ? `
          float rk = smoothstep(0.86, 0.72, N.y);${kind === 'slope' ? ' float rb = texture2D(tRock, cPw.xz / 17.0).b * 0.6 + texture2D(tRock, cPw.zx / 47.0).b * 0.4; rk = max(rk, smoothstep(0.50, 0.62, rb)); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.80, 0.77, 0.74), smoothstep(0.42, 0.60, rb));' : ''} vec3 g2 = vec3(0.0); float t2 = 0.0; side(tGrav, cPw / 2.2 + 0.13, w, vec3(1.0), g, tone, 0.62); side(tGrav, vec3(cPw.z, cPw.y, -cPw.x) / 5.3, w, vec3(1.0), g2, t2, 0.38); g += vec3(-g2.z, 0.0, g2.x); tone += t2;
          if (rk > 0.01) { vec3 h = vec3(0.0); float u = 0.0; side(tRock, cPw / ${kind === 'slope' ? '4.1' : '2.6'}, w, vec3(1.0), h, u, 1.0);${kind === 'slope' ? ' h *= 1.9; u = u * 1.5 - 0.3;' : ''} g = mix(g, h * 0.6, rk); tone = mix(tone, 0.30 + 0.5 * u, rk); }` : `
          vec3 q = cPw + vec3(0.0, 0.24 * cPw.x - 0.2 * cPw.z, 0.0);${kind === 'cliff' && vertexColors ? ' side(tRock, q / 21.0, w, vec3(1.0), g, tone, 0.55); g *= 1.2; float t1 = tone; tone = 0.0;' : ''}
          float nr = smoothstep(26.0, 5.0, length(vViewPosition)); float n2 = smoothstep(13.0, 3.0, length(vViewPosition)); ${kind === 'shell' ? 'float n3 = smoothstep(9.0, 2.5, length(vViewPosition)); if (n3 > 0.01) { vec3 g3 = vec3(0.0); float t3 = 0.0; side(tRock, (q + 0.07 * sin(q.yzx * 5.1)) / 0.37 + 0.23, w, vec3(1.0), g3, t3, 1.0); g += g3 * 0.45 * n3; tone += (t3 - 0.55) * 0.3 * n3; }' : ''} if (n2 > 0.01) side(tRock, q / 0.83 + 0.61, w, vec3(1.0), g, tone, 0.36 * n2); side(tRock, q / 2.6, w, vec3(1.0), g, tone, ${kind === 'shell' ? '0.34 + 0.20 * nr - 0.12 * n2); { vec3 gc = vec3(0.0); float tc = 0.0; side(tRock, q * vec3(0.7, 1.35, 0.7) / 3.7 + 0.17, w, vec3(1.0), gc, tc, 1.0); g += gc * 0.35; tone += (tc - 0.55) * 0.42; }' : '0.34 + 0.20 * nr - 0.12 * n2);'} side(tRock, q.zyx * vec3(1.0, 1.0, -1.0) / 8.3 + 0.37, w.zyx, vec3(1.0), gb, tb, 1.0); { float kb = 0.66 - 0.20 * nr - 0.24 * n2; tone += kb * mix(0.55, tb, ${kind === 'shell' ? '0.45' : '1.0'}); gb *= kb * ${kind === 'shell' ? '0.6' : '1.0'}; } g += vec3(-gb.z, gb.y, gb.x);${kind === 'cliff' && vertexColors ? ' tone = tone * 0.45 + t1;' : ''}`}
          float k = ${(kind === 'floor' ? 0.5 : kind === 'wall' ? 0.7 : 0.72).toFixed(2)} * ${bump.toFixed(2)} * (1.0 - 0.55 * far); cNd = normalize(N - k * (g - N * dot(g, N)));
          ${kind === 'shell' ? `float sn = vBake.z * 2.0 - 1.0, tn = (tone - 0.55) * 1.5; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.62, 0.55), 0.70 * smoothstep(0.48, 0.80, sn + tn)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.185, 0.18, 0.18), 0.8 * smoothstep(0.26, 0.62, -sn - tn)); diffuseColor.rgb *= vec3(0.70, 0.68, 0.66);` : ''}
          cTone = mix(0.52, tone, ${tone.toFixed(2)}); diffuseColor.rgb *= mix(1.0, clamp(${kind === 'shell' ? '0.12 + 1.66' : '0.40 + 1.22'} * tone, 0.14, 1.7), (1.0 - 0.2 * far) * ${tone.toFixed(2)}); }`}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(transpose(mat3(cToCave)) * cNd, 0.0)).xyz);');
    if (inside) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 N = normalize(cNw) * (gl_FrontFacing ? 1.0 : -1.0);
        // where the light comes from here: by day the mouth, by night the lamps at the statue's feet; the fine surface turns to or from it
        vec3 LD = normalize(vec3(clamp(cPw.x, -2.0, 18.0), 5.5, 6.0) - cPw), LL = normalize(vec3(0.4, -3.2, -28.0) - cPw);
        float fd = (0.30 + max(0.0, 0.25 + dot(cNd, LD))) / (0.30 + max(0.0, 0.25 + dot(N, LD))), fl = (0.22 + max(0.0, 0.15 + dot(cNd, LL))) / (0.22 + max(0.0, 0.15 + dot(N, LL))), occ = clamp(0.35 + 1.25 * cTone, 0.3, 1.25);
        ${baked ? 'vec3 E = cSoft(cDay * cUnlog(vBake.x)) * mix(1.0, clamp(fd, 0.2, 2.0), ' + (skin ? '0.8' : '0.62') + ') + cLamp * cPool(cUnlog(vBake.y)) * mix(1.0, clamp(fl, 0.15, 2.4), 0.6);' : `vec3 E = cProbe(cPw + N * ${kind === 'wall' ? '1.4' : '0.35'}, cNd);`}
        E = E * occ + cTorchAt(cPw, cNd) * occ + cSun * max(0.0, dot(cNd, cSunDir)) * cBeam(cPw);
        reflectedLight.directDiffuse = vec3(0.0); reflectedLight.indirectDiffuse = diffuseColor.rgb * E; }`);
    else sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= clamp(0.35 + 1.25 * cTone, 0.3, 1.25);');
  };
  m.customProgramCacheKey = () => `cave-${kind}-${vertexColors}-${bump}-${tone}-${rim}`; return m;
}
