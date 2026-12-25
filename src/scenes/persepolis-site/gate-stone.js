// The stone of the Gate of All Nations, all procedural (no photo textures). The jambs, the colossi and the columns are
// the same grey limestone as the terrace, but standing 10-16 m up in the weather for 2,500 years they show it
// differently from the wall: warm honey and peach where the grey crust has flaked off in sheets, rust-orange stains
// running down from the iron of the lost clamps and the lichen, dark grey crust in the shelter of overhangs, thin
// vertical cracks and spalls, and on the colossi the carving: rows of spiral curls, feathers, the beard's locks.
//   mode 'block'  : ashlar blocks built as boxes; aF = (u, v, width, height) on each face, aB the block's number:
//                   chipped arrises at the block's edges, a fine joint, every block its own tone
//   mode 'carve'  : the sculpted figures (gate-sculpt.js); aReg the region carved (see gate-figures.js), the
//                   pattern laid in the figure's own frame and blended over the three planes; the joints of the
//                   courses run through them at the jamb's course heights
//   mode 'column' : the columns, their drum joints from aF.x (height above the base)
//   mode 'inscr'  : the trilingual inscription panels, rows of wedge-shaped signs cut in the stone (unreadable)
// Night: a few floodlights in the ground round the gate (sodium orange, as on the front), given per material.
import { COAT_GLSL } from './stone-coat.js';
import { MeshStandardMaterial, Color, Vector4, Matrix4 } from 'three';
import { noiseTex, lampU, DAY_GLSL } from './stone.js';
import { SKIN_GLSL, skinU } from './stone-skin.js';

export const GLAMPS = 16;
export const gateLampU = { gLampP: { value: Array.from({ length: GLAMPS }, () => new Vector4(0, -999, 0, 0)) }, gLampD: { value: Array.from({ length: GLAMPS }, () => new Vector4(0, 1, 0, 0.5)) },
  // the complete state's roofed hall: the sky's light inside falls off away from the three doorways (0: no roof)
  gRoofK: { value: 0 }, gToT: { value: new Matrix4() } };

export const GATE_LAMP_GLSL = `${DAY_GLSL}  uniform vec4 gLampP[${GLAMPS}]; uniform vec4 gLampD[${GLAMPS}]; uniform float lampK; uniform vec3 lampCol;
  uniform float gRoofK; uniform mat4 gToT;
  // under the roof (terrace frame, the hall 24.75 m square, ceiling at 16.9 m): the sky reaches in through the
  // doorways only; the passages under the lintels half shaded
  float roofOcc(vec3 P) {
    vec3 t = (gToT * vec4(P, 1.0)).xyz;
    float hall = smoothstep(26.2, 26.8, t.x) * (1.0 - smoothstep(50.95, 51.55, t.x)) * (1.0 - smoothstep(12.1, 12.6, abs(t.z))) * (1.0 - smoothstep(17.6, 17.9, t.y));
    float pass = (1.0 - smoothstep(2.1, 2.4, abs(t.z))) * (1.0 - smoothstep(11.6, 11.9, t.y)) * (smoothstep(21.4, 21.9, t.x) * (1.0 - smoothstep(26.2, 26.8, t.x)) + smoothstep(51.0, 51.5, t.x) * (1.0 - smoothstep(56.0, 56.4, t.x)));
    float dW = length(vec2(t.x - 26.5, t.z) * vec2(1.0, 1.6)), dE = length(vec2(t.x - 51.25, t.z) * vec2(1.0, 1.6)), dS = length(vec2((t.x - 38.875) * 1.6, t.z - 12.375));
    float near = max(max(exp(-dW / 5.5), exp(-dE / 5.5)), exp(-dS / 4.5)) * (1.0 - 0.5 * smoothstep(6.0, 14.0, t.y));
    return mix(1.0, mix(0.6, 1.0, 1.0 - abs(t.z) / 2.4), pass) * mix(1.0, 0.62 + 0.95 * near, hall);
  }
  // floodlights: position + power, aim + cos of the cone's edge; light falls off with distance squared, soft cone
  vec3 gateLamps(vec3 P, vec3 Nw) {
    float acc = 0.0;
    for (int i = 0; i < ${GLAMPS}; i++) {
      vec4 L = gLampP[i]; if (L.w <= 0.0) continue;
      vec3 l = L.xyz - P; float d2 = dot(l, l) + 2.5; l *= inversesqrt(d2);   // +2.5: a lamp's lens is not a point, no hot spot before it
      float c = dot(-l, gLampD[i].xyz), beam = smoothstep(gLampD[i].w, mix(gLampD[i].w, 1.0, 0.55), c);
      acc += max(dot(l, Nw), 0.0) * beam * L.w / d2;
    }
    return vec3(acc);
  }
  // the gate's floodlights are whiter than the plaza's sodium wash (night photos: grey-pink legs, honey tops, not one
  // orange): the site's lamp colour taken 25% toward a 3000 K white (more would part it from the wall seen from the plaza, lv-night-10250), at the same luminance
  vec3 gateLampCol() { vec3 c = mix(lampCol, vec3(1.0, 0.72, 0.45), 0.25); return c * dot(lampCol, vec3(0.2126, 0.7152, 0.0722)) / dot(c, vec3(0.2126, 0.7152, 0.0722)); }`;

