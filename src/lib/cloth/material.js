// How cloth looks: a three.js standard material with the cloth's own vertex shader (the sheet's points come from a texture: a loop, or the solver's row)
// and, over the drawing, the thread near, creases, hems, a band and rings at the hoist, a fringe or a frayed edge, light coming through, fading, dust, water.
import { CanvasTexture, Color, DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, MeshDepthMaterial, MeshStandardMaterial, RepeatWrapping, RGBADepthPacking, Vector4 } from 'three';

const VERT_PARS = `
  uniform sampler2D tLoop, tLive; uniform vec4 uGrid; uniform float uTime, uTurn, uThick; uniform vec4 uWave;
  attribute vec4 aSrc, aVar; attribute float aEdge;
  // aSrc: the row the shape is read from now and the one before (0 and up: a loop's first frame; below 0: the solver's row -1 - x), how far the change has come, shown 0/1
  // aVar: the loop's phase in frames, its pace, the side of the wind (1, -1), its own turn
  vec3 clRow(ivec2 q, float row, float f0, float f1, float ft){
    int k = clamp(q.y, 0, int(uGrid.y) - 1) * int(uGrid.x) + clamp(q.x, 0, int(uGrid.x) - 1);
    if (row < 0.0) return texelFetch(tLive, ivec2(k, int(-row - 0.5)), 0).xyz;
    return mix(texelFetch(tLoop, ivec2(k, int(row + f0)), 0).xyz, texelFetch(tLoop, ivec2(k, int(row + f1)), 0).xyz, ft) * vec3(1.0, 1.0, aVar.z);
  }
  vec3 clAt(ivec2 q, float f0, float f1, float ft){ vec3 p = clRow(q, aSrc.x, f0, f1, ft); if (aSrc.z < 0.999) p = mix(clRow(q, aSrc.y, f0, f1, ft), p, aSrc.z); return p; }
  void clothPoint(vec2 st, out vec3 P, out vec3 N){
    float f = mod(aVar.x + uTime * 24.0 * aVar.y, uWave.x), f0 = floor(f), ft = f - f0, f1 = mod(f0 + 1.0, uWave.x);
    vec2 g = vec2(st.x, 1.0 - st.y) * (uGrid.xy - 1.0); vec3 du, dv;
    #ifdef CLOTH_FINE
      // a smooth surface through the points (Catmull-Rom), with its own slopes
      vec2 c = min(floor(g), uGrid.xy - 2.0), t = g - c; ivec2 q = ivec2(c);
      vec4 wu = 0.5 * vec4(((2.0 - t.x) * t.x - 1.0) * t.x, (3.0 * t.x - 5.0) * t.x * t.x + 2.0, ((4.0 - 3.0 * t.x) * t.x + 1.0) * t.x, (t.x - 1.0) * t.x * t.x);
      vec4 wv = 0.5 * vec4(((2.0 - t.y) * t.y - 1.0) * t.y, (3.0 * t.y - 5.0) * t.y * t.y + 2.0, ((4.0 - 3.0 * t.y) * t.y + 1.0) * t.y, (t.y - 1.0) * t.y * t.y);
      vec4 su = 0.5 * vec4((4.0 - 3.0 * t.x) * t.x - 1.0, (9.0 * t.x - 10.0) * t.x, (8.0 - 9.0 * t.x) * t.x + 1.0, (3.0 * t.x - 2.0) * t.x);
      vec4 sv = 0.5 * vec4((4.0 - 3.0 * t.y) * t.y - 1.0, (9.0 * t.y - 10.0) * t.y, (8.0 - 9.0 * t.y) * t.y + 1.0, (3.0 * t.y - 2.0) * t.y);
      P = du = dv = vec3(0.0);
      for (int j = 0; j < 4; j++) { vec3 a = vec3(0.0), b = vec3(0.0); for (int i = 0; i < 4; i++) { vec3 p = clAt(q + ivec2(i - 1, j - 1), f0, f1, ft); a += p * wu[i]; b += p * su[i]; } P += a * wv[j]; du += b * wv[j]; dv += a * sv[j]; }
    #else
      ivec2 q = ivec2(g + 0.5); P = clAt(q, f0, f1, ft); du = clAt(q + ivec2(1, 0), f0, f1, ft) - clAt(q - ivec2(1, 0), f0, f1, ft); dv = clAt(q + ivec2(0, 1), f0, f1, ft) - clAt(q - ivec2(0, 1), f0, f1, ft);
    #endif
    N = normalize(cross(dv, du) + vec3(0.0, 0.0, 1e-6)); P += N * aEdge * uThick * 0.5;
    float a = (uTurn > -90.0 ? uTurn : 0.0) + aVar.w, cs = cos(a), sn = sin(a); P.xz = vec2(cs * P.x + sn * P.z, -sn * P.x + cs * P.z); N.xz = vec2(cs * N.x + sn * N.z, -sn * N.x + cs * N.z);
    P *= step(0.5, aSrc.w);
  }
  vec3 clP, clN;`;
