// The Tachara's stone and light (part 4). One shader for its dark grey limestone, near the photographs:
//  - today: the frames' smooth faces buff-grey with warm washes, hairline cracks and dark run-off under the cornices; the sides once
//    hidden in the mud brick left pick-dressed, coarse and honey-brown; breaks paler and rougher; the soil's splash low down;
//  - as built (`fresh`): one dark grey stone polished until it mirrored ("the insides ... an exceptionally glossy surface",
//    the excavation report), the sky and the doorways reflected in it faintly.
// The vertex attribute aS = (the block's own number 0..1, the finish 0 smooth, 1 pick-dressed, 2 broken).
// `relief`: the carved faces take their height from the relief atlas (tachara-atlas.js): the mesh is pushed out by it, the
// normal and the carving's own sun shadow are worked out at every pixel.
// The site's sun shadow box ends 100 m north of the palace, so the Tachara has its own: a depth picture of its meshes from
// the sun, drawn once (and again when the sun or moon changes); every Tachara material reads it (taLight). taLight also dims
// the sky under the complete state's roof by the plan, and adds the night's lamps (today floodlights, as built braziers).
import { MeshStandardMaterial, MeshBasicMaterial, Mesh, Scene, OrthographicCamera, WebGLRenderTarget, DepthTexture, Vector3, Vector4, Matrix4, Color, NearestFilter, DoubleSide, UnsignedIntType, DataTexture } from 'three';
import { noiseTex, lampU } from './stone.js';
import { TURN, toSite } from './frame.js';
import { TA, yF, FRAMES, KIND } from './tachara-plan.js';
import { doorsGLSL, doorsMark, fromFrames } from './door-light.js';
import { castersOf, addCaster } from './casters.js';
import { PAINT_GLSL } from './relief-paint.js';

export const NL = 10;
const empty = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); empty.needsUpdate = true;
export const taU = {
  taSh: { value: empty }, taM: { value: new Matrix4() }, taOn: { value: 0 }, taSun: { value: new Vector3(0, 1, 0) }, taNight: lampU.lampK,
  taLp: { value: Array.from({ length: NL }, () => new Vector4(0, -999, 0, 0)) },    // world position, power
  taLd: { value: Array.from({ length: NL }, () => new Vector4(0, 1, 0, 0.5)) },     // aim, cone (cos); cone < -1.5: a fire
  taLc: { value: new Color(1.0, 0.6, 0.3) },
};

// ------------------------------------------------------------------ the static sun shadow
const SIZE = 2048, HALF = 31, casters = new Set(), dir = new Vector3(), last = new Vector3();
let RT = null, cam = null, sc = null, count = -1, key = null, keyScene = null;
export function casts(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; addCaster(casters, m); } }); return o; }
function drawShadow(renderer, scene) {
  if (keyScene !== scene) { keyScene = scene; key = null; scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow && !key) key = o; }); count = -1; }
  if (!key) return;
  dir.setFromMatrixPosition(key.matrixWorld).sub(new Vector3().setFromMatrixPosition(key.target.matrixWorld)).normalize();
  if (count === casters.size && dir.dot(last) > 0.99998) return;
  const mine = castersOf(casters, scene);
  last.copy(dir); taU.taSun.value.copy(dir); count = casters.size;
  if (!RT) {
    const depth = new DepthTexture(SIZE, SIZE, UnsignedIntType); depth.minFilter = depth.magFilter = NearestFilter;
    RT = new WebGLRenderTarget(SIZE, SIZE, { depthTexture: depth, generateMipmaps: false }); cam = new OrthographicCamera(-HALF, HALF, HALF, -HALF, 1, 160);
  }
  const c = toSite(TA.cx, yF + 1, TA.cz - 1); cam.position.copy(c).addScaledVector(dir, 80); cam.lookAt(c); cam.updateMatrixWorld();
  const mat = new MeshBasicMaterial({ side: DoubleSide }); sc = new Scene();
  for (const m of mine) { const q = new Mesh(m.userData.full || m.geometry, mat); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.frustumCulled = false; sc.add(q); }
  const old = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(RT); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = au;
  mat.dispose();
  taU.taM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  taU.taSh.value = RT.depthTexture; taU.taOn.value = 1;
}
// on a mesh that is in view whenever the palace is: keeps the shadow picture up to date
export function shadowHook(mesh, also) { mesh.onBeforeRender = (r, s, c) => { if (r.getRenderTarget() !== RT || !RT) drawShadow(r, s); if (also) also(r, s, c); }; return mesh; }