// the carving on the lattices (needs h2()); shared with the Apadana's capitals (apadana-stone.js)
export const LAT_GLSL = `
  // ---- fix pass 1: the colossi's locks and feathers on the lattice the mesh carries (gate-sculpt.js, aLat = place on
  // the lattice, steps inside its edge, kind); heights 0..1
  // a lock: a round boss with the hair wound in a spiral to its eye
  float lockH(vec2 q) {
    vec2 id = floor(q + 0.5), f = q - id; float rn = h2(id + 7.3); f += (vec2(h2(id + 1.7), h2(id + 4.9)) - 0.5) * 0.07;
    float r = length(f) * 2.12, a = atan(f.y, f.x), dome = sqrt(max(0.0, 1.0 - r * r));
    float sp = abs(fract(a / 6.2832 - r * 1.25 + 0.15 * rn) - 0.5);
    return dome * (1.0 - 0.34 * smoothstep(0.17, 0.05, sp) * smoothstep(0.1, 0.3, r) * (1.0 - smoothstep(0.8, 1.0, r)));
  }
  // the wing: q.x along the feathers (0 at the shoulder .. 1 at the longest tips), q.y the feather's number; short
  // coverts in many rows over the shoulder, longer ones over them out to the flight feathers; each row's rounded tips
  // lie on the next; returns height, and in 'dip' the shade under the row above
  float wingH(vec2 q, out float dip) {
    float T[11]; T[0] = 0.05; T[1] = 0.10; T[2] = 0.155; T[3] = 0.21; T[4] = 0.27; T[5] = 0.335; T[6] = 0.41; T[7] = 0.50; T[8] = 0.61; T[9] = 0.74; T[10] = 1.02;
    float prev = 0.0; dip = 0.0;
    for (int k = 0; k < 11; k++) {
      float y = q.y + (mod(float(k), 2.0) < 0.5 ? 0.0 : 0.5), id = floor(y + 0.5), f = y - id;
      float tip = T[k] + 0.012 * (h2(vec2(id, float(k))) - 0.5) - mix(0.022, 0.05, T[k]) * 4.0 * f * f;
      if (q.x < tip) {
        float af = abs(f), h = 0.45 + 0.3 * smoothstep(prev, T[k], q.x);
        h *= 1.0 - 0.75 * smoothstep(0.4, 0.5, af);                                                   // the vane's edge
        h += 0.3 * (1.0 - smoothstep(0.03, 0.075, af)) - 0.18 * (1.0 - smoothstep(0.0, 0.035, abs(af - 0.11)));   // the shaft between two cut lines
        return h * smoothstep(0.0, 0.006, tip - q.x);
      }
      dip = max(dip, 1.0 - smoothstep(0.0, 0.016, q.x - tip)); prev = T[k];
    }
    return 0.25;
  }
  // the collar: a flower every 15 cm between two fillets (three lattice rows 7.5 cm apart)
  float rosH(vec2 q) {
    float v = (q.y - 1.0) * 0.075, u = (q.x - floor(q.x + 0.5)) * 0.15, r = length(vec2(u, v)), a = atan(v, u);
    float pet = 0.052 + 0.007 * cos(a * 12.0), f = (1.0 - smoothstep(pet - 0.006, pet, r)) * (0.55 + 0.45 * abs(cos(a * 6.0))) * smoothstep(0.012, 0.018, abs(r - 0.004) + 0.004);
    f = max(f, 1.0 - smoothstep(0.011, 0.015, r));
    return max(f, 0.9 * (1.0 - smoothstep(0.008, 0.013, abs(abs(v) - 0.082))));
  }
  float latH(vec2 q, float kind, out float dip) { dip = 0.0; return kind < 1.5 ? lockH(q) : kind < 2.5 ? wingH(vec2(q.x / 23.0, q.y), dip) : kind < 3.5 ? 0.5 + 0.5 * cos(q.y * 6.2832) : rosH(q); }
`;
const COMMON = `
  uniform sampler2D nTex; uniform float gSeed; uniform float courseY[12];${SKIN_GLSL}
  varying vec3 vWp; varying vec3 vOp; varying vec3 vOn; varying vec3 vM0; varying vec3 vM1; varying vec3 vM2;
  #ifdef HAS_F
    varying vec4 vF; varying float vB;
  #endif
  #ifdef HAS_K
    varying float vK;
  #endif
  #ifdef HAS_REG
    varying float vReg; varying float vOcc; varying vec4 vLat;
  #endif
  float h1(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
  float h2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  vec4 NZ(vec2 p) { return texture2D(nTex, p); }
  // ---- the carving: each pattern gives a height (0 deep .. 1 proud) on a plane
  // spiral curls in offset rows (cell c metres)
  float curls(vec2 p, float c) {
    p /= c; float row = floor(p.y); p.x += mod(row, 2.0) * 0.5;
    vec2 cell = floor(p), f = fract(p) - 0.5; float rnd = h2(cell + gSeed);
    f += (vec2(h2(cell + 3.1), h2(cell + 5.7)) - 0.5) * 0.12;
    float r = length(f) * 2.1, a = atan(f.y, f.x);
    float dome = clamp(1.0 - r * r, 0.0, 1.0);
    float sp = fract(a / 6.2832 + r * 1.6 + rnd);          // the groove winding in to the centre
    float groove = smoothstep(0.0, 0.18, abs(sp - 0.5) - 0.12);
    return sqrt(dome) * mix(0.62, 1.0, groove * smoothstep(0.15, 0.4, r) + (1.0 - smoothstep(0.1, 0.3, r)));
  }
  // small feathers like scales: rows of rounded tips pointing down
  float scales(vec2 p, float c) {
    p /= vec2(c, c * 0.8); float row = floor(p.y); p.x += mod(row, 2.0) * 0.5;
    vec2 f = fract(p) - vec2(0.5, 0.0);
    float tip = length(f * vec2(1.0, 0.9)) ;                // distance from the tip below
    float s = smoothstep(0.55, 0.42, tip) * (0.5 + 0.5 * f.y) + smoothstep(0.1, 0.0, abs(f.x)) * 0.12 * f.y;
    return clamp(s + 0.25 * (1.0 - smoothstep(0.0, 0.08, f.y)), 0.0, 1.0);
  }
  // the long wing feathers: fanning out from the root at R, rows ending in rounded tips
  float feathers(vec2 p) {
    vec2 d = p - vec2(-1.9, 3.4); float r = length(d), a = atan(d.y, -d.x);   // the root on the back, fanning up
    float w = 0.13 / max(r, 0.4), fa = a / w; float k = floor(fa), f = fract(fa) - 0.5;
    float rowL = 1.15 + 0.95 * floor((r - 0.2) / 0.95), rr = r - rowL;
    float body = 1.0 - pow(abs(f) * 2.0, 3.0);
    float shaft = smoothstep(0.06, 0.0, abs(f)) * 0.2;
    float tipEdge = smoothstep(0.0, 0.25, fract((r - 0.2) / 0.95));     // each row steps down under the next
    float barbs = 0.06 * sin((r * 38.0 + f * 9.0));                     // the barbs along each feather
    return clamp(body * (0.55 + 0.45 * tipEdge) + shaft + barbs, 0.0, 1.0);
  }
  ${LAT_GLSL}
  float beardLocks(vec2 p) { return curls(p, 0.085); }
  float crown(vec2 p, vec3 o) {   // vertical ribs round the crown, bands at its foot and rim
    float a = atan(o.z, o.x - 0.1), rib = abs(fract(a * 24.0 / 6.2832) - 0.5) * 2.0;
    float band = smoothstep(0.02, 0.0, abs(fract((o.y - 4.88) / 0.45) - 0.5) - 0.42);
    return mix(1.0 - rib * rib, 0.4, band);
  }
  float rosettes(vec2 p) { vec2 q = p / 0.16; vec2 f = fract(q) - 0.5; float r = length(f) * 2.0, a = atan(f.y, f.x);
    return (1.0 - smoothstep(0.75, 0.95, r)) * (0.6 + 0.4 * abs(cos(a * 6.0))) * (1.0 - 0.5 * smoothstep(0.2, 0.0, r)); }
  float pattern(float reg, vec2 p, vec3 o) {
    if (reg < 0.5) return 0.5;
    if (reg < 1.5) return curls(p, 0.115);
    if (reg < 2.5) return feathers(o.xy);
    if (reg < 3.5) return scales(p, 0.12);
    if (reg < 4.5) return beardLocks(p);
    if (reg < 5.5) return crown(p, o);
    if (reg < 6.5) return rosettes(p);
    return 0.5;
  }
`;

