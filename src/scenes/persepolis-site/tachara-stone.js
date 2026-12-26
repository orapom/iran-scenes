// The Tachara's stone and light (part 4). One shader for its dark grey limestone, near the photographs:
//  - today: the frames' smooth faces buff-grey with warm washes, hairline cracks and dark run-off under the cornices; the sides once
//    hidden in the mud brick left pick-dressed, coarse and honey-brown; breaks paler and rougher; the soil's splash low down;
//  - as built (`fresh`): one dark grey stone polished until it mirrored ("the insides ... an exceptionally glossy surface",
//    the excavation report), the sky and the doorways reflected in it faintly.
// The vertex attribute aS = (the block's own number 0..1, the finish 0 smooth, 1 pick-dressed, 2 broken).
// `relief`: the carved faces take their height from the relief atlas (tachara-atlas.js): the mesh is pushed out by it, the
// normal and the carving's own sun shadow are worked out at every pixel.
// The site's sun shadow box ends 100 m north of the palace, so the Tachara has its own: a depth picture of its meshes from
// the sun, drawn anew when the sun or moon has moved (sun-picture.js); every Tachara material reads it (taLight). taLight also dims
// the sky under the complete state's roof by the plan, and adds the night's lamps (today floodlights, as built braziers).
import { SHEET_GLSL, sheet, uses } from './sheet-size.js';
import { MeshStandardMaterial } from 'three';
import { noiseTex, DAY_GLSL } from './stone.js';
import { TURN, toSite } from './frame.js';
import { TA, yF, FRAMES, KIND } from './tachara-plan.js';
import { doorsGLSL, doorsMark, fromFrames } from './door-light.js';
import { sunPicture, sunUniforms, sunSize } from './sun-picture.js';
import { FIELD_GLSL } from './light-field.js';
import { skinU, SKIN_GLSL } from './stone-skin.js';
import { PAINT_GLSL } from './relief-paint.js';
import { COAT_GLSL } from './stone-coat.js';

export const NL = 10;
export const taU = sunUniforms(NL, [1.0, 0.6, 0.3]);

// ------------------------------------------------------------------ the palace's own sun shadow
const SIZE = 2048, PX = sunSize(SIZE), HALF = 31, PIC = sunPicture({ u: taU, size: SIZE, half: HALF, far: 160, centre: () => toSite(TA.cx, yF + 1, TA.cz - 1),
  field: { box: [TA.cx - 14.4, TA.cx + 14.4, yF - 0.8, yF + 9.2, TA.cz - 21.6, TA.cz + 20.4], floor: yF, roof: yF + TA.beam + 0.8 } });
export const casts = PIC.casts, shadowHook = PIC.hook;

