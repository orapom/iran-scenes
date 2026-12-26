// The light of the Nasir al-Mulk scene, shared by every part (see the note at the top of ../nasir-al-mulk.js).
// Inside the prayer hall: every lit material multiplies its sunlight by the glass colour found where the ray from the
// shaded point toward the sun crosses the window wall (black outside the openings and on the wooden frames), read
// blurrier the farther the point is from the glass; a once-made floor map of the pools tints the faces above them; a
// soft fill from the windows; by night the brass lamps (warm, falling off with distance, pools under each one).
// Outside (courtyard, iwans, roofs, street) the same sun lights the surfaces directly (scaled to the hall's exposure),
// with a sky term by day and floodlights from below by night.
import { Vector3, Color, MeshStandardMaterial, ShaderChunk, DataTexture, RGBAFormat, UnsignedByteType, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { HALL, WIN, SITE, bayX } from './layout.js';
import { windowTextures } from './tex.js';
import { DESIGNS, designOf, DESIGN_GLSL } from './tex/window.js';

export const meta = {
  id: 'nasir-al-mulk/light', name: { fa: 'نور: شیشه‌های رنگی، آفتاب و چراغ‌ها', en: 'Light: coloured glass, sun and lamps' },
  kind: 'material', place: 'nasir-al-mulk', made: 'code', size: null,
  sources: ['NOTES.md#light', 'SOURCES.md r05 r06 r07 r11 r27 r28'], budget: { textures: '2 glass atlases, 180 and 324 px/m, bounce map 287x126' },
};

// toward the sun: a winter morning about an hour and a half after sunrise, 16° up at bearing ~128° (lower than 15° the east range, 6.2 m high across
// the court, still shades the windows); the windows face
// bearing 142° (-z), so the sun stands 14° toward the north iwan's side (-x) of their axis (NOTES.md#light)
export const SUN_AZ = 0.24, SUN_EL = 0.28;
export const SUN = new Vector3(-Math.sin(SUN_AZ) * Math.cos(SUN_EL), Math.sin(SUN_EL), -Math.cos(SUN_AZ) * Math.cos(SUN_EL)).normalize();
// the copper lamps: one per bay down each side aisle (r04, r11 the east aisle, r01 the west), the dish's centre
export const LAMP_Y = 2.72;
export const LAMPS = []; for (const x of bayX) for (const z of [-4.06, 4.06]) LAMPS.push(new Vector3(x, LAMP_Y, z));
// the floodlights in the courtyard by night (r28): on the ground in front of each side, position and colour. Amber on the long fronts
// and in the north iwan; before the south iwan yellow in the middle, blue and green at its sides, whose light runs over the wings
// (from their place on the ground, or at the fifth number's height); r27, r28: the paving and the long fronts are left nearly dark, the windows light them
export const FLOODS = [[10.6, -19.35, '#ffc070', 2.0], [12.2, -14.2, '#4d7cff', 3.0], [12.2, -24.5, '#38e0a8', 2.4], [-15.8, -19.35, '#ffb060', 1.5], [-16.6, -12.2, '#6f7cff', 0.7], [-16.6, -26.5, '#6f7cff', 0.7],
  [-9.5, -9.6, '#b9a8d8', 0.3], [8.6, -9.6, '#b9a8d8', 0.3], [-9.5, -29.2, '#ffc890', 0.5], [2.8, -29.2, '#ffc890', 0.5], [-24.2, 1.0, '#fff0d8', 3.4, 6.2], [-20.3, 7.0, '#fff0d8', 3.4, 6.2]];   // (the last two: the portal's floodlights on arms, r30)
// the floor map of the pools: 10 cm cells over the hall and the window recesses
export const BM = { x0: -HALL.END_X, x1: HALL.END_X, z0: -WIN.y, z1: HALL.WALL_Y, d: 0.1 };
// the hall's inside (for the outdoor test): inner faces, a little slack
const IN = { x0: -HALL.END_X - 0.41, x1: HALL.END_X + 0.66, z0: -WIN.y - 0.05, z1: HALL.WALL_Y + 0.35, y: HALL.TOP - 0.02 };

export const GLASS_FN = `vec3 glassTint(vec3 p, float lodAdd) {
        float t = (uWinZ - p.z) / uSun.z;
        if (t < 0.0) return vec3(0.0);
        vec3 h = p + uSun * t;
        float bx = floor(h.x / uPitch + 3.5);
        if (bx < 0.0 || bx > 6.0) return vec3(0.0);
        vec2 uv = vec2((h.x - (bx - 3.0) * uPitch) / uWinW + 0.5, h.y / uWinCrown);
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.0);
        uv.x = (uv.x + ${DESIGN_GLSL}) * ${(1 / DESIGNS).toFixed(4)};   // the window's design (tex/window.js designOf)
        // the sun's disc and the old, uneven glass spread each pane's light: a few panes run together on the near rugs,
        // broad soft pools farther in (r07, r11)
        float pen = 0.0034 * t + 0.003, lod = log2(max(pen * 180.0, 1.0)) + lodAdd; vec2 o = vec2(pen * 0.55 / (uWinW * ${DESIGNS.toFixed(1)}), pen * 0.55 / uWinCrown);
        vec3 g = (textureLod(tGlass, uv + o, lod).rgb + textureLod(tGlass, uv + vec2(-o.x, o.y), lod).rgb + textureLod(tGlass, uv - o, lod).rgb + textureLod(tGlass, uv + vec2(o.x, -o.y), lod).rgb) * 0.25;
        float gy = dot(g, vec3(0.35, 0.5, 0.15)); return max(mix(vec3(gy), g, 1.24), 0.0) * uGlassK;   // the colours stay deep (r07, r11)
      }`;

// can the sun reach p at all: false where its ray misses all seven windows (the same edges as in glassTint, which is black there)
const REACH_FN = `bool sunReaches(vec3 p) {
        float t = (uWinZ - p.z) / uSun.z; if (t < 0.0) return false;
        vec2 h = p.xy + uSun.xy * t; float bx = floor(h.x / uPitch + 3.5);
        return bx >= 0.0 && bx <= 6.0 && abs(h.x - (bx - 3.0) * uPitch) <= 0.5 * uWinW && h.y >= 0.0 && h.y <= uWinCrown;
      }`;
// the sun's part of three's light loop: its shadow lookups and its shading only where it can add something: not by night, not on faces
// turned from it, not in the hall where no window lies toward it (there the shader worked out a light and then multiplied it by black)
function sunLoop(outsideExpr) {
  const c = ShaderChunk.lights_fragment_begin, i = c.indexOf('getDirectionalLightInfo('), head = c.slice(0, i), end = c.indexOf('#pragma unroll_loop_end', i), tail = c.slice(end);
  const loop = c.slice(i, end), info = 'getDirectionalLightInfo( directionalLight, directLight );', re = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  if (i < 0 || !loop.includes(info) || !loop.includes(re)) return c;   // (another three.js: its own loop, as before)
  return head + loop.replace(info, `${info}
    if (directLight.color.r > 0.0 && dot(geometryNormal, directLight.direction) > 0.0 && (uSunOn < 1.0 || ${outsideExpr} > 0.5 || sunReaches(vWp))) {`).replace(re, re + ' }') + tail;
}

// the east prayer hall on the plan: its inside, the two rows of lamps, the bays' width
const EH = (() => { const C = SITE.CY, E = SITE.EAST, v0 = C.z0 - E.back - E.wall, m = v0 - E.hallIn / 2; return { x0: C.x0, x1: C.x1, pw: (C.x1 - C.x0) / 8, z0: v0 + 0.1, z1: v0 - E.hallIn - 2.6, za: m + E.hallIn / 4, zb: m - E.hallIn / 4 }; })();
// rooms and porticoes open to the outside on one side only: their daylight comes from that opening, falls off with the way in and leaves the corners
// dim (r24, r25, r32). [x0, x1, z0, z1, y0, y1, the opening's middle x, y, z, its reach, open along x (1) or a single opening (0), a lamp hangs in it at night]
const ROOMS = (() => { const C = SITE.CY, E = SITE.ENTRY, e = 0.06, N = SITE.NI, up = N.up - 0.05, r = SITE.RANGE_H + 0.3, nx = C.x0 - N.T; return [
  [C.x0 - e, C.x1 + e, C.z0 - SITE.EAST.back - 0.3, C.z0 - 0.02, -0.5, 5.3, 0, 1.9, C.z0 + 0.3, 3.4, 1, 0],
  [E.x0 - e, E.x1 + e, C.z1 + 0.05, E.z1 + 0.15, -0.5, 5.2, (E.x0 + E.x1) / 2, 1.9, C.z1 - 0.4, 3.6, 0, 0],
  [E.hashti[0] - 2.1, E.hashti[0] + 2.1, E.z1 + 0.15, E.hashti[1] + 2.1, -0.5, 5.0, E.hashti[0] - 1.75, 1.0, E.hashti[1] + 1.05, 3.0, 0, 1],
  [C.x0, -14.4, C.z1 + 0.1, C.z1 + 5.45, r, 8.72, (C.x0 - 14.5) / 2, 7.1, C.z1 - 0.2, 3.2, 0, 1], [C.x0, -14.4, C.z0 - 5.45, C.z0 - 0.1, r, 8.72, (C.x0 - 14.5) / 2, 7.1, C.z0 + 0.2, 3.2, 0, 1],
  [nx - 5.6, nx, C.z1 - 3.78, C.z1 + 0.1, up, 9.5, nx + 0.5, 7.5, C.z1 - 1.9, 3.2, 0, 1], [nx - 5.6, nx, C.z0 - 0.1, C.z0 + 3.78, up, 9.5, nx + 0.5, 7.5, C.z0 + 1.9, 3.2, 0, 1],
  [nx - 4.2, C.x0 - 0.35, C.z1 - 3.85, C.z1, -0.5, 5.2, C.x0 + 0.4, 1.5, C.z1 - 1.95, 3.2, 0, 0], [nx - 4.2, C.x0 - 0.35, C.z0, C.z0 + 3.85, -0.5, 5.2, C.x0 + 0.4, 1.5, C.z0 + 1.95, 3.2, 0, 0]]; })();
const v = (x) => x.toFixed(3), ROOMS_GLSL = ROOMS.map(([x0, x1, z0, z1, y0, y1, x, y, z, reach, line, lamp]) => `if (p.x > ${v(x0)} && p.x < ${v(x1)} && p.z > ${v(z0)} && p.z < ${v(z1)} && p.y > ${v(y0)} && p.y < ${v(y1)}) return roomLight(p, n, vec4(${v(x0)}, ${v(x1)}, ${v(z0)}, ${v(z1)}), vec2(${v(y0)}, ${v(y1)}), vec3(${line ? 'p.x' : v(x)}, ${v(y)}, ${v(z)}), ${v(reach)}, ${v(line)}, ${v(lamp)});`).join('\n        ');
const ROOM_FN = `vec4 roomLight(vec3 p, vec3 n, vec4 b, vec2 h, vec3 o, float reach, float line, float lamp) {
        vec3 L = o - p; float d = length(L); L /= d; float q = d / reach, face = dot(n, L);
        // straight from the opening, and what floor and walls hand on; the vault stands in half shade
        float a = 2.1 * (0.12 + 0.88 * max(face * 0.85 + 0.15, 0.0)) / (0.55 + q * q) + 0.40 / (0.8 + 0.5 * q);
        float e1 = min(p.x - b.x, b.y - p.x), e2 = min(p.z - b.z, b.w - p.z), c = max(e1, e2), hy = min(p.y - h.x - 0.15, h.y - p.y);
        float cr = mix(mix(0.62, 1.0, smoothstep(0.0, 0.8, abs(n.y) > 0.6 ? min(e1, e2) : c)), 1.0, line) * (abs(n.y) > 0.6 ? 1.0 : mix(0.66, 1.0, smoothstep(0.0, 0.7, hy)));
        vec3 M = vec3((b.x + b.y) * 0.5, h.y - 0.9, (b.z + b.w) * 0.5) - p; float m2 = dot(M, M); return vec4(a * cr, lamp * cr * (0.25 + 0.75 * max(dot(n, M) * inversesqrt(m2), 0.0)) / (0.5 + m2 * 0.3), 1.0, 0.0); }
      vec4 inRoom(vec3 p, vec3 n) {
        ${ROOMS_GLSL}
        return vec4(0.0); }`;
// the uniforms every lit material shares; made once per scene (parts built alone make their own)
let shared = null;
export function lightUniforms(fresh = false, W = null) {   // W: the windows' pictures, if they are drawn already
  if (shared && !fresh) return shared;
  W ||= windowTextures();
  shared = {
    uSun: { value: SUN }, uWinZ: { value: -WIN.y }, uWinW: { value: WIN.w }, uWinCrown: { value: WIN.crown },
    uPitch: { value: HALL.PITCH }, uSunOn: { value: 1 }, uGlassK: { value: 1 }, tGlass: { value: W.light },
    tBounce: { value: bounceMap(W.light.image) }, uBM: { value: [BM.x0, BM.z0, BM.x1 - BM.x0, BM.z1 - BM.z0] },
    uBounceK: { value: 11 }, uFillK: { value: 0.1 }, uFillCol: { value: new Color('#f8ebde') },
    uLampK: { value: 0 }, uLampCol: { value: new Color('#f3f3ff') }, uLamps: { value: LAMPS },
    // outside: the sun scaled to the hall's exposure, the sky's light, the floodlights by night
    uOutSun: { value: 0.11 }, uSkyCol: { value: new Color('#c8d4e4') }, uSkyK: { value: 1.1 },
    uFloodCol: { value: new Color('#d8c4c8') }, uFloodK: { value: 0 }, uFloodP: { value: FLOODS.map(([x, z, , , y]) => new Vector3(x, y ?? 0.15, z)) }, uFloodC: { value: FLOODS.map(([, , c, k]) => new Color(c).multiplyScalar(k)) },
  };
  shared.windows = W;
  return shared;
}

// patch a MeshStandardMaterial: inside the hall the glass-lit sun, the pools' bounce, the window fill and the lamps;
// outside the plain sun (scaled), the sky and the floodlights. opts: { key, uniforms, decl, map, sky (0..1, how open
// to the sky the surfaces are), out: 'auto' | true | false, vdecl, vmain (vertex shader: declarations, body), rough, normal (statements after the roughness and the normal are read),
// soft: how much blurrier than on the floor the coloured light falls (in mip levels), chain: true keeps the material's own shader changes (the shared people), whose program key goes into this one's }
export function glassPatch(mat, U = lightUniforms(), extra = {}) {
  const sky = (extra.sky ?? 1).toFixed(3), out = extra.out ?? 'auto';
  const outsideExpr = out === true ? '1.0' : out === false ? '0.0'
    : `((vWp.x < ${IN.x0.toFixed(2)} || vWp.x > ${IN.x1.toFixed(2)} || vWp.z < ${IN.z0.toFixed(2)} || vWp.z > ${IN.z1.toFixed(2)} || vWp.y > ${IN.y.toFixed(2)}) ? 1.0 : 0.0)`;
  const prev = extra.chain ? mat.onBeforeCompile : null, prevKey = extra.chain ? mat.customProgramCacheKey() : '';
  mat.onBeforeCompile = (sh) => {
    prev?.call(mat, sh);
    Object.assign(sh.uniforms, U, extra.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp; varying vec3 vWn; ${extra.vdecl || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wq = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            wq = instanceMatrix * wq;
          #endif
          #ifdef USE_BATCHING
            wq = batchingMatrix * wq;
          #endif
          vWp = (modelMatrix * wq).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal); ${extra.vmain || ''} }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; varying vec3 vWn; uniform vec3 uSun; uniform float uWinZ, uWinW, uWinCrown, uPitch, uSunOn, uGlassK, uBounceK, uFillK, uLampK;
      uniform vec3 uFillCol, uLampCol; uniform vec3 uLamps[${LAMPS.length}]; uniform sampler2D tGlass, tBounce; uniform vec4 uBM;
      uniform float uOutSun, uSkyK, uFloodK; uniform vec3 uSkyCol, uFloodCol, uFloodP[${FLOODS.length}], uFloodC[${FLOODS.length}];
      ${extra.decl || ''}
      ${GLASS_FN}
      ${REACH_FN}
      ${ROOM_FN}`)
      .replace('#include <lights_fragment_begin>', sunLoop(outsideExpr))
      .replace('#include <map_fragment>', extra.map || '#include <map_fragment>')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (extra.rough || ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (extra.normal || ''))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 nw = inverseTransformDirection(normal, viewMatrix);
          float outside = ${outsideExpr};
          vec3 add = vec3(0.0);
          if (outside > 0.5) {
            reflectedLight.directDiffuse *= uOutSun; reflectedLight.directSpecular *= uOutSun;
            #ifdef USE_SHEEN
              sheenSpecularDirect *= uOutSun;
            #endif
            add += uSkyCol * uSkyK * ${sky} * (0.55 + 0.45 * nw.y);
            add += vec3(0.98, 0.86, 0.70) * uSkyK * ${sky} * 0.42 * clamp(0.5 - 0.6 * nw.y, 0.0, 1.0);   // the paving's light, up onto soffits and vaults
            { vec4 rm = inRoom(vWp, nw); if (rm.z > 0.5) add = vec3(0.90, 0.89, 0.86) * uSkyK * 0.62 * rm.x + vec3(1.0, 0.82, 0.60) * uFloodK * 1.5 * rm.y; }
            // the hall's lamps shine out through the coloured glass: each window's leaves and head lie on the paving before it, larger with distance (r27)
            if (uFloodK > 0.0 && vWp.y < 0.7 && vWp.z < uWinZ - 0.3 && vWp.z > uWinZ - 15.0 && nw.y > 0.4) {
              float b0 = floor(vWp.x / uPitch + 3.5); vec3 sp = vec3(0.0);
              for (int i = -1; i <= 1; i++) { float b = b0 + float(i); if (b < 0.0 || b > 6.0) continue; vec3 L = vec3((b - 3.0) * uPitch, 2.72, -4.06), h = mix(vWp, L, (uWinZ - vWp.z) / (L.z - vWp.z)); float bx = b;
                vec2 uv = vec2((h.x - (b - 3.0) * uPitch) / uWinW + 0.5, h.y / uWinCrown); if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) continue;
                float d = distance(vWp, L); sp += textureLod(tGlass, vec2((uv.x + ${DESIGN_GLSL}) * ${(1 / DESIGNS).toFixed(4)}, uv.y), 0.6 + 0.16 * d).rgb * max(L.y - vWp.y, 0.0) / (d * d * d) * smoothstep(15.0, 6.0, d); }
              add += max(mix(vec3(dot(sp, vec3(0.3, 0.5, 0.2))), sp, 1.35), 0.0) * uFloodK * 340.0; }
            // the east prayer hall's pendant lamps by night: the nearest of the two rows of eight (./east-exhibits.js)
            if (uFloodK > 0.0 && vWp.z < ${EH.z0.toFixed(2)} && vWp.z > ${EH.z1.toFixed(2)} && vWp.x > ${EH.x0.toFixed(2)} && vWp.x < ${EH.x1.toFixed(2)} && vWp.y < 5.2) {
              float bx = clamp(floor((vWp.x - ${EH.x0.toFixed(3)}) / ${EH.pw.toFixed(4)}), 0.0, 7.0); for (int i = 0; i < 2; i++) { vec3 L = vec3(${EH.x0.toFixed(3)} + (bx + 0.5) * ${EH.pw.toFixed(4)}, 2.95, i == 0 ? ${EH.za.toFixed(3)} : ${EH.zb.toFixed(3)}) - vWp; float d2 = dot(L, L); L *= inversesqrt(d2 + 0.01); add += vec3(1.0, 0.80, 0.56) * uFloodK * 2.6 * (0.3 + 0.7 * max(dot(nw, L), 0.0)) / (0.9 + d2 * 0.42); } }
            // the floodlights by night, each from its place on the ground, falling off with distance
            if (uFloodK > 0.0) { add += uFloodCol * uFloodK * ${sky} * 0.075 * exp(-max(vWp.y, 0.0) / 6.0) * smoothstep(48.0, 16.0, distance(vWp.xz, vec2(-2.0, -17.0))) * (vWp.y > 3.0 ? 1.0 - 0.8 * max(nw.y, 0.0) : 1.0);     // what the lit walls and the paving hand on to each other
              for (int i = 0; i < ${FLOODS.length}; i++) { vec3 L = uFloodP[i] - vWp; float d2 = dot(L, L); if (d2 < 170.0) { L *= inversesqrt(d2 + 0.01); vec3 fc = uFloodC[i]; if (i < 3 && vWp.x > 12.8) {      // before the south iwan patterned lamps: patches of blue, yellow and green slide over the tiles (r28)
                vec3 q = floor(vWp * 2.6 + sin(vWp.yzx * 3.1) * 0.7); float r1 = fract(sin(dot(q, vec3(12.99, 78.23, 37.72))) * 43758.5); fc = mix(fc, r1 < 0.34 ? vec3(0.12, 0.2, 1.3) : r1 < 0.62 ? vec3(1.2, 0.75, 0.15) : r1 < 0.8 ? vec3(0.1, 0.9, 0.5) : vec3(0.1), 0.62); }
                add += fc * uFloodK * (0.06 + 0.94 * max(dot(nw, L), 0.0)) * 1.9 / (0.7 + d2 * 0.16) * (1.0 - d2 / 170.0); } } }
          } else {
            if (reflectedLight.directDiffuse.r + reflectedLight.directSpecular.r > 1e-4) { vec3 gt = mix(vec3(1.0), glassTint(vWp, ${(extra.soft ?? 0).toFixed(2)}), uSunOn); reflectedLight.directDiffuse *= gt; reflectedLight.directSpecular *= gt;
              #ifdef USE_SHEEN
                sheenSpecularDirect *= gt;
              #endif
            }
            // the pools' bounce: the floor map under this point, blurrier and weaker with height, onto downward faces;
            // the vaults (high up) get it cooler and weaker: the rugs' red is lost on the way up (r01, r13, r16)
            vec2 bu = (vWp.xz - uBM.xy) / uBM.zw;
            vec3 bounce = textureLod(tBounce, bu, clamp(log2(1.0 + vWp.y * 4.0), 0.0, 5.0)).rgb;
            float hy = smoothstep(2.6, 4.8, vWp.y);
            bounce = mix(bounce, vec3(dot(bounce, vec3(0.3, 0.5, 0.2))) * vec3(1.06, 1.0, 0.92), 0.45);   // many pools and carpets mix: the stone stays cream (r01, r11)
            bounce = mix(bounce, vec3(dot(bounce, vec3(0.3, 0.45, 0.25))) * vec3(0.88, 0.95, 1.1), hy * 0.95) * (1.0 - 0.5 * hy);
            float bw = (0.12 + 0.88 * clamp(0.3 - 0.7 * nw.y, 0.0, 1.0)) / (1.0 + 0.18 * vWp.y);
            add += bounce * bw * uBounceK;
            // the glow of the windows, from the east, cool high up
            add += mix(uFillCol, vec3(0.78, 0.84, 0.95), hy) * uFillK * (0.45 + 0.55 * max(0.0, -nw.z)) / (1.0 + 0.06 * (vWp.z + 6.0));
            // close to the glass the reveals and piers stand in its own strong light, warm from the sunlit panes (r10, r15)
            float wd = max(vWp.z - uWinZ, 0.0); add += vec3(1.0, 0.80, 0.46) * uFillK * exp(-wd * 0.95) * smoothstep(4.9, 4.1, vWp.y) * smoothstep(0.0, 1.4, vWp.y) * (0.9 + 1.7 * abs(nw.x) + 3.6 * max(-nw.y, 0.0) * smoothstep(1.7, 0.9, wd));
            // the lamps (night, r39): each a white light in an opaque bowl, thrown up onto the arches and the vault over it, which stand
            // bright; what they send back lights the walls, the columns and the rugs of the side aisles dimly, the middle aisle's vaults stay dark
            // (only the six lamps of this bay and its neighbours: the others are too far to count)
            if (uLampK > 0.0) { int b0 = int(clamp(floor(vWp.x / uPitch + 3.5), 1.0, 5.0)) * 2 - 2;
            for (int i = 0; i < 6; i++) {
              vec3 L = uLamps[b0 + i] - vWp; float d2 = dot(L, L); L *= inversesqrt(d2);
              float cone = smoothstep(0.9, 0.985, L.y), lobe = smoothstep(0.3, 0.85, L.y), up = smoothstep(0.35, 0.95, -L.y);
              add += uLampCol * uLampK * 0.2 * (0.17 + 0.14 * cone + 0.42 * lobe + 13.0 * up * up) * (0.1 + 0.9 * max(dot(nw, L), 0.0)) / (0.3 + d2 * 0.35);
            } }
          }
          reflectedLight.indirectDiffuse += add * BRDF_Lambert(diffuseColor.rgb); }`);
  };
  mat.customProgramCacheKey = () => 'nasir-glass14-' + (extra.soft ?? 0) + prevKey + (extra.key || '') + '-' + out + sky;
  return mat;
}