// opts: { mode, seed, courses: [heights] }
// the gate's daylight and floodlights on a thin skin of another make (its shader has vWp and vWn, world): the same terms as at the end of gateMaterial
export function gateLight(m, { fresh = false } = {}) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { prev?.(sh, r); Object.assign(sh.uniforms, lampU, gateLampU);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GATE_LAMP_GLSL).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 Nf = normalize((vec4(normal, 0.0) * viewMatrix).xyz); float df = 1.0 - clamp(lampK / 0.95, 0.0, 1.0), of = gRoofK > 0.5 ? roofOcc(vWp) : 1.0; reflectedLight.indirectDiffuse *= of; reflectedLight.indirectSpecular *= of;
        reflectedLight.indirectDiffuse += material.diffuseColor * mix(vec3(1.0, 0.9, 0.76), vec3(0.8, 0.88, 1.0), 0.5 + 0.5 * Nf.y) * (0.15 + 0.03 * abs(Nf.x)) * sunB * df * of${fresh ? ' + material.diffuseColor * vec3(0.56, 0.62, 0.8) * 0.17 * (1.0 - df) * of' : ''};
        if (lampK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * gateLampCol() * gateLamps(vWp, Nf) * lampK; }`); };
  m.customProgramCacheKey = () => (ck ? ck.call(m) : '') + '-gateL' + fresh; return m;
}
export function gateMaterial(mode, opts = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0, ...(opts.params || {}) });
  const u = { nTex: { value: noiseTex() }, gSeed: { value: opts.seed ?? 1 }, courseY: { value: (opts.courses || []).concat(Array(12).fill(-99)).slice(0, 12) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u, lampU, gateLampU, skinU());
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; varying vec3 vOp; varying vec3 vOn; varying vec3 vM0; varying vec3 vM1; varying vec3 vM2;
      #ifdef HAS_F
        attribute vec4 aF; attribute float aB; varying vec4 vF; varying float vB;
      #endif
      #ifdef HAS_K
        attribute float aK; varying float vK;
      #endif
      #ifdef HAS_REG
        attribute float aReg; varying float vReg;
        attribute vec4 aLat; varying vec4 vLat;
        attribute float aOcc; varying float vOcc;   // the colossi's occlusion (gate-sculpt.js); 0 where a mesh has none
      #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 w4 = vec4(transformed, 1.0); mat3 R = mat3(modelMatrix);
      #ifdef USE_INSTANCING
        w4 = instanceMatrix * w4; R = R * mat3(instanceMatrix);
      #endif
        vWp = (modelMatrix * w4).xyz; vM0 = normalize(R[0]); vM1 = normalize(R[1]); vM2 = normalize(R[2]); }
      vOp = transformed; vOn = objectNormal;
      #ifdef HAS_F
        vF = aF; vB = aB;
      #endif
      #ifdef HAS_K
        vK = aK;
      #endif
      #ifdef HAS_REG
        vReg = aReg; vOcc = aOcc; vLat = aLat;
      #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + GATE_LAMP_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float fw = max(length(fwidth(vWp)), 1e-4);           // metres per pixel
      float nearK = 1.0 - smoothstep(0.004, 0.03, fw);       // fine detail only close up
      vec3 On = normalize(vOn);
      // the stone's plane for its grain: by the face's main axis in the object's frame
      vec3 an = abs(On); vec2 gp = an.x > an.y && an.x > an.z ? vOp.zy : an.z > an.y ? vOp.xy : vOp.xz;
      #ifdef MODE_CARVE
        // the figures: the side's or the front's plane, whichever the hide faces, passing into each other along a ragged line (one slanting plane for both drew the grain out into long level smears where a flank turns)
        { float rg9 = NZ(vec2(vOp.x + vOp.z, vOp.y) * 1.3).r + NZ(vec2(vOp.x - vOp.z, vOp.y) * 4.1).g * 0.5 - 0.75; gp = an.y > 0.8 ? vOp.xz : an.x + rg9 * 0.5 > an.z ? vOp.zy + 3.1 : vOp.xy; }
      #endif
      gp += vec2(gSeed * 3.7, gSeed * 1.3);
      vec4 n1 = NZ(gp * 0.021), n2 = NZ(gp * 0.09 + 0.31), n3 = NZ(gp * 0.37 + 0.77), n4 = NZ(gp * vec2(0.11, 0.022) + 0.5), n5 = nearK > 0.0 ? NZ(gp * 1.7 + 0.13) : vec4(0.5);   // fine grain only close up
      float bid = 0.5, brk = 0.0;
      #ifdef HAS_F
        brk = step(vB, -0.5);                                  // a face opened by a break (gate-ruin.js)
        bid = h1((vB < -0.5 ? -vB - 1.0 : vB) * 1.37 + gSeed);
      #endif
      float wearK = 0.0;
      #ifdef HAS_K
        // how far the weather has eaten into the block here (gate-ruin.js): deep bites are fresh breaks
        wearK = smoothstep(0.03, 0.1, vK);
        brk = max(brk, smoothstep(0.08, 0.22, vK + (NZ(vWp.xy * 1.3 + vWp.zz * 0.7).r - 0.5) * 0.08));
      #endif
      // fix pass 1, from the photographs taken in plain sun (fk-06, fk-08, fk-14, cm-g02, cm-g05): a warm buff limestone
      // under a thin grey skin; the skin has flaked off in flat sheets with crisp, pale, chipped edges that run across
      // the faces like veins, mostly level; honey and rust stains in washes and runs below the beds; the lower parts greyer
      float bk = bid - 0.5, tone = 0.95 + 0.05 * bk + (n2.r - 0.5) * 0.14 + (n3.g - 0.5) * 0.1;
      vec3 c = vec3(0.585, 0.512, 0.415) * tone;
      float hi = smoothstep(2.0, 9.0, vWp.y), flake = 0.0, vein = 0.0; vec2 skB = vec2(0.0);
      #ifndef FRESH
      // (25 Dec 2026, beside cm-g02, cm-g03, cm-lamassus, fk-02, fl-sphinx1: what varies is crisp and small, stone-skin.js; the skin's edges are ragged and have no rim; before: outlined patches like camouflage, dots in a grid)
      { vec4 k0 = sk(0.0, gp + 0.37, 1.31, fw), k1 = sk(1.0, gp, 0.93, fw), p1 = sk(0.0, gp * vec2(0.8, 1.15) + 4.1, 4.7, fw), p2 = sk(0.0, gp * vec2(1.0, 0.8) + 7.7, 1.9, fw), p3 = sk(1.0, gp * vec2(1.5, 0.5) + 1.3, 4.3, fw); float jag = (n5.g - 0.5) * 0.05 * nearK + (n3.b - 0.5) * 0.1;
        // the grey skin, gone thin or off by steps
        float skin = smoothstep(0.42, 0.5, p1.a + jag + bk * 0.1 - 0.02 * hi), thin = smoothstep(0.42, 0.55, p2.a - jag * 0.7); flake = 1.0 - skin;
        c = vec3(0.565, 0.503, 0.412) * tone; vec3 gy = vec3(0.446, 0.449, 0.43) * (0.96 + 0.08 * n2.b) * tone; c = mix(c, gy, skin * (0.68 + 0.3 * thin)); c = mix(c, vec3(0.375, 0.365, 0.335), smoothstep(0.55, 0.66, p2.a * 0.5 + p1.a * 0.5 + jag) * skin * 0.4);
        c *= clamp(1.0 + mix(k1.b, k0.b, 0.35 + 0.65 * flake) * (0.65 + 0.45 * flake) + p1.b * 0.3 + p2.b * 0.25, 0.45, 1.4); skB = (k1.rg * 0.10 + k0.rg * (0.07 + 0.16 * flake) + p1.rg * 0.06) * (1.0 - smoothstep(0.006, 0.05, fw));
        // iron: upright runs of honey and rust from the beds down, stronger where the skin is off; whole blocks of the jambs' ends and outer faces gone orange (cm-allnations, fk-06, fk-12), the passages grey
        float rn = NZ(vec2(gp.x * 0.43, gp.y * 0.05) + 0.37).r * 0.5 + NZ(vec2(gp.x * 1.7, gp.y * 0.08) + 0.7).g * 0.3 + NZ(vec2(gp.x * 5.9, gp.y * 0.13) + 0.1).b * 0.2, field9 = smoothstep(0.5, 0.64, NZ(vec2(gp.x * 0.13, gp.y * 0.07) + 0.83).g * 0.7 + n2.g * 0.3 + jag * 0.5), wash = max(smoothstep(0.5, 0.62, rn + jag * 0.4) * (0.35 + 0.4 * flake), field9 * (0.55 + 0.4 * rn + 0.2 * flake));
        #ifdef MODE_BLOCK
          wash = max(wash, smoothstep(0.42, 0.62, bid * 0.6 + n1.g * 0.4) * (0.45 + 0.35 * flake + 0.2 * thin) * step(0.5, abs(On.x)));
        #endif
        c = mix(c, c * vec3(1.32, 0.985, 0.62), wash * 0.78);
        // thin dark water runs, single and in bunches; a whitish film in tatters
        { float w1 = NZ(vec2(gp.x * 2.3, gp.y * 0.045) + 0.55).b * 0.55 + NZ(vec2(gp.x * 7.1, gp.y * 0.07) + 0.21).r * 0.45; c *= 1.0 - 0.42 * smoothstep(0.54, 0.68, w1) * smoothstep(0.45, 0.6, n1.a * 0.6 + p3.a * 0.4) * (1.0 - abs(On.y)); }
        c = mix(c, vec3(0.68, 0.65, 0.585), 0.3 * smoothstep(0.55, 0.61, p3.a + jag * 1.2) * smoothstep(-0.1, 0.1, k1.b + k0.b));
        // cracks healed pale, the mark of this gate (cm-g02, cm-lamassus, fl-sphinx1): one connected net of long level cells, its lines wandering, thick and crumbly here, a hair or gone there; a dark hair in the middle of some
        { vec2 q9 = vec2(gp.x * 1.25, gp.y * 2.4) + gSeed * 3.1; q9 += (vec2(NZ(gp * 0.047 + 0.2).r, NZ(gp * 0.047 + 0.6).g) - 0.5) * 1.5 + (vec2(NZ(gp * 0.21).b, NZ(gp * 0.21 + 0.4).r) - 0.5) * 0.36 + (vec2(NZ(gp * 1.1).r, NZ(gp * 1.1 + 0.3).b) - 0.5) * 0.07;
          vec2 b9 = floor(q9), m1 = vec2(0.0), m2 = vec2(0.0); float d1 = 9.0, d2 = 9.0;
          for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i % 3) - 1.0, float(i / 3) - 1.0), u = b9 + o; vec2 r = u + 0.12 + 0.76 * vec2(h1(dot(u, vec2(1.0, 57.3))), h1(dot(u, vec2(41.7, 1.0)) + 9.0)) - q9; float d = dot(r, r);
            if (d < d1) { d2 = d1; m2 = m1; d1 = d; m1 = r; } else if (d < d2) { d2 = d; m2 = r; } }
          float e9 = dot(0.5 * (m1 + m2), normalize(m2 - m1 + 1e-5)) * 0.52;   // metres to the line between two cells, about
          float on = smoothstep(0.38, 0.52, NZ(gp * 0.05 + 0.13).b * 0.7 + n3.g * 0.3), wd = (0.0015 + 0.02 * n3.a * n3.a * (0.5 + n5.g)) * on;
          vein = (1.0 - smoothstep(wd * 0.35, wd + 0.003 + fw * 0.8, e9)) * min(1.0, wd / (fw * 0.6 + 1e-4)) * (0.65 + 0.7 * (p3.a - 0.2));
          c *= 1.0 - 0.4 * smoothstep(0.5, 0.6, n2.a) * (1.0 - smoothstep(0.0008, 0.002 + fw * 0.7, e9)) * min(1.0, 0.002 / (fw + 1e-4)); }
        c = mix(c, vec3(0.74, 0.71, 0.64), vein * 0.75);
      }
      #if defined(MODE_BLOCK) || defined(MODE_CARVE)
        // the jambs' broken outer parts honey-orange all over (fk-06, cm-g04); the breaks fresh and rough
        c = mix(c, vec3(0.63, 0.455, 0.275) * (0.9 + 0.2 * n3.b), wearK * 0.45);
        c = mix(c, vec3(0.62, 0.45, 0.28) * (0.8 + 0.34 * n3.r) * (0.9 + 0.15 * n2.b), brk * 0.7);
        // dark streaks of run-off from the broken tops, long and narrow, fading downward
        { float sx = NZ(vec2(gp.x * 0.9, 0.37)).r, sl = NZ(vec2(gp.x * 0.23 + 0.5, 0.71)).g;
          float run = smoothstep(0.62, 0.8, sx) * smoothstep(9.5 - sl * 7.0, 11.0, vWp.y + n2.r * 1.5);
          c *= 1.0 - 0.2 * run * (1.0 - abs(On.y)) * (1.0 - brk * 0.5); }
      #endif
      #else
        // as built (the complete state): the same limestone fresh and polished: a warm grey, with the stone's own faint
        // clouds, darker shell bands along the bed and a few hair veins; no crust, stains or runs
        c = vec3(0.475, 0.438, 0.385) * (0.96 + 0.08 * bid) * (0.95 + 0.1 * n2.r);
        c = mix(c, vec3(0.39, 0.372, 0.345), smoothstep(0.5, 0.75, NZ(gp * vec2(0.05, 0.33) + 0.4).g) * 0.35);
        c = mix(c, vec3(0.6, 0.56, 0.5), (1.0 - smoothstep(0.002, 0.008 + 0.3 * fw, abs(n1.b * 0.6 + n3.g * 0.4 - 0.5))) * 0.22);
        { float coatK = 0.0; ${COAT_GLSL((q) => `NZ(${q})`, 'gp', 'diffuse', 0.66, 'sk(1.0, gp, 0.93, fw).b * 0.4 + sk(1.0, gp * vec2(2.6, 0.34) + 0.4, 1.9, fw).b * 0.7 + sk(1.0, gp * vec2(1.7, 0.21) + 0.9, 3.7, fw).b * 0.5 - 0.14 * smoothstep(0.55, 0.7, sk(0.0, gp + 0.7, 2.3, fw).a)')} }
      #endif
      // streaks: run-off down the faces
      float streak = smoothstep(0.62, 0.9, NZ(vec2(gp.x * 0.35, vWp.y * 0.018) + 0.2).b);
      #ifndef FRESH
      c *= 1.0 - 0.14 * streak * (1.0 - abs(On.y));
      #endif
      float rough = 0.88;
      vec3 bumpN = vec3(0.0);   // perturbation of the normal in the object frame
      #ifndef FRESH
        #ifdef HAS_F
        bumpN.xy = skB * 1.6;   // (the face's own frame)
        #else
        bumpN = an.x > an.y && an.x > an.z ? vec3(0.0, skB.y, skB.x) : an.z > an.y ? vec3(skB.x, skB.y, 0.0) : vec3(skB.x, 0.0, skB.y);
        #endif
      #endif
      // pits and fine grain close up
      vec2 pc = floor(gp * 11.0); float pd = length(fract(gp * 11.0) - 0.5 - (vec2(h2(pc + 1.3), h2(pc + 2.7)) - 0.5) * 0.5);
      float pr = 0.03 + 0.11 * fract(h2(pc + gSeed) * 17.0), pit = step(0.88, h2(pc + gSeed)) * (1.0 - smoothstep(pr * 0.5, pr, pd)) * nearK * nearK;
      #ifdef FRESH
      pit = 0.0;
      #endif
      c *= 1.0 - 0.35 * pit;
      c *= 0.95 + 0.1 * n5.r * nearK;
      float jd = 9.0;   // distance to the nearest joint (m)
      #ifdef HAS_F
        // an ashlar block's face: its edges chipped back unevenly, a hairline joint
        { float eu = min(vF.x, vF.z - vF.x), ev = min(vF.y, vF.w - vF.y); jd = min(eu, ev);
          float chip = 0.02 + 0.07 * smoothstep(0.4, 0.9, n3.b * 0.6 + n5.g * 0.4);
          float e = 1.0 - smoothstep(0.0, chip + fw, jd);
          c = mix(c, c * vec3(1.06, 1.02, 0.96), e * 0.35);
          float lineK = (1.0 - smoothstep(0.004, 0.004 + fw * 1.2, jd));
          // the beds (horizontal joints) read; the upright joints are tight and faint (photos from the NW and SW)
          float flat9 = step(0.8, abs(On.y)), jw = mix(0.12 + 0.88 * step(ev, eu), 0.9, flat9); lineK *= mix(1.0, min(1.0, 0.009 / (fw * 1.2 + 0.001)), flat9);   // a floor's joints are alike both ways, and thin out with distance (they stood as broken dashes)
          c *= 1.0 - (0.42 * lineK + 0.05 * (1.0 - smoothstep(0.0, 0.03 + fw, jd))) * jw;
          // the arris rounded: tilt the normal toward the nearer edge
          vec2 dir = eu < ev ? vec2(vF.x < vF.z - vF.x ? -1.0 : 1.0, 0.0) : vec2(0.0, vF.y < vF.w - vF.y ? -1.0 : 1.0);
          float s = (1.0 - smoothstep(0.0, chip * 1.8 + 0.01, jd)); bumpN.xy += dir * s * 0.6 * (1.0 - 0.7 * wearK) * (0.15 + 0.85 * jw) * smoothstep(0.35, 0.75, n2.g * 0.5 + n3.r * 0.5);
          // the joints eroded: a wider dark band along the block's edges, wider up high where the weather is worse
          float er = 0.025 + 0.06 * smoothstep(0.45, 0.8, n2.b * 0.6 + n5.a * 0.4) * (0.5 + hi);
          c = mix(c, vec3(0.66, 0.59, 0.49), 0.3 * (1.0 - smoothstep(0.004, er + fw, jd)) * jw * smoothstep(0.45, 0.65, n3.a * 0.5 + n2.a * 0.5) * (1.0 - brk));   // the bed's edges chipped pale in places
          // a break's surface: conchoidal, rough
          if (brk > 0.5) { vec4 b1 = NZ(gp * 1.9 + 0.43), b2 = NZ(gp * 6.3 + 0.19);
            bumpN.xy += (b1.rg - 0.5) * 1.6 + (b2.ba - 0.5) * 0.9 * nearK;
            c *= 1.0 - 0.18 * smoothstep(0.55, 0.8, b1.b); } }
      #endif
      #if defined(MODE_CARVE) || defined(MODE_COLUMN)
        // the courses' joints run through the figures and the drums
        { float dy = 9.0;
        #ifdef MODE_COLUMN
          float hy = vF.x; float drum = floor(hy / 1.7); dy = min(abs(hy - drum * 1.7), abs(hy - drum * 1.7 - 1.7));
          for (int i = 0; i < 12; i++) dy = min(dy, abs(hy - courseY[i]));
        #else
          for (int i = 0; i < 12; i++) dy = min(dy, abs(vWp.y - courseY[i]));
        #endif
          jd = dy; float chip = 0.015 + 0.04 * smoothstep(0.4, 0.9, n3.b);
          #ifdef FRESH
          c *= 1.0 - 0.3 * (1.0 - smoothstep(0.0015, 0.0015 + fw * 1.2, dy)); }   // as built: a tight hairline joint
          #else
          c = mix(c, vec3(0.66, 0.595, 0.5), 0.35 * (1.0 - smoothstep(0.002, chip * 1.6 + fw, dy)) * smoothstep(0.45, 0.6, n2.a * 0.5 + n3.a * 0.5)); c *= 1.0 - 0.42 * (1.0 - smoothstep(0.002, 0.002 + fw * 1.1, dy)); }   // the bed's edges chipped pale
          #endif
      #endif
      #ifdef HAS_REG
        // the carving: the pattern of the region, blended over the three planes of the figure's frame
        { float reg = floor(vReg + 0.5);
          // the relief fades out with distance (the shading stays); beyond ~3.5 cm a pixel it is not drawn at all
          float vis = 1.0 - smoothstep(0.01, 0.035, fw);
          if (reg > 0.5 && reg < 7.5 && vis < 0.001) { c *= 0.92; rough = 0.9; }
          else if (reg > 0.5 && reg < 7.5) {
            vec3 w = pow(an, vec3(4.0)); w /= (w.x + w.y + w.z);
            float e = 0.008, hC = 0.0; vec3 g = vec3(0.0);
            // the x-plane (zy), the z-plane (xy), the y-plane (xz)
            if (w.x > 0.02) { vec2 p = vOp.zy; float h0 = pattern(reg, p, vOp), hu = pattern(reg, p + vec2(e, 0.0), vOp + vec3(0.0, 0.0, e)), hv = pattern(reg, p + vec2(0.0, e), vOp + vec3(0.0, e, 0.0));
              hC += h0 * w.x; g += vec3(0.0, hv - h0, hu - h0) / e * w.x; }
            if (w.z > 0.02) { vec2 p = vOp.xy; float h0 = pattern(reg, p, vOp), hu = pattern(reg, p + vec2(e, 0.0), vOp + vec3(e, 0.0, 0.0)), hv = pattern(reg, p + vec2(0.0, e), vOp + vec3(0.0, e, 0.0));
              hC += h0 * w.z; g += vec3(hu - h0, hv - h0, 0.0) / e * w.z; }
            if (w.y > 0.02) { vec2 p = vOp.xz; float h0 = pattern(reg, p, vOp), hu = pattern(reg, p + vec2(e, 0.0), vOp + vec3(e, 0.0, 0.0)), hv = pattern(reg, p + vec2(0.0, e), vOp + vec3(0.0, 0.0, e));
              hC += h0 * w.y; g += vec3(hu - h0, 0.0, hv - h0) / e * w.y; }
            float depth = reg < 2.5 && reg > 1.5 ? 0.012 : 0.018;       // relief depth (m)
            bumpN -= g * depth * vis * 1.0;
            c *= mix(0.62, 1.04, hC) * vis + (1.0 - vis) * 0.92;      // deep between the curls, light on their tops
            rough = 0.9;
          }
          if (reg > 6.5 && reg < 8.5) { c *= 0.9; rough = 0.7; }     // eyes and hooves: smoothed, darker
          if (reg > 8.5) { c = mix(c, vec3(0.6, 0.5, 0.375) * (0.8 + 0.36 * n3.r), 0.6); rough = 0.95; }   // an old break, weathered warm
        }
        // the locks and feathers on the lattice: the height from the pixel's own place, its slope by the pixel's own
        // derivatives (Mikkelsen's bump), its hollows darker; fading to their average tone where a lock is under 2-3 pixels
        if (vLat.z > 0.0 && vLat.w > 0.5) {
          float kind = floor(vLat.w + 0.5), cell = kind < 1.5 ? 0.07 : 0.11, dep = kind < 1.5 ? 0.024 : 0.013, d0, d1;
          float vis = 1.0 - smoothstep(cell * 0.22, cell * 0.6, fw), edge = smoothstep(0.0, 0.08, vLat.z);
          vec2 q = vLat.xy, qx = dFdx(q), qy = dFdy(q);
          float H = latH(q, kind, d0);
          #ifndef FRESH
            float wr = smoothstep(0.52, 0.7, n2.g * 0.5 + n3.b * 0.5) * 0.7; H = mix(H, 0.45, wr); d0 *= 1.0 - wr;   // worn off in patches
          #endif
          if (vis > 0.01) {
            float Hx = latH(q + qx, kind, d1), Hy = latH(q + qy, kind, d1);
            #ifndef FRESH
              Hx = mix(Hx, 0.45, wr); Hy = mix(Hy, 0.45, wr);
            #endif
            vec3 sx = dFdx(vOp), sy = dFdy(vOp), r1 = cross(sy, On), r2 = cross(On, sx); float det = dot(sx, r1);
            vec3 gr = sign(det) * ((Hx - H) * r1 + (Hy - H) * r2) * dep / max(abs(det), 1e-9);
            bumpN -= gr * min(1.0, 2.2 / max(length(gr), 1e-4)) * vis * edge;
          }
          float sh = kind < 1.5 ? mix(0.42, 1.08, smoothstep(0.0, 0.75, H)) : (0.62 + 0.46 * smoothstep(0.05, 0.7, H)) * (1.0 - 0.42 * d0);
          c *= mix(1.0, mix(kind < 1.5 ? 0.82 : 0.92, sh, vis), edge); rough = max(rough, 0.8);
        }
        // the figures' lower parts: soil-splash and grime; the legs and the shade under the belly grey, the upper
        // parts honey where the crust has gone (the photos: grey-blue legs, honey chest and back)
        #ifndef FRESH
        c *= mix(0.86, 1.0, smoothstep(0.2, 1.6, vOp.y + 1.4));
        #endif
        { float lowG = 1.0 - smoothstep(1.2, 2.6, vOp.y);
          #ifndef FRESH
          c = mix(c, vec3(0.42, 0.395, 0.36) * (0.92 + 0.16 * n2.r), lowG * 0.4 * (1.0 - flake * 0.4));
          #endif
          // the rough, pitted skin: big mottling and a pocked normal close up
          float mott = smoothstep(0.35, 0.75, n2.a * 0.6 + n3.r * 0.4);
          #ifdef FRESH
          // as built: the figures dressed smooth and polished (the surviving faces in shelter still show the sheen),
          // an even grey with only a faint cloud in the stone, no pocks
          c *= 0.97 + 0.06 * mott; rough = 0.5;
          #else
          c *= 0.95 + 0.09 * mott;
          #endif
          float nk = 1.0 - smoothstep(0.006, 0.04, fw);
          #ifdef FRESH
          if (false) {
          #else
          if (fw < 0.03) {
          #endif
            vec4 q1 = NZ(gp * 2.3 + vOp.zz * 0.7 + 0.21), q2 = NZ(gp * 7.1 + 0.47);   // a pocked skin: not from afar
            float fk = 1.0 - smoothstep(0.02, 0.03, fw);
            bumpN += ((q1.rgb - 0.5) * 0.55 + (q2.gba - 0.5) * 0.35 * nk) * (0.4 + 0.6 * nk) * fk * (vReg > 8.5 ? 1.7 : 0.38);   // the hide smooth, the breaks rough
            c *= 1.0 - 0.07 * smoothstep(0.62, 0.8, q2.r) * nk; } }
      #endif
      #ifdef MODE_INSCR
        // rows of signs: three panels side by side (u in metres along, v down from the top), ruled lines between
        { vec2 q = vF.xy; float row = floor(q.y / 0.105), fy = fract(q.y / 0.105);
          float ruled = 1.0 - smoothstep(0.0, 0.05, abs(fy - 0.02));
          // signs along the row at their own widths
          float sx = q.x / 0.075 + h1(row * 3.1) * 7.0, si = floor(sx), fx = fract(sx);
          float sr = h2(vec2(si, row) + 11.0), wedge = 0.0;
          for (int k = 0; k < 3; k++) {
            float kr = h2(vec2(si * 1.7 + float(k), row * 2.3 + float(k) * 3.1));
            if (float(k) > sr * 3.0) break;
            vec2 o = vec2(0.2 + 0.6 * h2(vec2(si, row + float(k) * 7.0)), 0.25 + 0.5 * kr);
            vec2 d = vec2(fx, fy) - o; float ang = floor(kr * 4.0) * 1.5708 * (kr > 0.8 ? 0.5 : 1.0);
            vec2 r = vec2(cos(ang) * d.x - sin(ang) * d.y, sin(ang) * d.x + cos(ang) * d.y);
            float head = max(abs(r.y) * 1.3 + r.x * 0.9 - 0.11, -r.x - 0.12);   // the triangular head
            float tail = max(abs(r.y) - 0.025, max(r.x - 0.32, -r.x));          // the stroke
            wedge = max(wedge, 1.0 - smoothstep(0.0, 0.04, min(head, tail)));
          }
          float worn = smoothstep(0.35, 0.6, n2.r * 0.7 + n1.g * 0.3);              // flaked areas have lost their signs
          #ifdef FRESH
          worn = 0.0;
          #endif
          float cut = max(wedge, ruled * 0.4) * (1.0 - worn) * step(0.0, q.y) * step(q.y, vF.w);
          c *= 1.0 - 0.45 * cut * (1.0 - smoothstep(0.003, 0.012, fw));
        }
      #endif
      diffuseColor.rgb *= c;
      vec3 gBump = bumpN;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { // the carving and the rounded arrises, as a tilt of the normal in the object frame
        #ifdef HAS_F
          // face frame: the box faces carry their own (u, v); turn the 2D tilt onto the face by the object normal
          vec3 Tn = abs(On.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), On));
          vec3 Bn = cross(On, Tn);
          vec3 No = normalize(On + (Tn * gBump.x + Bn * gBump.y) * 0.5);
        #else
          vec3 No = normalize(On + gBump);
        #endif
        vec3 Nw = normalize(vM0 * No.x + vM1 * No.y + vM2 * No.z);
        normal = normalize((viewMatrix * vec4(Nw, 0.0)).xyz);
      }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (gRoofK > 0.5) { float ro = roofOcc(vWp); reflectedLight.indirectDiffuse *= ro; reflectedLight.indirectSpecular *= ro; }
        #ifdef HAS_REG
        // the colossi: the stone between the legs, under the belly and where the body meets the jamb gets less of the
        // sky and of the sun's bounce (the occlusion baked per vertex in the sculpting worker)
        { float ko = 1.0 - clamp(vOcc, 0.0, 1.0); reflectedLight.indirectDiffuse *= ko; reflectedLight.indirectSpecular *= ko; reflectedLight.directDiffuse *= mix(0.6, 1.0, ko); }
        #endif
        // by day the pale ground, the facing walls and the whole sky light the faces turned from the sun (the photographs'
        // shaded sides read about 40% as bright as the lit ones, warm below and cool above); the hemisphere light alone
        // left them near black
        { vec3 Nf = normalize((vec4(normal, 0.0) * viewMatrix).xyz); float df = 1.0 - clamp(lampK / 0.95, 0.0, 1.0);
          float of = 1.0;
          #ifdef HAS_REG
            of = 1.0 - 0.85 * clamp(vOcc, 0.0, 1.0);
          #endif
          if (gRoofK > 0.5) of *= roofOcc(vWp);
          reflectedLight.indirectDiffuse += material.diffuseColor * mix(vec3(1.0, 0.9, 0.76), vec3(0.8, 0.88, 1.0), 0.5 + 0.5 * Nf.y) * (0.15 + 0.03 * abs(Nf.x)) * sunB * df * of;
          #ifdef FRESH
            // by night the moonlit sky and the pale plaster beside it, as the walls take it (complete-light.js)
            reflectedLight.indirectDiffuse += material.diffuseColor * vec3(0.56, 0.62, 0.8) * 0.17 * (1.0 - df) * of;
          #endif
        }
        if (lampK > 0.001) { vec3 Nw = normalize((vec4(normal, 0.0) * viewMatrix).xyz); reflectedLight.directDiffuse += material.diffuseColor * gateLampCol() * gateLamps(vWp, Nw) * lampK; }`);
  };
  m.defines = { ['MODE_' + mode.toUpperCase()]: 1 };
  if (mode === 'block' || mode === 'column' || mode === 'inscr') m.defines.HAS_F = 1;
  if (mode === 'block') m.defines.HAS_K = 1;
  if (mode === 'carve') m.defines.HAS_REG = 1;
  if (opts.fresh) m.defines.FRESH = 1;
  m.customProgramCacheKey = () => 'gate-' + mode + (opts.fresh ? '-fresh' : '');
  m.userData.u = u;
  return m;
}