// ------------------------------------------------------------------ the light every Tachara material shares
const C = Math.cos(TURN).toFixed(6), S = Math.sin(TURN).toFixed(6);
const LIGHT = /* glsl */`${DAY_GLSL}${FIELD_GLSL}
  float lfG = -1.0;   // the eye's share of the light here, once the field is there (else -1)
  uniform highp sampler2D taSh; uniform mat4 taM; uniform float taOn; uniform vec3 taSun; uniform float taNight; uniform vec4 taLp[${NL}]; uniform vec4 taLd[${NL}]; uniform vec3 taLc;
  vec3 taLoc(vec3 P) { return vec3(P.x * ${C} - P.z * ${S} - ${TA.cx.toFixed(3)}, P.y - ${yF.toFixed(3)}, P.x * ${S} + P.z * ${C} - ${TA.cz.toFixed(3)}); }
  float taShadow(vec3 P, vec3 N) {
    if (taOn < 0.5) return 1.0;
    vec3 q = (taM * vec4(P + N * 0.045${PX.more}, 1.0)).xyz; if (min(q.x, q.y) < 0.002 || max(q.x, q.y) > 0.998) return 1.0;
    if (dot(N, taSun) < -0.05) return 1.0;   // turned from the sun: no light to shade
    float a = 0.0, t = ${PX.one};
    // 3 x 3 cells weighed by the point's place in its cell: a soft edge ~4 cm wide, no steps
    vec2 g = q.xy * ${PX.side} - 1.0, f = fract(g), b = (floor(g) + 0.5) * t;
    for (int j = 0; j <= 2; j++) for (int i = 0; i <= 2; i++) {
      float wx = i == 0 ? 1.0 - f.x : (i == 2 ? f.x : 1.0), wy = j == 0 ? 1.0 - f.y : (j == 2 ? f.y : 1.0);
      a += wx * wy * step(q.z - 0.00018${PX.more}, texture2D(taSh, b + vec2(float(i), float(j)) * t).r); }
    return a / 4.0;
  }
  vec3 taLamps(vec3 P, vec3 N) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < ${NL}; i++) {
      vec4 L = taLp[i]; if (L.w <= 0.0) continue;
      vec3 d = L.xyz - P; float r2 = max(dot(d, d), 0.4); vec3 l = d * inversesqrt(r2); float nl = max(dot(N, l), 0.0);
      if (taLd[i].w < -1.5) { acc += L.w * nl / (r2 + 0.8) * (1.0 - smoothstep(100.0, 400.0, r2)); continue; }
      acc += L.w * smoothstep(taLd[i].w, taLd[i].w + 0.3, dot(-l, taLd[i].xyz)) * nl / (r2 * 0.09 + 1.0) * (1.0 - smoothstep(400.0, 1200.0, r2));
    }
    return acc * taLc;
  }
  // the sky a point sees under the roof as built: the portico by its open front, the hall by its doors and windows, the rest dim
  float taSky(vec3 P) {
    #ifdef TA_ROOF
      vec3 p = taLoc(P); if (p.y > ${TA.beam.toFixed(2)} + 0.5 || abs(p.x) > 12.9 || p.z > 18.0 || p.z < -20.1) return 1.0;
      if (abs(p.x) < 7.75 && p.z > 8.9) return mix(0.9, 1.15, smoothstep(9.0, 18.0, p.z));
      if (abs(p.x) < 7.75 && abs(p.z) < 7.7) return (0.85 + 0.45 * smoothstep(-6.0, 7.5, p.z)) * (0.72 + 0.28 * smoothstep(0.0, 2.2, min(7.75 - abs(p.x), 7.7 - abs(p.z)))) * (0.8 + 0.2 * smoothstep(6.4, 3.0, p.y));
      return 0.66;
    #else
      return 1.0;
    #endif
  }
  // what the hall's doorway and windows throw in from the portico (door-light.js)
  ${doorsMark(doorsGLSL({ u: TA.hu, v: TA.hv, h: TA.beam + 0.5 }, fromFrames(FRAMES, KIND, /^(south|win\d)$/)))}`;
// wraps a material whose fragment shader has vWp and vWn (world place and normal)
export function taLight(m, { roof = false } = {}) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, taU);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + LIGHT)
      .replace(/float inner = [^;]*;/, 'float inner = 0.0;')   // the shared plaster's red is the gate's room only
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 taN = normalize(vWn); float sh = taShadow(vWp, taN), sk = taSky(vWp); if (sk != 1.0) { sk = max(sk + taDoors(vWp, taN), 0.06); if (dot(taN, taSun) < 0.0) sh = 0.0; }   // under a roof no other lamp shines through the walls on what looks away from the sun (it drew hard pale patches)
        reflectedLight.directDiffuse *= sh; reflectedLight.directSpecular *= sh; vec3 sp0 = reflectedLight.indirectSpecular;
        reflectedLight.indirectDiffuse *= sk; reflectedLight.indirectSpecular *= sk;
        // the sunlit ground's and walls' bounce on faces turned from the sun, by day; the moonlit sky by night
        reflectedLight.indirectDiffuse += material.diffuseColor * mix(vec3(0.17, 0.15, 0.125) * sunB * (0.7 + 0.3 * (1.0 - abs(taN.y))), vec3(0.03, 0.036, 0.05), clamp(taNight, 0.0, 1.0)) * sk * (sk != 1.0 ? 2.1 : 1.0);
        if (sk != 1.0) reflectedLight.indirectDiffuse += material.diffuseColor * vec3(0.075, 0.052, 0.034) * (1.0 - 0.45 * taN.y) * clamp(taNight, 0.0, 1.0);   // the fires' light thrown back by the room
        // by day: the light worked out from the palace's own walls, doors and roof (light-field.js) in place of all that
        #if NUM_HEMI_LIGHTS > 0
          { vec3 nF = normalize((vec4(normal, 0.0) * viewMatrix).xyz), fl = fieldAt(vWp, nF); float k = fl.z * (1.0 - clamp(taNight, 0.0, 1.0)); if (k > 0.0) { float t = max(fl.x + fl.y, 1e-3), ey = fieldEye(t) * fieldFoot(vWp, taN); vec3 up = hemisphereLights[0].skyColor;
            lfG = t * ey; if (dot(taN, taSun) < 0.0) { reflectedLight.directDiffuse *= 1.0 - k; reflectedLight.directSpecular *= 1.0 - k; } reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, material.diffuseColor * RECIPROCAL_PI * (up * fl.x + lfW * dot(up, vec3(0.333)) * fl.y) * ey, k); reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, sp0 * min(lfG, 1.2), k); } }
        #endif
        #ifdef RELIEF
          // carved work in the shade: the open sky lies above and to one side, so a rounded body still turns from light to dark
          { vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz) - taN; float fm = dot(nW, normalize(vec3(0.0, 0.75, 0.0) + normalize(vT) * 0.65));
            reflectedLight.indirectDiffuse *= clamp(1.0 + (lfG >= 0.0 ? 0.7 : 1.5) * fm, 0.5, 1.4); }   // (the worked-out light already knows the side it comes from)
        #endif
      }`)
      // the lamps and fires last, after the shared materials' night cooling
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
      if (taNight > 0.001) reflectedLight.directDiffuse += material.diffuseColor * taLamps(vWp, normalize((vec4(normal, 0.0) * viewMatrix).xyz)) * taNight;`);
  };
  m.defines = { ...(m.defines || {}), ...(roof ? { TA_ROOF: 1 } : {}) };
  m.customProgramCacheKey = () => (ck ? ck.call(m) : '') + '-ta' + (roof ? 'r' : '');
  return m;
}

