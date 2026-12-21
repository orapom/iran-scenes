// The light of the Nasir al-Mulk scene, shared by every part (see the note at the top of ../nasir-al-mulk.js).
// Inside the prayer hall: every lit material multiplies its sunlight by the glass colour found where the ray from the
// shaded point toward the sun crosses the window wall (black outside the openings and on the wooden frames), read
// blurrier the farther the point is from the glass; a once-made floor map of the pools tints the faces above them; a
// soft fill from the windows; by night the brass lamps (warm, falling off with distance, pools under each one).
// Outside (courtyard, iwans, roofs, street) the same sun lights the surfaces directly (scaled to the hall's exposure),
// with a sky term by day and floodlights from below by night.
import { Vector3, Color, MeshStandardMaterial, DataTexture, RGBAFormat, UnsignedByteType, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { HALL, WIN, bayX } from './layout.js';
import { windowTextures } from './tex.js';

export const meta = {
  id: 'nasir-al-mulk/light', name: { fa: 'نور: شیشه‌های رنگی، آفتاب و چراغ‌ها', en: 'Light: coloured glass, sun and lamps' },
  kind: 'material', place: 'nasir-al-mulk', made: 'code', size: null,
  sources: ['NOTES.md#light', 'SOURCES.md r05 r06 r07 r11 r27 r28'], budget: { textures: '2 glass atlases 920x870, bounce map 252x122' },
};

// toward the sun: a winter morning soon after sunrise, ~14° up, from a little south of east (east is -z, south is -x)
export const SUN_AZ = 0.3, SUN_EL = 0.25;
export const SUN = new Vector3(-Math.sin(SUN_AZ) * Math.cos(SUN_EL), Math.sin(SUN_EL), -Math.cos(SUN_AZ) * Math.cos(SUN_EL)).normalize();
// the brass lamps: one per bay down each side aisle (r11 the east aisle, r01 the west; none in the middle aisle),
// the bowl's centre (world)
export const LAMP_Y = 3.35;
export const LAMPS = []; for (const x of bayX) for (const z of [-3.8, 3.8]) LAMPS.push(new Vector3(x, LAMP_Y, z));
// the floor map of the pools: 10 cm cells over the hall and the window recesses
export const BM = { x0: -HALL.END_X, x1: HALL.END_X, z0: -WIN.y, z1: HALL.WALL_Y, d: 0.1 };
// the hall's inside (for the outdoor test): inner faces, a little slack
const IN = { x: HALL.END_X + 0.02, z0: -WIN.y - 0.05, z1: HALL.WALL_Y + 0.02, y: 8.35 };

export const GLASS_FN = `vec3 glassTint(vec3 p, float lodAdd) {
        float t = (uWinZ - p.z) / uSun.z;
        if (t < 0.0) return vec3(0.0);
        vec3 h = p + uSun * t;
        float bx = floor(h.x / uPitch + 3.5);
        if (bx < 0.0 || bx > 6.0) return vec3(0.0);
        vec2 uv = vec2((h.x - (bx - 3.0) * uPitch) / uWinW + 0.5, h.y / uWinCrown);
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.0);
        uv.x = (uv.x + (bx == 3.0 ? 1.0 : 0.0)) * 0.5;               // the middle bay's design is the atlas's right half
        float pen = 0.0045 * t + 0.004;                               // penumbra (m)
        return textureLod(tGlass, uv, log2(max(pen * 200.0, 1.0)) + lodAdd).rgb * uGlassK;
      }`;

// the uniforms every lit material shares; made once per scene (parts built alone make their own)
let shared = null;
export function lightUniforms(fresh = false) {
  if (shared && !fresh) return shared;
  const W = windowTextures();
  shared = {
    uSun: { value: SUN }, uWinZ: { value: -WIN.y }, uWinW: { value: WIN.w }, uWinCrown: { value: WIN.crown },
    uPitch: { value: HALL.PITCH }, uSunOn: { value: 1 }, uGlassK: { value: 1 }, tGlass: { value: W.light },
    tBounce: { value: bounceMap(W.light.image) }, uBM: { value: [BM.x0, BM.z0, BM.x1 - BM.x0, BM.z1 - BM.z0] },
    uBounceK: { value: 11 }, uFillK: { value: 0.1 }, uFillCol: { value: new Color('#ffe6d2') },
    uLampK: { value: 0 }, uLampCol: { value: new Color('#ffd0a0') }, uLamps: { value: LAMPS },
    // outside: the sun scaled to the hall's exposure, the sky's light, the floodlights by night
    uOutSun: { value: 0.11 }, uSkyCol: { value: new Color('#c8d4e4') }, uSkyK: { value: 1.1 },
    uFloodCol: { value: new Color('#ffc48a') }, uFloodK: { value: 0 },
  };
  shared.windows = W;
  return shared;
}

// patch a MeshStandardMaterial: inside the hall the glass-lit sun, the pools' bounce, the window fill and the lamps;
// outside the plain sun (scaled), the sky and the floodlights. opts: { key, uniforms, decl, map, sky (0..1, how open
// to the sky the surfaces are), out: 'auto' | true | false }
export function glassPatch(mat, U = lightUniforms(), extra = {}) {
  const sky = (extra.sky ?? 1).toFixed(3), out = extra.out ?? 'auto';
  const outsideExpr = out === true ? '1.0' : out === false ? '0.0'
    : `((abs(vWp.x) > ${IN.x.toFixed(2)} || vWp.z < ${IN.z0.toFixed(2)} || vWp.z > ${IN.z1.toFixed(2)} || vWp.y > ${IN.y.toFixed(2)}) ? 1.0 : 0.0)`;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, extra.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wq = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            wq = instanceMatrix * wq;
          #endif
          vWp = (modelMatrix * wq).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; varying vec3 vWn; uniform vec3 uSun; uniform float uWinZ, uWinW, uWinCrown, uPitch, uSunOn, uGlassK, uBounceK, uFillK, uLampK;
      uniform vec3 uFillCol, uLampCol; uniform vec3 uLamps[${LAMPS.length}]; uniform sampler2D tGlass, tBounce; uniform vec4 uBM;
      uniform float uOutSun, uSkyK, uFloodK; uniform vec3 uSkyCol, uFloodCol;
      ${extra.decl || ''}
      ${GLASS_FN}`)
      .replace('#include <map_fragment>', extra.map || '#include <map_fragment>')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 nw = inverseTransformDirection(normal, viewMatrix);
          float outside = ${outsideExpr};
          vec3 add = vec3(0.0);
          if (outside > 0.5) {
            reflectedLight.directDiffuse *= uOutSun; reflectedLight.directSpecular *= uOutSun;
            add += uSkyCol * uSkyK * ${sky} * (0.55 + 0.45 * nw.y);
            // floodlights by night: warm, from low down in the courtyard, on the faces turned to it
            add += uFloodCol * uFloodK * ${sky} * exp(-max(vWp.y, 0.0) / 7.0) * (0.35 + 0.65 * clamp(0.5 - 0.5 * nw.y, 0.0, 1.0));
          } else {
            vec3 gt = mix(vec3(1.0), glassTint(vWp, 0.0), uSunOn); reflectedLight.directDiffuse *= gt; reflectedLight.directSpecular *= gt;
            // the pools' bounce: the floor map under this point, blurrier and weaker with height, onto downward faces;
            // the vaults (high up) get it cooler and weaker: the rugs' red is lost on the way up (r01, r13, r16)
            vec2 bu = (vWp.xz - uBM.xy) / uBM.zw;
            vec3 bounce = textureLod(tBounce, bu, clamp(log2(1.0 + vWp.y * 4.0), 0.0, 5.0)).rgb;
            float hy = smoothstep(3.4, 6.0, vWp.y);
            bounce = mix(bounce, vec3(dot(bounce, vec3(0.3, 0.45, 0.25))) * vec3(0.92, 0.95, 1.05), hy * 0.75) * (1.0 - 0.45 * hy);
            float bw = (0.12 + 0.88 * clamp(0.3 - 0.7 * nw.y, 0.0, 1.0)) / (1.0 + 0.18 * vWp.y);
            add += bounce * bw * uBounceK;
            // the glow of the windows, from the east, cool high up
            add += mix(uFillCol, vec3(0.78, 0.84, 0.95), hy) * uFillK * (0.45 + 0.55 * max(0.0, -nw.z)) / (1.0 + 0.06 * (vWp.z + 6.0));
            // the lamps (night): each a warm source in its bowl, unshadowed; light falls off with distance (a pool
            // on the rugs under each, the vault above it lit pale), the bowl hides the light straight up a little
            if (uLampK > 0.0) for (int i = 0; i < ${LAMPS.length}; i++) {
              vec3 L = uLamps[i] - vWp; float d2 = dot(L, L); L *= inversesqrt(d2);
              add += uLampCol * uLampK * (0.04 + 0.96 * max(dot(nw, L), 0.0)) / (0.15 + d2 * 2.2);
            }
          }
          reflectedLight.indirectDiffuse += add * BRDF_Lambert(diffuseColor.rgb); }`);
  };
  mat.customProgramCacheKey = () => 'nasir-glass3-' + (extra.key || '') + '-' + out + sky;
  return mat;
}