// ------------------------------------------------------------------ the light every Tachara material shares
const C = Math.cos(TURN).toFixed(6), S = Math.sin(TURN).toFixed(6);
const LIGHT = /* glsl */`
  uniform highp sampler2D taSh; uniform mat4 taM; uniform float taOn; uniform vec3 taSun; uniform float taNight; uniform vec4 taLp[${NL}]; uniform vec4 taLd[${NL}]; uniform vec3 taLc;
  vec3 taLoc(vec3 P) { return vec3(P.x * ${C} - P.z * ${S} - ${TA.cx.toFixed(3)}, P.y - ${yF.toFixed(3)}, P.x * ${S} + P.z * ${C} - ${TA.cz.toFixed(3)}); }
  float taShadow(vec3 P, vec3 N) {
    if (taOn < 0.5) return 1.0;
    vec3 q = (taM * vec4(P + N * 0.045, 1.0)).xyz; if (min(q.x, q.y) < 0.002 || max(q.x, q.y) > 0.998) return 1.0;
    if (dot(N, taSun) < -0.05) return 1.0;   // turned from the sun: no light to shade
    float a = 0.0, t = ${(1 / SIZE).toFixed(7)};
    // 3 x 3 cells weighed by the point's place in its cell: a soft edge ~4 cm wide, no steps
    vec2 g = q.xy * ${SIZE.toFixed(1)} - 1.0, f = fract(g), b = (floor(g) + 0.5) * t;
    for (int j = 0; j <= 2; j++) for (int i = 0; i <= 2; i++) {
      float wx = i == 0 ? 1.0 - f.x : (i == 2 ? f.x : 1.0), wy = j == 0 ? 1.0 - f.y : (j == 2 ? f.y : 1.0);
      a += wx * wy * step(q.z - 0.00018, texture2D(taSh, b + vec2(float(i), float(j)) * t).r); }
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
        reflectedLight.directDiffuse *= sh; reflectedLight.directSpecular *= sh;
        reflectedLight.indirectDiffuse *= sk; reflectedLight.indirectSpecular *= sk;
        // the sunlit ground's and walls' bounce on faces turned from the sun, by day; the moonlit sky by night
        reflectedLight.indirectDiffuse += material.diffuseColor * mix(vec3(0.17, 0.15, 0.125) * (0.7 + 0.3 * (1.0 - abs(taN.y))), vec3(0.03, 0.036, 0.05), clamp(taNight, 0.0, 1.0)) * sk * (sk != 1.0 ? 2.1 : 1.0);
        if (sk != 1.0) reflectedLight.indirectDiffuse += material.diffuseColor * vec3(0.075, 0.052, 0.034) * (1.0 - 0.45 * taN.y) * clamp(taNight, 0.0, 1.0);   // the fires' light thrown back by the room
        #ifdef RELIEF
          // carved work in the shade: the open sky lies above and to one side, so a rounded body still turns from light to dark
          { vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz) - taN; float fm = dot(nW, normalize(vec3(0.0, 0.75, 0.0) + normalize(vT) * 0.65));
            reflectedLight.indirectDiffuse *= clamp(1.0 + 1.5 * fm, 0.5, 1.4); }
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
// today's stone block by block: [how many blocks are blue grey, how much of the warm wash of iron lies on the faces, how dark the run-off]; by eye beside the photographs (NOTES.md, "The stone block by block"); [0, 0, 0]: one buff stone
export const TONE = { tachara: [0.3, 0.75, 0.5], frames: [0.2, 0.62, 0.26], hundred: [0.42, 0.5, 0.35], hadish: [0.72, 0.6, 0.75] };
export function taStone({ fresh = false, relief = null, seed = 1, tone = null } = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0 });
  const u = { nTex: { value: noiseTex() }, uSeed: { value: seed }, rTex: { value: relief ? relief.tex : null }, uTone: { value: tone || [0, 0, 0] } };
  m.userData.u = u;
  m.defines = { ...(fresh ? { FRESH: 1 } : {}), ...(relief ? { RELIEF: 1 } : {}), ...(relief?.paint ? { PAINT: 1 } : {}) }; if (relief?.paint) { Object.assign(u, relief.paint.u); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; }   // (before the plain stone it lies against)
  const mx = relief ? relief.MX.toFixed(2) : '1.0', my = relief ? relief.MY.toFixed(2) : '1.0', hs = relief ? (1 / relief.HS).toFixed(4) : '1.0';
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 aS; varying vec2 vS; varying vec3 vWp; varying vec3 vWn;
      #ifdef RELIEF
        attribute vec2 aUv; attribute vec3 aT; varying vec2 vUv; varying vec3 vT; uniform sampler2D rTex;
      #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef RELIEF
        vUv = aUv; vT = normalize(mat3(modelMatrix) * aT); transformed += objectNormal * textureLod(rTex, aUv, 3.7).r * ${hs};
      #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal); vS = aS;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D nTex; uniform float uSeed; uniform vec3 uTone; varying vec2 vS; varying vec3 vWp; varying vec3 vWn;
      #ifdef RELIEF
        varying vec2 vUv; varying vec3 vT; uniform sampler2D rTex;
      #endif
      #ifdef PAINT
        ${PAINT_GLSL}
      #endif
      float th(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
      float gF; vec4 TN(vec2 p, float s) { return textureLod(nTex, p, log2(max(gF * s * 256.0, 1e-3))); }
      float pick(vec2 p) { vec2 q = mat2(0.8, 0.6, -0.6, 0.8) * p; float n = 1.0 - smoothstep(0.004, 0.022, gF); return 0.5 + (TN(p * vec2(0.83, 0.71) + 0.13, 0.8).r - 0.5) * 0.55 + (TN(q * vec2(1.9, 2.3) + 0.77, 2.1).b - 0.5) * 0.55 * (1.0 - smoothstep(0.012, 0.06, gF)) + (TN(q.yx * vec2(4.3, 5.1) + 0.4, 4.7).g - 0.5) * 0.6 * n; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 Ng = normalize(vWn);
      // the noise lies in the terrace's own planes (the face's nearest one), so it does not swirl round a rough face's dips
      vec3 Lx = vec3(${C}, 0.0, -${S}), Lz = vec3(${S}, 0.0, ${C}), An = abs(vec3(dot(Ng, Lx), Ng.y, dot(Ng, Lz)));
      vec3 T0 = An.x > max(An.y, An.z) ? Lz : Lx, B0 = An.y > max(An.x, An.z) ? Lz : vec3(0.0, 1.0, 0.0);
      gF = max(length(fwidth(vWp)), 1e-4);
      float id = vS.x, rg = smoothstep(0.15, 0.85, vS.y), brk = smoothstep(1.2, 1.9, vS.y), shR = 1.0;
      vec2 gp = vec2(dot(vWp, T0), dot(vWp, B0)) + vec2(id * 37.0, id * 11.0);
      vec4 a = TN(gp * 0.043 + uSeed * 0.17, 0.043), b = TN(gp.yx * vec2(0.17, 0.15) + 0.3, 0.17), d = TN(gp * 0.71 + 0.6, 0.71), e = TN(gp * 3.1, 3.1), r = TN(gp * vec2(0.55, 0.035) + 0.21, 0.55);
      vec4 fi = TN(gp.yx * 9.7 + 0.37, 9.7); float grain = (e.r - 0.5) * (1.0 - smoothstep(0.004, 0.02, gF)) + (fi.g - 0.5) * (1.0 - smoothstep(0.001, 0.006, gF));
      #ifdef FRESH
        vec3 c = vec3(0.155, 0.16, 0.168) * (0.92 + 0.16 * a.r + 0.1 * (d.g - 0.5) + 0.12 * grain) * (0.95 + 0.1 * id);
        // a few pale veins
        c += 0.022 * (1.0 - smoothstep(0.0, 0.009 + gF, abs(a.g + 0.2 * b.r - 0.62)));
        c = mix(c, vec3(0.3, 0.295, 0.28) * (0.9 + 0.2 * d.r), rg); float rough = mix(0.16 + 0.06 * d.b, 0.85, rg);
      #else
        // the smooth faces: buff-grey, blue-grey where the polish lasts, warm ochre washes, dark run-off
        vec3 c = mix(vec3(0.60, 0.57, 0.505), vec3(0.64, 0.585, 0.485), smoothstep(0.35, 0.7, a.r * 0.6 + b.g * 0.25 + id * 0.25));
        c = mix(c, vec3(0.44, 0.445, 0.435), smoothstep(0.5, 0.72, b.b * 0.6 + a.g * 0.4) * 0.24);
        c *= 0.9 + 0.14 * id + (d.r - 0.5) * 0.15 + (b.r - 0.5) * 0.12 + grain * 0.34;
        c = mix(c, vec3(0.22, 0.2, 0.175), smoothstep(0.56, 0.86, r.r) * smoothstep(0.4, 0.7, a.b) * 0.3);
        // each block its own stone: blue grey, buff or pale; a warm wash of iron over it in tongues from its top edge down, dark run-off beside it. The noise is shifted from block to block (gp), so nothing runs on over a joint
        if (uTone.x + uTone.y > 0.0) { float b1 = fract(id * 57.31 + 0.13), b2 = fract(id * 91.7 + 0.41), b3 = fract(id * 33.9 + 0.77); vec4 tg = TN(gp * vec2(0.33, 0.06) + 0.47, 0.33), pa = TN(gp.yx * 0.37 + 0.19, 0.37); float fr9 = (e.b - 0.5) * 0.16 + (fi.r - 0.5) * 0.1 * (1.0 - smoothstep(0.002, 0.012, gF));
          float gy = smoothstep(1.02 - uTone.x, 0.94 - uTone.x, 1.0 - b1); gy = max(gy, 0.6 * smoothstep(0.46, 0.76, pa.r * 0.55 + b.r * 0.35 + 0.1 * e.g + fr9) * uTone.x); c = mix(c, vec3(0.345, 0.36, 0.36) * (0.86 + 0.28 * d.r + 0.16 * (b2 - 0.5)), gy * 0.68);
          c = mix(c, vec3(0.71, 0.665, 0.58) * (0.94 + 0.12 * d.b), 0.55 * smoothstep(0.72, 0.8, b2) * (1.0 - gy));
          float w1 = tg.r * 0.45 + pa.g * 0.35 + d.a * 0.2 + (b3 - 0.5) * 0.16, wm = smoothstep(0.4, 0.68, w1 + fr9); c = mix(c, mix(vec3(0.62, 0.425, 0.235), vec3(0.7, 0.55, 0.36), smoothstep(0.35, 0.65, d.r)) * (0.9 + 0.2 * e.r), wm * 0.62 * uTone.y);
          c *= 1.0 - uTone.z * 0.5 * smoothstep(0.48, 0.78, tg.b * 0.65 + pa.b * 0.35 + fr9); c = mix(c, vec3(0.74, 0.71, 0.64), 0.32 * smoothstep(0.57, 0.72, pa.a * 0.45 + d.g * 0.55 + fr9) * (1.0 - rg)); }
        // small dark pits, each its own size, seen close
        { vec2 pc = gp * 13.0, ci = floor(pc); float pn = th(dot(ci, vec2(1.7, 113.3)) + id * 7.0), pr = 0.05 + 0.13 * fract(pn * 17.0); vec2 pv = fract(pc) - 0.5 - (vec2(fract(pn * 7.3), fract(pn * 31.7)) - 0.5) * 0.5; c *= 1.0 - 0.36 * step(0.86, pn) * (1.0 - smoothstep(pr * 0.5, pr, length(pv))) * (1.0 - smoothstep(0.003, 0.012, gF)); }
        c = mix(c, vec3(0.6, 0.5, 0.35), smoothstep(0.62, 0.78, a.a * 0.6 + b.r * 0.4) * 0.45);
        // hairline cracks, and scars where a thin skin has flaked off
        float ck = (1.0 - smoothstep(0.0, 0.007 + gF * 0.5, abs(TN(gp * vec2(0.13, 0.21) + 0.7, 0.21).r - 0.5) * 0.7)) * smoothstep(0.45, 0.62, b.a) * (1.0 - smoothstep(0.012, 0.045, gF));
        c *= 1.0 - 0.55 * ck * (1.0 - rg);
        float scar = smoothstep(0.62, 0.66, d.g * 0.55 + b.g * 0.45) * (1.0 - rg); c = mix(c, vec3(0.57, 0.52, 0.43), scar * 0.5);
        // pick-dressed: coarse, honey-brown, the pits darker; a break: paler, rawer
        float pk = pick(gp); vec3 pc = mix(vec3(0.52, 0.45, 0.35), vec3(0.635, 0.585, 0.49), smoothstep(0.3, 0.7, a.r * 0.5 + b.g * 0.5)) * (0.72 + 0.55 * pk) * (0.92 + 0.16 * id);
        pc = mix(pc, vec3(0.3, 0.28, 0.25), smoothstep(0.55, 0.8, a.b * 0.6 + r.g * 0.4) * 0.45);
        if (uTone.x + uTone.y > 0.0) pc *= mix(vec3(1.0), c / max(dot(c, vec3(0.333)), 0.05), 0.55) * mix(1.0, dot(c, vec3(0.333)) / 0.53, 0.45);
        c = mix(c, pc, rg); c = mix(c, vec3(0.62, 0.55, 0.44) * (0.78 + 0.4 * pk), brk * 0.6);
        c = mix(c, vec3(0.46, 0.37, 0.27), 0.45 * (1.0 - smoothstep(0.0, 0.7, taLoc(vWp).y + 0.05)) * step(-0.1, taLoc(vWp).y) + 0.4 * (1.0 - smoothstep(-2.4, -1.9, taLoc(vWp).y)));
        float rough = mix(0.62, 0.95, rg);
      #endif
      vec2 rl = vec2(0.0);
      #ifdef RELIEF
        { vec2 px = vec2(1.0 / ${mx}, 1.0 / ${my}), e2 = px * max(0.0045, gF);
          vec2 h0 = texture2D(rTex, vUv).rg; float hb = textureLod(rTex, vUv, 5.0).r;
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
            if (gF < 0.05 && ln > 0.0 && lh > 1e-3 && hb + textureLod(rTex, vUv, 6.5).r > 0.002) {
              float k = ln / lh, tm = min(0.45, 0.075 / k), oc = 0.0, y0 = h0.r * ${hs}, ld = log2(max(gF * 256.0, 1.0)); vec2 q2 = vec2(lt, lb) / lh * px;
              for (int i = 1; i <= 10; i++) { float t = tm * (float(i) - 0.5) / 10.0; oc = max(oc, smoothstep(0.0008, 0.005, textureLod(rTex, vUv + q2 * t, ld).r * ${hs} - y0 - k * t)); }
              shR = 1.0 - oc * (1.0 - smoothstep(0.03, 0.05, gF));
            }
          #endif
        }
      #endif
      diffuseColor.rgb *= c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 g = vec2(0.0); float nr = 1.0 - smoothstep(0.02, 0.09, gF);
        #ifndef FRESH
          float h0 = pick(gp); g += vec2(pick(gp + vec2(0.03, 0.0)) - h0, pick(gp + vec2(0.0, 0.03)) - h0) / 0.03 * (0.004 + 0.02 * rg) * nr; { float q = (1.0 - smoothstep(0.0012, 0.006, gF)); g += (vec2(fi.r, fi.b) - 0.5) * (0.1 + 0.35 * rg) * q + (vec2(e.g, e.b) - 0.5) * (0.035 + 0.4 * rg) * (1.0 - smoothstep(0.004, 0.02, gF)); }
          g += (vec2(b.r, b.g) - 0.5) * 0.025;
        #else
          g += (vec2(b.r, b.g) - 0.5) * 0.012;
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
          { float sk = taSky(vWp); if (sk != 1.0) env = mix(vec3(0.3, 0.27, 0.235), vec3(0.42, 0.42, 0.42), clamp(sk - 0.75, 0.0, 1.0)) * (0.8 + 0.25 * R.y); }   // indoors: the pale walls, no horizon
          reflectedLight.indirectSpecular += env * fr * (1.0 - rg) * mix(1.0, 0.03, clamp(taNight, 0.0, 1.0)); }
        #endif`);
  };
  m.customProgramCacheKey = () => 'ta-stone' + (relief ? 'R' : '') + (relief?.paint ? 'P' : '') + (fresh ? 'F' : '');
  return taLight(m, { roof: fresh });
}
export const meta = {
  id: 'persepolis-site/tachara-stone', name: { fa: 'سنگ تچر', en: 'The Tachara\'s stone' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-4-the-tachara'],
};
export function build(ctx = {}) { return taStone({ fresh: ctx.era === 'complete' }); }