// ------------------------------------------------------------------ the stone
// today's stone block by block: [how many blocks are blue grey, how much of the warm wash of iron lies on the faces, how dark the run-off]; by eye beside the photographs (NOTES.md, "The stone block by block"); [0, 0, 0]: one buff stone; soil: how high over the floor the debris lay until 1930 (metres; ours)
export const TONE = { tachara: [0.3, 0.75, 0.5], frames: [0.2, 0.62, 0.26], hundred: Object.assign([0.42, 0.5, 0.35], { soil: 2.6 }), hadish: [0.72, 0.6, 0.75] };
// coat: the thin whitish coat of the state as built (stone-coat.js): on every carved relief, elsewhere where the caller asks
export function taStone({ fresh = false, relief = null, seed = 1, tone = null, coat = !!relief } = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0 });
  const u = { nTex: { value: noiseTex() }, uSeed: { value: seed }, rTex: { value: relief ? relief.tex : null }, uTone: { value: tone || [0, 0, 0] }, uSoil: { value: tone?.soil || 0 }, shB: relief ? sheet(relief.tex, relief.MX / relief.tex.image.width) : { value: 0 } };
  m.userData.u = u; if (relief) uses(m, relief.tex);
  m.defines = { ...(fresh ? { FRESH: 1 } : {}), ...(relief ? { RELIEF: 1 } : {}), ...(relief?.paint ? { PAINT: 1 } : {}), ...(fresh && coat ? { COAT: 1 } : {}) }; if (relief?.paint) { Object.assign(u, relief.paint.u); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; }   // (before the plain stone it lies against)
  const mx = relief ? relief.MX.toFixed(2) : '1.0', my = relief ? relief.MY.toFixed(2) : '1.0', hs = relief ? (1 / relief.HS).toFixed(4) : '1.0';
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u, skinU());
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 aS; varying vec2 vS; varying vec3 vWp; varying vec3 vWn;
      #ifdef RELIEF
        attribute vec2 aUv; attribute vec3 aT; varying vec2 vUv; varying vec3 vT; uniform sampler2D rTex; ${SHEET_GLSL}
      #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef RELIEF
        vUv = aUv; vT = normalize(mat3(modelMatrix) * aT); transformed += objectNormal * sheetLod(rTex, aUv, 3.7).r * ${hs};
      #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal); vS = aS;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D nTex; uniform float uSeed; uniform vec3 uTone; uniform float uSoil; varying vec2 vS; varying vec3 vWp; varying vec3 vWn;
      #ifdef RELIEF
        varying vec2 vUv; varying vec3 vT; uniform sampler2D rTex; ${SHEET_GLSL}
      #endif
      #ifdef PAINT
        ${PAINT_GLSL}
      #endif
      float th(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
      float gF; vec4 TN(vec2 p, float s) { return textureLod(nTex, p, log2(max(gF * s * 256.0, 1e-3))); }
      ${SKIN_GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 Ng = normalize(vWn);
      // the noise lies in the terrace's own planes (the face's nearest one), so it does not swirl round a rough face's dips
      vec3 Lx = vec3(${C}, 0.0, -${S}), Lz = vec3(${S}, 0.0, ${C}), An = abs(vec3(dot(Ng, Lx), Ng.y, dot(Ng, Lz)));
      vec3 T0 = An.x > max(An.y, An.z) ? Lz : Lx, B0 = An.y > max(An.x, An.z) ? Lz : vec3(0.0, 1.0, 0.0);
      gF = max(length(fwidth(vWp)), 1e-4);
      float id = vS.x, rg = smoothstep(0.15, 0.85, vS.y), brk = smoothstep(1.2, 1.9, vS.y), shR = 1.0;
      vec2 gp = vec2(dot(vWp, T0), dot(vWp, B0)) + vec2(id * 37.0, id * 11.0);
      // what varies on a face is small and crisp (stone-skin.js: strongest at 1 to 4 cm, as measured on the photographs), and a block has one tone: no clouds
      vec4 b = TN(gp.yx * vec2(0.17, 0.15) + 0.3, 0.17), d = TN(gp * 0.71 + 0.6, 0.71), e = TN(gp * 3.1, 3.1), fi = TN(gp.yx * 9.7 + 0.37, 9.7); float grain = (e.r - 0.5) * (1.0 - smoothstep(0.004, 0.02, gF)) + (fi.g - 0.5) * (1.0 - smoothstep(0.001, 0.006, gF));
      vec4 s1 = sk(1.0, gp, 0.93, gF); float k1 = fract(id * 57.31 + 0.13), k2 = fract(id * 91.7 + 0.41), k3 = fract(id * 33.9 + 0.77), wear = 0.0;
      #ifdef FRESH
        vec3 c = vec3(0.155, 0.16, 0.168) * (1.0 + 0.05 * (b.r - 0.5) + 0.3 * s1.b + 0.12 * grain) * (0.93 + 0.14 * id);
        // a few pale veins
        c += 0.022 * (1.0 - smoothstep(0.0, 0.009 + gF, abs(b.g * 0.8 + 0.2 * d.r - 0.62)));
        c = mix(c, vec3(0.3, 0.295, 0.28) * (1.0 + 0.3 * sk(3.0, gp, 0.74, gF).b), rg); float rough = mix(0.19 - 0.2 * s1.b, 0.85, rg);
        #ifdef COAT
          float coatK = 0.0; ${COAT_GLSL((q, s) => `TN(${q}, ${s})`, 'gp', 'diffuse', 0.66, 's1.b * 0.4 + sk(1.0, gp * vec2(2.6, 0.34) + 0.4, 1.9, gF).b * 0.7 + sk(1.0, gp * vec2(1.7, 0.21) + 0.9, 3.7, gF).b * 0.5 - 0.14 * smoothstep(0.55, 0.7, sk(0.0, gp + 0.7, 2.3, gF).a)')} rough = mix(rough, 0.9, coatK); rg = max(rg, coatK * 0.9);
        #endif
      #else
        // the dressed faces (photographs cm/25, 16, 28, 48): one buff tone a block, its edges and patches flaked and pitted in thin scabs
        vec4 s0 = sk(0.0, gp + 0.37, 1.31, gF), w1 = sk(0.0, gp * vec2(1.0, 0.7) + 0.9, 5.3, gF), w2 = sk(0.0, gp * vec2(1.6, 0.34) + 2.3, 2.9, gF), s3 = sk(3.0, gp, 0.74, gF), s4 = sk(3.0, gp * vec2(1.0, 0.8) + 0.6, 2.7, gF); float jag = (e.g - 0.5) * 0.05 + (d.b - 0.5) * 0.08;
        wear = clamp(0.08 + 0.3 * k3 * k3 + 0.5 * smoothstep(0.5, 0.6, w1.a + jag + 0.16 * (k3 - 0.5)), 0.0, 1.0); float fine = mix(s1.b, s0.b, wear);
        vec3 c = mix(vec3(0.585, 0.532, 0.45), vec3(0.61, 0.54, 0.435), k2) * (0.95 + 0.1 * id) * clamp(1.0 + fine * (0.6 + 0.6 * wear) + grain * 0.14, 0.45, 1.35);
        c = mix(c, c * 1.1 + 0.012, 0.6 * smoothstep(0.5, 0.6, w1.a + jag + 0.16 * (k3 - 0.5)) * (1.0 - rg));   // where the old skin is off: a little paler
        // iron over it in soft upright runs, the same lightness; some blocks blue grey as a whole; dark run-off in narrow streaks
        if (uTone.x + uTone.y > 0.0) { float gy = smoothstep(1.03 - uTone.x, 0.97 - uTone.x, k1); c = mix(c, vec3(dot(c, vec3(0.33, 0.45, 0.22))) * vec3(0.96, 0.975, 0.96) * 0.93, gy * 0.7);
          c = mix(c, c * vec3(1.12, 0.96, 0.78), uTone.y * (1.0 - 0.6 * gy) * (0.25 + 0.6 * smoothstep(0.38, 0.62, w2.a + jag * 0.6))); 
          // the weather goes over the joints (three judges, 25 Dec: "one colour a block" was wrong as well): remains of the old grey skin with ragged edges, iron where it is off, a whitish film in thin tatters, dark water runs widening downward
          vec2 gq = vec2(dot(vWp, T0), dot(vWp, B0)); vec4 p1 = sk(0.0, gq * vec2(1.0, 0.62) + 4.1, 3.3, gF), p2 = sk(0.0, gq * vec2(1.0, 0.8) + 7.7, 1.7, gF), p3 = sk(1.0, gq * vec2(1.5, 0.5) + 1.3, 4.3, gF); float jg = jag * 1.5 + (fi.b - 0.5) * 0.03;
          float gs = smoothstep(0.47, 0.56, p1.a + jg + 0.12 * (k1 - 0.5)) * (0.55 + 0.45 * smoothstep(0.4, 0.52, p2.a + jg)); c = mix(c, vec3(dot(c, vec3(0.33, 0.45, 0.22))) * vec3(0.95, 0.965, 0.94) * 0.86, gs * min(1.0, 0.35 + uTone.x) * 0.8 * (1.0 - 0.6 * rg));
          c = mix(c, c * vec3(1.1, 0.95, 0.74), (1.0 - gs) * uTone.y * 0.55 * smoothstep(0.45, 0.56, p2.a - jg)); c = mix(c, vec3(0.7, 0.675, 0.62), 0.34 * smoothstep(0.56, 0.62, p3.a + jg * 1.6) * smoothstep(-0.12, 0.1, s1.b + s0.b) * (1.0 - rg));
          float rn = TN(vec2(gp.x * 1.3, gp.y * 0.045 + k2), 1.3).r * 0.6 + TN(vec2(gp.x * 3.7, gp.y * 0.09 + k3), 3.7).g * 0.4; c *= 1.0 - uTone.z * 0.85 * smoothstep(0.52, 0.76, rn) * smoothstep(0.4, 0.6, p3.a + (p1.a - 0.5) * 0.4); }
        // what stood free since antiquity wears a pale yellow-pink skin of dust, what lay in the debris until the digging of 1930 is pale grey: a sharp line between, block by block a little up or down (Report 2017, pp. 108-112: M; the line's height ours)
        if (uSoil > 0.0) { float hy = taLoc(vWp).y - uSoil - (fract(id * 47.13) - 0.5) * 0.7 - (d.r - 0.5) * 0.25, up9 = smoothstep(-0.05, 0.05, hy); float lm = dot(c, vec3(0.333)); c = mix(c, mix(vec3(lm) * vec3(0.98, 1.0, 1.01) * 1.04, vec3(lm) * vec3(1.21, 1.0, 0.82), up9), 0.6); }
        // small dark pits, each its own size, seen close
        { vec2 pc = gp * 13.0, ci = floor(pc); float pn = th(dot(ci, vec2(1.7, 113.3)) + id * 7.0), pr = 0.05 + 0.13 * fract(pn * 17.0); vec2 pv = fract(pc) - 0.5 - (vec2(fract(pn * 7.3), fract(pn * 31.7)) - 0.5) * 0.5; c *= 1.0 - 0.36 * step(0.86, pn) * (1.0 - smoothstep(pr * 0.5, pr, length(pv))) * (1.0 - smoothstep(0.003, 0.012, gF)); }
        // a thin jagged crack through a block here and there, its edges chipped paler
        { float ly = gp.y / 2.3 + k2 * 5.0, li = floor(ly), h9 = th(li * 3.1 + id * 91.0); if (h9 < 0.6) { float x9 = gp.x, o9 = (fract(ly) - 0.3 - 0.9 * h9) * 2.3 + (h9 * 4.4 - 1.0) * (abs(fract(x9 / 5.0 + k3) - 0.5) - 0.25) * 2.2 + (TN(vec2(x9 * 0.21, h9), 0.21).r - 0.5) * 0.7 + (TN(vec2(x9 * 0.9, h9 + 0.3), 0.9).g - 0.5) * 0.12 + (TN(vec2(x9 * 4.1, h9 + 0.6), 4.1).b - 0.5) * 0.02;
          float g9 = smoothstep(0.42, 0.6, TN(vec2(x9 * 0.31 + 0.5, h9), 0.31).b), w9 = 0.0022 * g9 * (0.4 + 1.6 * d.r); c *= 1.0 + (0.16 * g9 * (1.0 - smoothstep(0.004, 0.012 + 0.02 * d.g, abs(o9))) - 0.7 * step(1e-4, w9) * (1.0 - smoothstep(w9, w9 + 0.0015 + gF * 0.8, abs(o9))) * min(1.0, w9 / (gF * 0.6 + 1e-4) + 0.15)) * (1.0 - rg); } }
        // the sides left from the pick: honey brown, gouge beside gouge, dark in the hollows; a break: paler, raw
        { float fl9 = smoothstep(0.8, 0.95, Ng.y); s3 = mix(s3, vec4(s0.rg * 0.5, s0.b * 0.6, 0.5), fl9); s4 = mix(s4, vec4(w1.rg * 0.3, w1.b * 0.4, 0.5), fl9); }   // what lies flat is trodden, not picked
        float pk = 0.5 + s3.b * 1.3; vec3 pc = mix(vec3(0.505, 0.445, 0.37), vec3(0.55, 0.495, 0.42), k2) * clamp(1.0 + (s3.b * 1.8 + s4.b * 0.85) * (0.55 + 0.9 * smoothstep(0.4, 0.6, w1.a)), 0.25, 1.5) * (0.93 + 0.14 * id); pc = mix(pc, pc * vec3(1.04, 0.96, 0.86), smoothstep(0.42, 0.6, w1.a + jag));
        if (uTone.x + uTone.y > 0.0) pc *= mix(vec3(1.0), c / max(dot(c, vec3(0.333)), 0.05), 0.2);
        c = mix(c, pc, rg); c = mix(c, vec3(0.58, 0.52, 0.425) * clamp(1.0 + s0.b * 1.1 + w1.b * 0.7, 0.4, 1.4), brk * 0.7);
        c = mix(c, vec3(0.46, 0.37, 0.27), 0.45 * (1.0 - smoothstep(0.0, 0.7, taLoc(vWp).y + 0.05)) * step(-0.1, taLoc(vWp).y) + 0.4 * (1.0 - smoothstep(-2.4, -1.9, taLoc(vWp).y)));
        float rough = mix(0.62, 0.95, rg);
      #endif
      vec2 rl = vec2(0.0);
      #ifdef RELIEF
        { vec2 px = vec2(1.0 / ${mx}, 1.0 / ${my}), e2 = px * max(0.0045, gF);
          vec2 h0 = texture2D(rTex, vUv).rg; float hb = sheetLod(rTex, vUv, 5.0).r;
          rl = vec2(texture2D(rTex, vUv + vec2(e2.x, 0.0)).r - texture2D(rTex, vUv - vec2(e2.x, 0.0)).r, texture2D(rTex, vUv + vec2(0.0, e2.y)).r - texture2D(rTex, vUv - vec2(0.0, e2.y)).r) * ${hs} / (2.0 * e2 / px);
          #ifdef PAINT   // as built: the pigments over the stone (relief-paint.js), matt where the stone is polished
            { vec4 pt = reliefPaint(vUv, h0.r * ${hs}, 0.5 + (d.g - 0.5) * 0.7 + grain * 0.8, gF, 0.0); c = mix(c, pt.rgb / max(diffuse, vec3(0.01)), pt.a); rough = mix(rough, 0.93, pt.a); rg = max(rg, pt.a); }
          #endif
          // the hollows beside the figures: less sky, dust in them
          c *= 1.0 - clamp((hb - h0.r) * ${hs} * 26.0, 0.0, 0.42);
          #ifndef FRESH
            c = mix(c, vec3(0.6, 0.55, 0.465) * (0.78 + 0.4 * pk), h0.g * 0.7); rough = mix(rough, 0.95, h0.g); rg = max(rg, h0.g * 0.5);
            c *= 1.0 + 0.07 * smoothstep(0.1, 0.3, h0.r);
          #endif
          #if NUM_DIR_LIGHTS > 0
            vec3 L = normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz); vec3 Tw = normalize(vT);
            float lt = dot(L, Tw), lb = L.y, ln = dot(L, Ng), lh = length(vec2(lt, lb));
            if (gF < 0.05 && ln > 0.0 && lh > 1e-3 && hb + sheetLod(rTex, vUv, 6.5).r > 0.002) {
              float k = ln / lh, tm = min(0.45, 0.075 / k), oc = 0.0, y0 = h0.r * ${hs}, ld = log2(max(gF * 256.0, 1.0)); vec2 q2 = vec2(lt, lb) / lh * px;
              for (int i = 1; i <= 10; i++) { float t = tm * (float(i) - 0.5) / 10.0; oc = max(oc, smoothstep(0.0008, 0.005, sheetLod(rTex, vUv + q2 * t, ld).r * ${hs} - y0 - k * t)); }
              shR = 1.0 - oc * (1.0 - smoothstep(0.03, 0.05, gF));
            }
          #endif
        }
      #endif
      diffuseColor.rgb *= c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 g = vec2(0.0);
        #ifndef FRESH
          g = mix(mix(s1.rg * 0.16, s0.rg * 0.5, wear), (s3.rg * 1.15 + s4.rg * 0.75) * (0.55 + 0.9 * smoothstep(0.4, 0.6, w1.a)), rg) + brk * (w1.rg * 0.8 + s0.rg * 0.4); g += (vec2(b.r, b.g) - 0.5) * 0.02;
        #else
          g += (vec2(b.r, b.g) - 0.5) * 0.012 + s1.rg * 0.02;
        #endif
        vec3 Nw = normalize(Ng - T0 * g.x - B0 * g.y);
        #ifdef RELIEF
          Nw = normalize(Nw - normalize(vT) * rl.x - vec3(0.0, 1.0, 0.0) * rl.y);
        #endif
        normal = normalize((viewMatrix * vec4(Nw, 0.0)).xyz); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= shR; reflectedLight.directSpecular *= shR;
        #ifdef FRESH
        { // the polish: what the face mirrors, the sky above and the sunlit court below, more at a slant
          vec3 V = normalize(cameraPosition - vWp), Nr = normalize((vec4(normal, 0.0) * viewMatrix).xyz), R = reflect(-V, Nr); float fr = 0.035 + 0.6 * pow(1.0 - max(dot(V, Nr), 0.0), 5.0);
          vec3 env = R.y > 0.0 ? mix(vec3(0.62, 0.66, 0.7), vec3(0.2, 0.34, 0.6), smoothstep(0.0, 0.7, R.y)) : vec3(0.42, 0.37, 0.3);
          { float sk = taSky(vWp); if (sk != 1.0) env = mix(vec3(0.3, 0.27, 0.235), vec3(0.42, 0.42, 0.42), clamp(sk - 0.75, 0.0, 1.0)) * (0.8 + 0.25 * R.y); if (sk != 1.0 && lfG >= 0.0) env *= min(lfG, 1.0) * 0.55; }   // indoors: the pale walls, no horizon
          reflectedLight.indirectSpecular += env * fr * (1.0 - rg) * mix(1.0, 0.03, clamp(taNight, 0.0, 1.0)); }
        #endif`);
  };
  m.customProgramCacheKey = () => 'ta-stone' + (relief ? 'R' : '') + (relief?.paint ? 'P' : '') + (fresh ? 'F' : '') + (fresh && coat ? 'W' : '');
  return taLight(m, { roof: fresh });
}
export const meta = {
  id: 'persepolis-site/tachara-stone', name: { fa: 'سنگ تچر', en: 'The Tachara\'s stone' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-4-the-tachara'],
};
export function build(ctx = {}) { return taStone({ fresh: ctx.era === 'complete' }); }