// an outdoor material (courtyard, facades, roofs): a MeshStandardMaterial lit by the scaled sun and the sky
export function outdoorMat(params, opts = {}) {
  return glassPatch(new MeshStandardMaterial(params), opts.U || lightUniforms(), { ...opts, out: opts.out ?? true, key: opts.key || 'out' });
}

// the pools on the floor, once: for each 10 cm cell the glass colour its sun ray comes through (columns ignored),
// times the rugs' red, blurred about half a metre; it lights the faces above it (see glassPatch)
export function bounceMap(glassCanvas) {
  const W = glassCanvas.width, H = glassCanvas.height, px = glassCanvas.getContext('2d').getImageData(0, 0, W, H).data;
  const nx = Math.round((BM.x1 - BM.x0) / BM.d), nz = Math.round((BM.z1 - BM.z0) / BM.d);
  const a = new Float32Array(nx * nz * 3);
  const lin = (v) => Math.pow(v / 255, 2.2), RUG = [0.62, 0.3, 0.26];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = BM.x0 + (i + 0.5) * BM.d, z = BM.z0 + (j + 0.5) * BM.d, t = (-WIN.y - z) / SUN.z;
    if (t < 0) continue;
    const hx = x + SUN.x * t, hy = SUN.y * t, bx = Math.floor(hx / HALL.PITCH + 3.5);
    if (bx < 0 || bx > 6) continue;
    const u = (hx - (bx - 3) * HALL.PITCH) / WIN.w + 0.5, v = hy / WIN.crown;
    if (u < 0 || u > 1 || v < 0 || v > 1) continue;
    const X = Math.min(W - 1, Math.floor((u + (bx === 3 ? 1 : 0)) * 0.5 * W)), Y = Math.min(H - 1, Math.floor((1 - v) * H)), k = (Y * W + X) * 4;
    for (let c = 0; c < 3; c++) a[(j * nx + i) * 3 + c] = lin(px[k + c]) * RUG[c];
  }
  const blur = (r) => {   // a box blur, rows then columns
    const b = new Float32Array(a.length);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) for (let c = 0; c < 3; c++) {
      let s = 0, n = 0; for (let k = -r; k <= r; k++) { const ii = i + k; if (ii >= 0 && ii < nx) { s += a[(j * nx + ii) * 3 + c]; n++; } } b[(j * nx + i) * 3 + c] = s / n;
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) for (let c = 0; c < 3; c++) {
      let s = 0, n = 0; for (let k = -r; k <= r; k++) { const jj = j + k; if (jj >= 0 && jj < nz) { s += b[(jj * nx + i) * 3 + c]; n++; } } a[(j * nx + i) * 3 + c] = s / n;
    }
  };
  blur(3); blur(3);
  const out = new Uint8Array(nx * nz * 4);
  for (let k = 0; k < nx * nz; k++) { for (let c = 0; c < 3; c++) out[k * 4 + c] = Math.min(255, Math.round(a[k * 3 + c] * 2 * 255)); out[k * 4 + 3] = 255; }
  const t = new DataTexture(out, nx, nz, RGBAFormat, UnsignedByteType);
  t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// standalone: a sample material lit the hall's way
export function build() { return glassPatch(new MeshStandardMaterial({ color: 0xdedad1, roughness: 0.8 }), lightUniforms(), { key: 'sample' }); }