const BEGIN = 'clothPoint(uv, clP, clN);';

const FRAG_PARS = `
  uniform sampler2D tCrease; uniform vec4 uSize, uEdge, uLook, uHoist; uniform vec3 uHoistCol, uThread, uDust; uniform float uWetCloth, uGlow, uSheen; varying vec2 vCloth;
  // uSize: breadth, height in metres, fringe's length, fray; uEdge: hems (upper and lower, free end), stitch, corner cut (swallow tail); uLook: light through, thread, creases, fading
  float clThru; vec2 clM; float clHash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }`;

const FRAG_MAP = `
  bool clBack = !gl_FrontFacing; vec2 clUv = vCloth; clM = vec2(vCloth.x * uSize.x, (1.0 - vCloth.y) * uSize.y); float clPx = max(length(fwidth(clM)), 1e-5);
  #if CLOTH_BACK == 0
    if (clBack) clUv.x = 1.0 - clUv.x;                                        // sewn or printed on both faces: read the right way round on each
  #endif
  vec4 sampledDiffuseColor = texture2D(map, clUv);
  #if CLOTH_BACK == 2
    if (clBack) sampledDiffuseColor = texture2D(tBack, vec2(1.0 - vCloth.x, vCloth.y));
  #endif
  #if CLOTH_BACK == 1
    if (clBack) { vec3 g = texture2D(map, clUv, 5.0).rgb; sampledDiffuseColor.rgb = mix(g, sampledDiffuseColor.rgb, 0.72); }   // printed on one face of thin cloth: it shows through, turned round and paler
  #endif
  diffuseColor *= sampledDiffuseColor; clThru = uLook.x;
  {
    float near = 1.0 - smoothstep(0.0006, 0.003, clPx);
    // the hems: cloth folded over and sewn, thicker, so darker against the light; the stitches along them
    float dT = min(clM.y, uSize.y - clM.y), dF = uSize.x - clM.x, hem = 0.0, st = 1e3;
    if (uEdge.x > 0.0) { hem = 1.0 - smoothstep(uEdge.x - clPx, uEdge.x + clPx, dT); st = abs(dT - uEdge.x * 0.86); }
    if (uEdge.y > 0.0) { hem = max(hem, 1.0 - smoothstep(uEdge.y - clPx, uEdge.y + clPx, dF)); st = min(st, abs(dF - uEdge.y * 0.86)); }
    float run = dT < dF ? clM.x : clM.y, sew = (1.0 - smoothstep(0.0006, 0.0006 + clPx, st)) * step(0.35, fract(run / 0.0042)) * (1.0 - smoothstep(0.001, 0.004, clPx));
    diffuseColor.rgb *= 1.0 - 0.13 * hem; diffuseColor.rgb = mix(diffuseColor.rgb, uThread, sew * 0.55 * uEdge.z); clThru *= 1.0 - 0.6 * hem;
    // the band at the hoist, of canvas, with brass rings
    if (uHoist.x > 0.0) { float b = 1.0 - smoothstep(uHoist.x - clPx, uHoist.x + clPx, clM.x); diffuseColor.rgb = mix(diffuseColor.rgb, uHoistCol, b); clThru *= 1.0 - 0.9 * b;
      if (uHoist.y > 0.5) { float n = uHoist.y - 1.0, k = floor(clM.y / uSize.y * n + 0.5), y = mix(0.035, uSize.y - 0.035, k / max(n, 1.0)), r = length(clM - vec2(uHoist.x * 0.5, y)); 
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.29, 0.09), b * (1.0 - smoothstep(0.012, 0.012 + clPx, r))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02), b * (1.0 - smoothstep(0.0055, 0.0055 + clPx, r))); } }
    // the thread, from close
    if (near > 0.0) { vec2 w = clM / 0.0011; float o = step(0.5, fract((floor(w.x) + floor(w.y)) * 0.5)), th = mix(sin(fract(w.x) * 3.1416), sin(fract(w.y) * 3.1416), o); diffuseColor.rgb *= 1.0 + (th - 0.64) * 0.28 * uLook.y * near; }
    // the sun has bleached it, most at the free end and along folds that stay out; dust lies in the lower part
    float n1 = texture2D(tCrease, clM * 0.31 + 0.2).b; float fade = uLook.w * (0.55 + 0.5 * vCloth.x + 0.5 * (n1 - 0.5)); vec3 gl = vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)));
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(gl, diffuseColor.rgb, 0.55) * 1.12 + 0.05, clamp(fade, 0.0, 0.9));
    diffuseColor.rgb = mix(diffuseColor.rgb, uDust, uHoist.w * (0.3 + 0.7 * n1) * (0.45 + 0.55 * (1.0 - vCloth.y)));
    diffuseColor.rgb *= 1.0 - uWetCloth * 0.42; clThru *= 1.0 + 0.5 * uWetCloth;
    #ifdef CLOTH_CUT
      float al = 1.0;
      if (uEdge.w > 0.0) { float x = uSize.x - clM.x, y = abs(vCloth.y - 0.5) * 2.0, c = uEdge.w * (1.0 - y); al = smoothstep(-clPx, clPx, x - c); }
      // fringe: twisted threads below the cloth (uHoist.z 1: lower edge, 2: free end, 3: all three)
      if (uSize.z > 0.0) { float d = 1e3, s = 0.0; if (uHoist.z != 2.0) { d = uSize.y - clM.y; s = clM.x; } if (uHoist.z > 1.5 && dF < d) { d = dF; s = clM.y; } if (uHoist.z > 2.5 && clM.y < d) { d = clM.y; s = clM.x; }
        if (d < uSize.z) { float q = s / 0.0075, id = floor(q), w = abs(fract(q + 0.12 * sin(d * 90.0 + id)) - 0.5) * 2.0, len = uSize.z * (0.12 * clHash(vec2(id, 3.0)));
          float far = smoothstep(0.002, 0.006, clPx); al = min(al, mix(1.0 - smoothstep(0.62, 0.9, w), 0.62 - 0.0 * w, far) * step(len, d)); diffuseColor.rgb = mix(uThread, uThread * (0.7 + 0.5 * (1.0 - w)) * (0.88 + 0.2 * sin(d * 900.0 + id * 2.0)), 1.0 - far); clThru *= 0.5; }
        else if (d < uSize.z + 0.012) diffuseColor.rgb = uThread * 0.85; }
      // a frayed free end: the threads across have gone, those along hang loose
      if (uSize.w > 0.0) { float id = floor(clM.y / 0.0016), e = uSize.w * (0.25 + 0.75 * texture2D(tCrease, vec2(clM.y * 1.7, 0.37)).b + 0.5 * (texture2D(tCrease, vec2(clM.y * 6.1, 0.81)).b - 0.5)); if (dF < e) al = min(al, (dF > e * (0.2 + 0.7 * clHash(vec2(id, 1.0))) ? 1.0 : 0.0) * mix(step(0.45, clHash(vec2(id, 2.0))), 0.6, smoothstep(0.001, 0.003, clPx))); }
      diffuseColor.a *= al;
    #endif
  }`;

