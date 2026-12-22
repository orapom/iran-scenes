// The one material of every building of the city (the clock-tower complex, the hotels, the houses): the sheets of textures.js
// chosen by vertex, their relief turned into light and shade, glass that mirrors the sky; at night lit windows of
// different colours, each its own, the orange of the streets on the lower walls, floodlight on the towers, the clock's
// green. Also the dusty air of the valley (`haze`), shared with the land.
//   aS = (sheet, seed, share of windows lit, kind of light: see LIGHT); uv in metres. On instanced boxes: iS the same, but
//   its 4th is the depth sunk in the ground; aK: 0 wall, 1 roof, 2 plain.
import { MeshStandardMaterial, Vector4 } from 'three';
import { siteMats } from '../gates/materials.js';
import { fronts, SHEETS, L } from './textures.js';

export const meta = {
  id: 'masjid-al-haram/city-fronts', name: { fa: 'نمای ساختمان‌های شهر', en: 'The city’s fronts' }, kind: 'material', place: 'masjid-al-haram', made: 'code',
  size: { w: 16.8, d: 1, h: 14 }, sources: ['places/masjid-al-haram/notes/city.md#fronts'], budget: { tris: 1, textures: 1 },
};
export const LIGHT = { street: 0, flood: 1, gilt: 2, green: 3, dial: 4, white: 5, dark: 6, glow: 7 };
const ID = L;
// dust in the air: on top of the scene's fog, a haze that already greys what stands a kilometre off; at night the lamps' glow in it
export const HAZE = `
  #ifdef USE_FOG
    float hzF = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth - vFogDepth * mix(0.0003, 0.00006, uLamp));
    vec3 hzC = fogColor * mix(vec3(0.95, 0.915, 0.865), vec3(1.0), uLamp) + uLamp * vec3(0.045, 0.024, 0.008) * exp(-max(0.0, vPw.y) / 160.0);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, hzC, hzF);
  #endif`;