// an outdoor material (courtyard, facades, roofs): a MeshStandardMaterial lit by the scaled sun and the sky
export function outdoorMat(params, opts = {}) {
  return glassPatch(new MeshStandardMaterial(params), opts.U || lightUniforms(), { ...opts, out: opts.out ?? true, key: opts.key || 'out' });
}

// the pools on the floor, once: for each 10 cm cell the glass colour its sun ray comes through (columns ignored),
// times the rugs' colour (red and cream together), blurred about half a metre; it lights the faces above it (see glassPatch)
let glassPx = null;   // [canvas, its pixels], read once
export function bounceMap(glassCanvas, into = null) {   // into: a map made earlier, written anew
  if (glassPx?.[0] !== glassCanvas) glassPx = [glassCanvas, glassCanvas.getContext('2d').getImageData(0, 0, glassCanvas.width, glassCanvas.height).data];
  const W = glassCanvas.width, H = glassCanvas.height, px = glassPx[1];
  const nx = Math.round((BM.x1 - BM.x0) / BM.d), nz = Math.round((BM.z1 - BM.z0) / BM.d);
  const a = new Float32Array(nx * nz * 3);
  const lin = (v) => Math.pow(v / 255, 2.2), RUG = [0.53, 0.46, 0.41];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = BM.x0 + (i + 0.5) * BM.d, z = BM.z0 + (j + 0.5) * BM.d, t = (-WIN.y - z) / SUN.z;
    if (t < 0) continue;
    const hx = x + SUN.x * t, hy = SUN.y * t, bx = Math.floor(hx / HALL.PITCH + 3.5);
    if (bx < 0 || bx > 6) continue;
    const u = (hx - (bx - 3) * HALL.PITCH) / WIN.w + 0.5, v = hy / WIN.crown;
    if (u < 0 || u > 1 || v < 0 || v > 1) continue;
    const X = Math.min(W - 1, Math.floor((u + designOf(bx)) / DESIGNS * W)), Y = Math.min(H - 1, Math.floor((1 - v) * H)), k = (Y * W + X) * 4;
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
  if (into) { into.image.data.set(out); into.needsUpdate = true; return into; }
  const t = new DataTexture(out, nx, nz, RGBAFormat, UnsignedByteType);
  t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// the sun has moved on: the colours on the floor and their glow on the walls go with it (the shaders read SUN itself)
export function turnSun(U, dir) { SUN.copy(dir); if (Math.abs(SUN.z) < 0.02) SUN.z = SUN.z < 0 ? -0.02 : 0.02; bounceMap(U.tGlass.value.image, U.tBounce.value); }

// standalone: a sample material lit the hall's way
export function build() { return glassPatch(new MeshStandardMaterial({ color: 0xdedad1, roughness: 0.8 }), lightUniforms(), { key: 'sample' }); }