const FRAG_NORMAL = `#include <normal_fragment_maps>
  { // creases too small for the sheet's points: from being folded, and pulled at its corners
    vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); vec2 dx = dFdx(clM), dy = dFdy(clM); float det = dx.x * dy.y - dx.y * dy.x;
    if (abs(det) > 1e-14) { vec3 T = normalize((dpx * dy.y - dpy * dx.y) * sign(det)), B = normalize((dpy * dx.x - dpx * dy.x) * sign(det)); vec2 c = (texture2D(tCrease, clM * vec2(0.9, 1.15)).rg - 0.5) + 0.6 * (texture2D(tCrease, clM * 2.7 + 0.4).rg - 0.5);
      normal = normalize(normal - (T * c.x + B * c.y) * uLook.z * faceDirection); }
  }`;
// light from behind comes through the thread, coloured by it
const FRAG_THRU = `#include <lights_physical_pars_fragment>
  void RE_Direct_Cloth(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight){
    RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
    float b = saturate(dot(-geometryNormal, directLight.direction)); vec3 c = material.diffuseColor;
    reflectedLight.directDiffuse += b * directLight.color * clThru * c * (0.45 + 0.55 * c / max(max(c.r, max(c.g, c.b)), 1e-3)) * RECIPROCAL_PI;
  }
  #undef RE_Direct
  #define RE_Direct RE_Direct_Cloth
`;