export function cityMaterial(ctx) {
  const M = siteMats(ctx); if (M.cityMat) return M.cityMat;
  const tex = { value: fronts() }, T = { value: SHEETS.map(([, w, h, nx, ny]) => new Vector4(w, h, nx, ny)) }, N = SHEETS.length;
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, envMap: M.env.day, envMapIntensity: 0.55 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uFronts: tex, uT: T, uLamp: M.U.uLamp });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 aS;
        #ifdef USE_INSTANCING
          attribute vec4 iS; attribute float aK;
        #endif
        uniform vec4 uT[${N}]; varying vec2 vF; flat varying vec4 vS; varying vec3 vNw; varying vec3 vPw; varying float vGh;`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        { vec4 q = vec4(transformed, 1.0); vec3 on = objectNormal; vS = aS; vF = uv; vGh = position.y;
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; on = mat3(instanceMatrix) * (on / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));
          vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vS = vec4(iS.xyz, 0.0); vGh = position.y * sc.y - iS.w;
          if (aK < 0.5) { vec4 t = uT[int(iS.x)]; vec2 c = t.xy / t.zw; float w = abs(normal.x) > 0.5 ? sc.z : sc.x;
            vF = vec2(uv.x * max(1.0, floor(w / c.x + 0.5)) + floor(iS.y * 37.0), (uv.y - 1.0) * max(1.0, floor(sc.y / c.y + 0.5))) * c; }
          else if (aK < 1.5) { vS.x = ${ID.roof}.0; vF = position.xz * sc.xz + iS.y * 97.0; }
          else { vS.x = ${ID.plain}.0; vF = uv * 2.0; }
        #endif
        vPw = (modelMatrix * q).xyz; vNw = normalize(mat3(modelMatrix) * on); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2DArray uFronts; uniform vec4 uT[${N}]; uniform float uLamp;
        varying vec2 vF; flat varying vec4 vS; varying vec3 vNw; varying vec3 vPw; varying float vGh;
        float h21(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y * 3.7); }`)
      .replace('#include <color_fragment>', `
        int lay = int(vS.x + 0.5); vec4 tl = uT[lay]; vec2 st = vF / tl.xy; vec4 fr = texture(uFronts, vec3(st, float(lay)));
        vec3 tint = vColor.rgb; if (lay == ${ID.roof}) tint = mix(vColor.rgb, vec3(0.86, 0.83, 0.78), 0.65);
        float glass = 1.0 - smoothstep(0.32, 0.5, fr.a); if (lay == ${ID.dial}) glass = 0.0;
        vec2 cl = st * tl.zw, id = floor(cl); float sd = vS.y * 61.0, rn = h21(id + sd), r2 = h21(id * 1.7 + sd + 9.1);
        float far = smoothstep(0.3, 1.0, max(fwidth(cl.x), fwidth(cl.y)));
        // the wall takes the building's own colour, the glass keeps its own, some panes with pale curtains
        diffuseColor.rgb = fr.rgb * mix(tint, vec3(1.0), glass * 0.85) * mix(1.0, mix(0.6 + 0.75 * rn, 1.0, far), glass);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.4, 0.36) * tint, glass * (1.0 - far) * step(0.8, r2) * 0.6);
        if (vS.w > 2.5 && vS.w < 4.5) diffuseColor.rgb *= 1.0 - 0.88 * uLamp;   // the clock's own light, not the city's
        // soot and dust: darker at the foot, long faint streaks
        diffuseColor.rgb *= (0.8 + 0.2 * smoothstep(0.0, 14.0, vGh));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.16, glass); if (vS.w > 1.5 && vS.w < 2.5) roughnessFactor = 0.36;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = glass * 0.45; if (vS.w > 1.5 && vS.w < 2.5) metalnessFactor = 0.6 * smoothstep(0.5, 0.9, fr.a);')
      .replace('#include <normal_fragment_maps>', `
        float reliefSh = 0.0;
        if (abs(vNw.y) < 0.75) { vec3 nw = normalize(vNw), tg = normalize(vec3(nw.z, 0.0, -nw.x)); const float e = 1.5 / 512.0;
          float hx = texture(uFronts, vec3(st + vec2(e, 0.0), float(lay))).a - texture(uFronts, vec3(st - vec2(e, 0.0), float(lay))).a;
          float hy = texture(uFronts, vec3(st + vec2(0.0, e), float(lay))).a - texture(uFronts, vec3(st - vec2(0.0, e), float(lay))).a;
          float k = 1.5 * (gl_FrontFacing ? 1.0 : -1.0);
          #if NUM_DIR_LIGHTS > 0
          { // the reveals' shade: does the wall stand between this spot and the sun, half a metre further out?
            vec3 sl = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz; float up = dot(sl, nw); if (gl_FrontFacing && up > 0.03) { vec2 so = vec2(dot(sl, tg), sl.y) / max(up, 0.22) * 0.5; so *= min(1.0, 1.5 / length(so)); so /= tl.xy;
              float a0 = fr.a, s1 = texture(uFronts, vec3(st + vec2(so.x, so.y), float(lay))).a - a0, s2 = texture(uFronts, vec3(st + so * 0.45, float(lay))).a - a0 * 1.0;
              reliefSh = max(smoothstep(0.12, 0.4, s1), smoothstep(0.08, 0.3, s2)) * (1.0 - 0.45 * far); } }
          #endif
          normal = normalize(normal + (viewMatrix * vec4(-(tg * hx + vec3(0.0, hy, 0.0)) * k, 0.0)).xyz); }`)
      .replace('#include <emissivemap_fragment>', `
        if (uLamp > 0.001) {
          // a floor that is a lobby or a corridor is lit right along; the others window by window
          float fl = h21(vec2(id.y * 3.1, sd + 4.0)), share = clamp(vS.z * (0.2 + 1.0 * fl * fl + 0.9 * step(0.93, fl)), 0.0, 0.95);
          float on = mix(step(1.0 - share, rn), share, far);
          vec3 wc = r2 < 0.55 ? vec3(1.0, 0.66, 0.34) : r2 < 0.85 ? vec3(1.0, 0.84, 0.62) : vec3(0.78, 0.92, 1.0); wc = mix(wc, vec3(1.0, 0.77, 0.5), far);
          vec2 f = fract(cl); float cur = mix(0.55 + 0.45 * smoothstep(0.15, 0.7, f.y), 0.8, far);
          totalEmissiveRadiance += uLamp * glass * on * wc * cur * (0.35 + 0.75 * h21(id + sd * 2.0 + 3.0)) * 0.95;
          vec3 b = diffuseColor.rgb; float kd = floor(vS.w + 0.5), foot = exp(-max(vGh, 0.0) / 13.0);
          // no two buildings lit alike: some flooded gold from their ledges up, some left nearly dark (f01-327266)
          float hs = h21(vec2(sd * 3.7, 8.0)), ledge = exp(-mod(max(vGh - 10.0, 0.0), 27.2) / 9.0) * (0.55 + 0.45 * cos(vF.x * 0.83)), own = mix(0.12, 1.75, hs * hs * 0.6 + hs * 0.4);
          vec3 w = b * vec3(1.0, 0.5, 0.18) * 0.6 * foot + b * vec3(0.035, 0.03, 0.03) + b * vec3(0.42, 0.27, 0.1) * ledge * step(0.55, hs) * step(50.0, vGh + 40.0 * hs);
          if (kd == 1.0) w = b * (own * (vec3(0.13, 0.095, 0.045) * (0.4 + 0.6 * exp(-max(vGh, 0.0) / 80.0)) + vec3(0.62, 0.41, 0.15) * ledge) + vec3(0.42, 0.34, 0.22) * foot);
          if (kd == 2.0) w = b * vec3(1.0, 0.82, 0.5) * 0.85;
          if (kd == 3.0) w = vec3(0.0, 0.36, 0.055) * (0.6 + 0.9 * (fr.r - 0.5));
          if (kd == 4.0) w = mix(vec3(0.0, 0.36, 0.06), vec3(1.0, 1.05, 0.95), smoothstep(0.75, 0.9, fr.a));
          if (kd == 5.0) w = b * vec3(0.8, 0.82, 0.72) * 0.8;
          if (kd < 1.5) w *= 1.0 - 0.35 * smoothstep(0.1, 0.25, b.r - b.b);   // wood drinks the light
          if (kd == 6.0) w = b * 0.04;
          if (kd == 7.0) w = b * vec3(1.25, 0.8, 0.22);   // the gold lamps on top of the hanging bays (fronts-03)
          totalEmissiveRadiance += uLamp * w * (1.0 - glass * step(kd, 1.5) * 0.7); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= 1.0 - 0.85 * reliefSh; reflectedLight.directSpecular *= 1.0 - reliefSh; reflectedLight.indirectDiffuse *= 1.0 - 0.3 * reliefSh;`)
      .replace('#include <fog_fragment>', HAZE);
  };
  m.customProgramCacheKey = () => 'mah-city-fronts'; M.envMats.push(m); M.cityMat = m; return m;
}
export const build = (ctx) => cityMaterial(ctx);
