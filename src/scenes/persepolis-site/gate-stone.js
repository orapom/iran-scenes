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
import { MeshStandardMaterial, Color, Vector4, Matrix4 } from 'three';
import { noiseTex, lampU } from './stone.js';

export const GLAMPS = 16;
export const gateLampU = { gLampP: { value: Array.from({ length: GLAMPS }, () => new Vector4(0, -999, 0, 0)) }, gLampD: { value: Array.from({ length: GLAMPS }, () => new Vector4(0, 1, 0, 0.5)) },
  // the complete state's roofed hall: the sky's light inside falls off away from the three doorways (0: no roof)
  gRoofK: { value: 0 }, gToT: { value: new Matrix4() } };

export const GATE_LAMP_GLSL = `
  uniform vec4 gLampP[${GLAMPS}]; uniform vec4 gLampD[${GLAMPS}]; uniform float lampK; uniform vec3 lampCol;
  uniform float gRoofK; uniform mat4 gToT;
  // under the roof (terrace frame, the hall 24.75 m square, ceiling at 16.9 m): the sky reaches in through the
  // doorways only; the passages under the lintels half shaded
  float roofOcc(vec3 P) {
    vec3 t = (gToT * vec4(P, 1.0)).xyz;
    float hall = smoothstep(26.2, 26.8, t.x) * (1.0 - smoothstep(50.95, 51.55, t.x)) * (1.0 - smoothstep(12.1, 12.6, abs(t.z))) * (1.0 - smoothstep(17.6, 17.9, t.y));
    float pass = (1.0 - smoothstep(2.1, 2.4, abs(t.z))) * (1.0 - smoothstep(11.6, 11.9, t.y)) * (smoothstep(21.4, 21.9, t.x) * (1.0 - smoothstep(26.2, 26.8, t.x)) + smoothstep(51.0, 51.5, t.x) * (1.0 - smoothstep(56.0, 56.4, t.x)));
    float dW = length(vec2(t.x - 26.5, t.z) * vec2(1.0, 1.6)), dE = length(vec2(t.x - 51.25, t.z) * vec2(1.0, 1.6)), dS = length(vec2((t.x - 38.875) * 1.6, t.z - 12.375));
    float near = max(max(exp(-dW / 5.5), exp(-dE / 5.5)), exp(-dS / 4.5)) * (1.0 - 0.5 * smoothstep(6.0, 14.0, t.y));
    return mix(1.0, mix(0.6, 1.0, 1.0 - abs(t.z) / 2.4), pass) * mix(1.0, 0.42 + 0.58 * near, hall);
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

const COMMON = `
  uniform sampler2D nTex; uniform float gSeed; uniform float courseY[12];
  varying vec3 vWp; varying vec3 vOp; varying vec3 vOn; varying vec3 vM0; varying vec3 vM1; varying vec3 vM2;
  #ifdef HAS_F
    varying vec4 vF; varying float vB;
  #endif
  #ifdef HAS_K
    varying float vK;
  #endif
  #ifdef HAS_REG
    varying float vReg; varying float vOcc;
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
export function gateMaterial(mode, opts = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0, ...(opts.params || {}) });
  const u = { nTex: { value: noiseTex() }, gSeed: { value: opts.seed ?? 1 }, courseY: { value: (opts.courses || []).concat(Array(12).fill(-99)).slice(0, 12) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u, lampU, gateLampU);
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
        vReg = aReg; vOcc = aOcc;
      #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + GATE_LAMP_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float fw = max(length(fwidth(vWp)), 1e-4);           // metres per pixel
      float nearK = 1.0 - smoothstep(0.004, 0.03, fw);       // fine detail only close up
      vec3 On = normalize(vOn);
      // the stone's plane for its grain: by the face's main axis in the object's frame
      vec3 an = abs(On); vec2 gp = an.x > an.y && an.x > an.z ? vOp.zy : an.z > an.y ? vOp.xy : vOp.xz;
      #ifdef MODE_CARVE
        gp = vec2(vWp.x * 0.7 + vWp.z * 0.7, vWp.y);   // the figures: the jamb's own grain, continuous over the curves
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
      // grey limestone, honey where the crust has flaked off in sheets, a rust-orange stain in broad washes and
      // streaks down the faces, dark grey crust where the rain does not wash it
      float tone = 0.92 + 0.12 * (bid - 0.5) + (n2.r - 0.5) * 0.18 + (n3.g - 0.5) * 0.1;
      vec3 c = vec3(0.60, 0.585, 0.56) * tone;
      float flake = smoothstep(0.42, 0.58, n1.r * 0.6 + n2.g * 0.4 + (bid - 0.5) * 0.15);
      c = mix(c, vec3(0.78, 0.6, 0.42) * (0.92 + 0.16 * n3.b), flake * 0.6);
      float rust = smoothstep(0.5, 0.8, n4.r * 0.6 + n1.b * 0.5) * (0.6 + 0.4 * n2.a);
      c = mix(c, vec3(0.78, 0.5, 0.27), rust * 0.55);
      float crust = smoothstep(0.55, 0.85, n1.a * 0.6 + n3.r * 0.4) * (1.0 - flake * 0.6);
      c = mix(c, vec3(0.36, 0.35, 0.34), crust * 0.5);
      float hi = smoothstep(2.0, 9.0, vWp.y);
      #ifdef FRESH
        // as built (the complete state): the grey limestone fresh from the chisel, no crust, flaking, stains or runs
        c = vec3(0.56, 0.55, 0.53) * tone;
      #endif
      #if (defined(MODE_BLOCK) || defined(MODE_CARVE)) && !defined(FRESH)
        // whole sheets of the grey skin gone from some blocks, honey-orange beneath (the photos: the upper jambs
        // and their arrises mostly honey, the lower faces and the sheltered parts grey)
        float sheet = smoothstep(0.5, 0.62, bid * 0.55 + n2.g * 0.45 + hi * 0.12) * (0.55 + 0.45 * n1.g);
        c = mix(c, vec3(0.76, 0.6, 0.43) * (0.92 + 0.16 * n3.b), sheet * 0.45);
        // the breaks: fresh-looking honey and orange, rougher, a little darker in their hollows
        c = mix(c, vec3(0.76, 0.6, 0.43) * (0.9 + 0.16 * n3.b), wearK * 0.45);   // worn arrises: the skin gone
        c = mix(c, vec3(0.80, 0.56, 0.33) * (0.82 + 0.3 * n3.r) * (0.9 + 0.15 * n2.b), brk * 0.85);
        // dark streaks of run-off from the broken tops down the faces, long and narrow, fading downward
        { float sx = NZ(vec2(gp.x * 0.9, 0.37)).r, sl = NZ(vec2(gp.x * 0.23 + 0.5, 0.71)).g;
          float run = smoothstep(0.58, 0.8, sx) * smoothstep(9.5 - sl * 7.0, 11.0, vWp.y + n2.r * 1.5);
          c *= 1.0 - 0.32 * run * (1.0 - abs(On.y)) * (1.0 - brk * 0.5); }
      #endif
      // streaks: run-off down the faces
      float streak = smoothstep(0.62, 0.9, NZ(vec2(gp.x * 0.35, vWp.y * 0.018) + 0.2).b);
      #ifndef FRESH
      c *= 1.0 - 0.18 * streak * (1.0 - abs(On.y));
      #endif
      float rough = 0.88;
      vec3 bumpN = vec3(0.0);   // perturbation of the normal in the object frame
      // pits and fine grain close up
      vec2 pc = floor(gp * 11.0); float pd = length(fract(gp * 11.0) - 0.5 - (vec2(h2(pc + 1.3), h2(pc + 2.7)) - 0.5) * 0.5);
      float pit = step(0.86, h2(pc + gSeed)) * smoothstep(0.16, 0.03, pd) * nearK;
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
          float jw = 0.5 + 0.5 * step(ev, eu);
          c *= 1.0 - (0.4 * lineK + 0.09 * (1.0 - smoothstep(0.0, 0.03 + fw, jd))) * jw;
          // the arris rounded: tilt the normal toward the nearer edge
          vec2 dir = eu < ev ? vec2(vF.x < vF.z - vF.x ? -1.0 : 1.0, 0.0) : vec2(0.0, vF.y < vF.w - vF.y ? -1.0 : 1.0);
          float s = (1.0 - smoothstep(0.0, chip * 1.8 + 0.01, jd)); bumpN.xy += dir * s * 0.6 * (1.0 - 0.7 * wearK);
          // the joints eroded: a wider dark band along the block's edges, wider up high where the weather is worse
          float er = 0.025 + 0.06 * smoothstep(0.45, 0.8, n2.b * 0.6 + n5.a * 0.4) * (0.5 + hi);
          c *= 1.0 - 0.25 * (1.0 - smoothstep(0.0, er + fw, jd)) * (1.0 - brk);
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
          c *= 1.0 - 0.5 * (1.0 - smoothstep(0.003, 0.003 + fw * 1.2, dy)) - 0.1 * (1.0 - smoothstep(0.0, chip + fw, dy)); }
          #endif
      #endif
      // cracks: thin dark lines where two noise fields meet, mostly upright
      #ifndef FRESH
      if (fw < 0.06) { float cr = abs(NZ(vec2(gp.x * 0.5, gp.y * 0.12) + 0.61).g - 0.5); float crk = (1.0 - smoothstep(0.0, 0.006 + fw * 0.6, cr)) * smoothstep(0.55, 0.7, n2.b);
        c *= 1.0 - 0.45 * crk * (1.0 - smoothstep(0.01, 0.06, fw)); }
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
          if (reg > 6.5 && reg < 8.5) { c *= 0.86; rough = 0.7; }     // eyes and hooves: smoothed, darker
          if (reg > 8.5) { c = mix(c, vec3(0.66, 0.58, 0.48) * (0.85 + 0.25 * n3.r), 0.35); }   // an old break, weathered warm
        }
        // the figures' lower parts: soil-splash and grime; the legs and the shade under the belly grey, the upper
        // parts honey where the crust has gone (the photos: grey-blue legs, honey chest and back)
        #ifndef FRESH
        c *= mix(0.86, 1.0, smoothstep(0.2, 1.6, vOp.y + 1.4));
        #endif
        { float lowG = 1.0 - smoothstep(1.2, 2.6, vOp.y);
          #ifndef FRESH
          c = mix(c, vec3(0.56, 0.55, 0.53) * (0.92 + 0.16 * n2.r), lowG * 0.35 * (1.0 - flake * 0.5));
          #endif
          // the rough, pitted skin: big mottling and a pocked normal close up
          float mott = smoothstep(0.35, 0.75, n2.a * 0.6 + n3.r * 0.4);
          #ifdef FRESH
          // as built: the figures dressed smooth and polished (the surviving faces in shelter still show the sheen),
          // an even grey with only a faint cloud in the stone, no pocks
          c *= 0.97 + 0.06 * mott; rough = 0.55;
          #else
          c *= 0.9 + 0.18 * mott;
          #endif
          float nk = 1.0 - smoothstep(0.006, 0.04, fw);
          #ifdef FRESH
          if (false) {
          #else
          if (fw < 0.03) {
          #endif
            vec4 q1 = NZ(gp * 2.3 + vOp.zz * 0.7 + 0.21), q2 = NZ(gp * 7.1 + 0.47);   // a pocked skin: not from afar
            float fk = 1.0 - smoothstep(0.02, 0.03, fw);
            bumpN += ((q1.rgb - 0.5) * 0.55 + (q2.gba - 0.5) * 0.35 * nk) * (0.4 + 0.6 * nk) * fk;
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