let crease = null;
// creases (their slope in r and g) and slow stains (b), 256 x 256, repeating
export function creaseTexture() {
  if (crease) return crease; const n = 256, H = new Float32Array(n * n), S = new Float32Array(n * n); let a = 12345; const r = () => { a = (a * 48271) % 2147483647; return a / 2147483647; };
  for (let k = 0; k < 90; k++) { // a crease: a soft ridge along a slightly bent line
    const x0 = r() * n, y0 = r() * n, an = r() * Math.PI, bend = (r() - 0.5) * 0.02, len = 30 + r() * 110, wd = 2.5 + r() * 6, am = (r() < 0.5 ? -1 : 1) * (0.4 + r());
    for (let s = 0; s < len; s++) { const t = an + bend * s, x = x0 + Math.cos(t) * s, y = y0 + Math.sin(t) * s, e = am * Math.sin(Math.PI * s / len); for (let q = -14; q <= 14; q++) { const X = ((Math.round(x - Math.sin(t) * q) % n) + n) % n, Y = ((Math.round(y + Math.cos(t) * q) % n) + n) % n, v = e * Math.exp(-(q * q) / (wd * wd)), i = Y * n + X; if (Math.abs(v) > Math.abs(H[i])) H[i] = v; } } }
  for (let o = 0, f = 3, am = 1; o < 4; o++, f *= 2, am *= 0.55) { const g = Array.from({ length: f * f }, r); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * f, v = y / n * f, i = u | 0, j = v | 0, s = (t) => t * t * (3 - 2 * t), p = s(u - i), q = s(v - j), G = (i, j) => g[(j % f) * f + (i % f)]; S[y * n + x] += am * ((G(i, j) * (1 - p) + G(i + 1, j) * p) * (1 - q) + (G(i, j + 1) * (1 - p) + G(i + 1, j + 1) * p) * q); } }
  for (let k = 0; k < 2; k++) { const B = H.slice(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += B[((y + j + n) % n) * n + ((x + i + n) % n)]; H[y * n + x] = s / 9; } }
  const D = new Uint8Array(n * n * 4), c = (v) => Math.max(0, Math.min(255, v)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, gx = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], gy = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]; D[i * 4] = c(127.5 + gx * 210); D[i * 4 + 1] = c(127.5 + gy * 210); D[i * 4 + 2] = c((S[i] / 2.2) * 255); D[i * 4 + 3] = 255; }
  crease = new DataTexture(D, n, n); crease.wrapS = crease.wrapT = RepeatWrapping; crease.magFilter = LinearFilter; crease.minFilter = LinearMipmapLinearFilter; crease.generateMipmaps = true; crease.anisotropy = 4; crease.needsUpdate = true; crease.userData.shared = true; return crease;
}
const white = () => { const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 4); return new CanvasTexture(c); };

// U: the sheet's uniforms (cloth.js). o: { map, color, back: 'same' | 'through' | a texture, thru, weave, crease, fade, dust, hem, hemEnd, hoist, rings, hoistColor, thread, fringe, fringeOn, fray, tail, roughness, sheen (0.4 dull .. 2 satin) }
export function clothMaterial(U, o, w, h, like = null) {   // like: the same cloth's other material (the fine sheet and the plain one share their settings)
  const back = o.back?.isTexture ? 2 : o.back === 'through' ? 1 : 0, cut = !!(o.fringe || o.fray || o.tail || o.cut), L = like?.userData.cloth || {
    tCrease: { value: creaseTexture() }, tBack: { value: back === 2 ? o.back : null }, uSize: { value: new Vector4(w, h, o.fringe || 0, o.fray || 0) },
    uEdge: { value: new Vector4(o.hem ?? 0.018, o.hemEnd ?? 0.03, o.stitch ?? 1, o.tail || 0) }, uLook: { value: new Vector4(o.thru ?? 0.5, o.weave ?? 1, o.crease ?? 0.18, o.fade || 0) },
    uHoist: { value: new Vector4(o.hoist ?? 0, o.rings ?? 0, { foot: 1, end: 2, all: 3 }[o.fringeOn] || 1, o.dust || 0) }, uHoistCol: { value: new Color(o.hoistColor || '#e9e6dc') }, uThread: { value: new Color(o.thread || '#d8d2c0') }, uDust: { value: new Color(o.dustColor || '#a08c6e') },
    uWetCloth: { value: 0 }, uGlow: { value: 0 }, uSheen: { value: o.sheen ?? 0.4 } };
  const m = new MeshStandardMaterial({ map: like?.map || o.map || white(), color: o.color || 0xffffff, roughness: o.roughness ?? 0.82, metalness: 0, side: DoubleSide, name: 'cloth' }); m.shadowSide = DoubleSide;
  if (cut) { m.alphaTest = 0.5; m.alphaToCoverage = true; }
  m.userData.sway = false; m.userData.noSnow = true; m.userData.cloth = L;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, L);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERT_PARS}\nvarying vec2 vCloth;`).replace('#include <beginnormal_vertex>', `${BEGIN} vec3 objectNormal = clN; vCloth = uv;`).replace('#include <begin_vertex>', 'vec3 transformed = clP;')
      // it does not shade itself where the light only comes through: its own shadow is looked for further off than it is deep (uWave.y, metres),
      // or a fold's shadow would begin along a hard line across the cloth; walls and trees still shade it
      .replace('#include <shadowmap_vertex>', `#include <shadowmap_vertex>
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
          #pragma unroll_loop_start
          for (int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++) { { mat4 M = directionalShadowMatrix[ i ]; float z = length(vec3(M[0][2], M[1][2], M[2][2])) * uWave.y;
            #ifdef USE_REVERSED_DEPTH_BUFFER
              z = -z;
            #endif
            vDirectionalShadowCoord[ i ].z -= z; } }
          #pragma unroll_loop_end
        #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG_PARS}\n${back === 2 ? 'uniform sampler2D tBack;' : ''}`).replace('#include <map_fragment>', FRAG_MAP).replace('#include <normal_fragment_maps>', FRAG_NORMAL).replace('#include <lights_physical_pars_fragment>', FRAG_THRU)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.45, uWetCloth);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directSpecular *= mix(uSheen, 1.0, uWetCloth);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uGlow;');
  };
  m.defines = { ...m.defines, CLOTH_BACK: back, ...(like ? {} : { CLOTH_FINE: 1 }), ...(cut ? { CLOTH_CUT: 1 } : {}) };
  m.customProgramCacheKey = () => `cloth${back}${cut ? 'c' : ''}${like ? '' : 'f'}`;
  return m;
}
export function clothDepth(U, fine) {
  const d = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }); d.defines = fine ? { CLOTH_FINE: 1 } : {};
  d.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERT_PARS}`).replace('#include <begin_vertex>', `${BEGIN} vec3 transformed = clP;`); };
  d.customProgramCacheKey = () => `cloth-depth${fine ? 'f' : ''}`; return d;
}
