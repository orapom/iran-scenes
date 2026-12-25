// The looks of the mountain's rock at the tombs, today (part 9): what tomb-stone.js lays over the shared stone. Colours sampled from eight photographs in sun, shade and under cloud (records-tombs.md, "Colours"):
//   front   the dressed front, warm tan to orange, a pale blue-grey band at its foot on the northern tomb, where the earth once lay
//   relief  the carved panel: pale pinkish tan under a crust of grey, lime and orange drawn out downward, near-black where water runs longest; it goes on, thinner, over the beam below
//   cut     the walls of the cut and the two masses over the front: weathered hollows of all sizes, the pick's slanting flakes left only in patches; a grey-brown to near-black skin, rain's runs from the
//           top edge down, uneven in width and length, tan and rust between them, orange where the rock has broken; a few joints with rounded lips, fewer thin veins, some of them rusty
//   quarry  level beds and broken faces, short strokes of the tool in patches
//   crypt   the chambers: pale, smoothly dressed, black with soot in the vaults
// Nothing repeats: each reading of the shared noise picture slides to another place of it from patch to patch (TN below), so its tile is never seen side by side with itself.
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('tomb-rock: the shared stone has changed its shape: ' + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, z, b) => { const i = s.indexOf(a), j = s.indexOf(z, i); if (i < 0 || j < 0) throw new Error('tomb-rock: the shared stone has changed its shape: ' + a.slice(0, 50)); return s.slice(0, i) + b + s.slice(j + z.length); };

// the noise without its tile: two readings at places chosen by a slow number (gK), crossed over between them. x: for patterns of a metre and more, y: for finer ones
const FREE = /* glsl */`
      vec2 gK = vec2(0.0);
      vec2 kOff(float i) { return fract(vec2(i * 0.7548777, i * 0.5698403) + 0.31 * fract(i * 0.3819)); }
      vec4 TN(vec2 p, float s) { float L = log2(max(gF * s * 256.0, 1e-3)), k = s < 0.25 ? gK.x : gK.y, i = floor(k), f = smoothstep(0.3, 0.7, k - i); return mix(textureLod(nTex, p + kOff(i), L), textureLod(nTex, p + kOff(i + 1.0), L), f); }
      float hh(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`;
// the heights of the hewn faces, 0..1
const HEWN = /* glsl */`
      // the same without its finest grain: slopes made from it stay hollows and edges, not a maze of hairs
      vec4 TS(vec2 p, float s, float lo) { float L = max(log2(max(gF * s * 256.0, 1e-3)), lo), k = s < 0.25 ? gK.x : gK.y, i = floor(k), f = smoothstep(0.3, 0.7, k - i); return mix(textureLod(nTex, p + kOff(i), L), textureLod(nTex, p + kOff(i + 1.0), L), f); }
      // weathered, not combed: hollows of a hand to an arm, and only here and there a patch where the pick's slanting flakes still show, each patch with its own lie
      float hewn(vec2 q) { float n = 1.0 - smoothstep(0.02, 0.07, gF); vec4 m = TS(q * vec2(0.13, 0.11) + 0.7, 0.13, 3.5), a = TS(q * vec2(0.55, 0.5), 0.55, 1.0); vec2 e = m.r > 0.5 ? vec2(q.x + 0.5 * q.y, q.y - 0.5 * q.x) : vec2(q.x - 0.3 * q.y, q.y + 0.3 * q.x);
        vec4 b = TS(e * vec2(0.8, 1.5) + 0.37, 1.6, 2.0), b2 = TS(q * 1.3 + 0.07, 1.3, 1.6), p = TS(q * 3.3 + 0.11, 3.3, 2.6); float t = smoothstep(0.2, 0.6, b.r), sw = smoothstep(0.005, 0.06, abs(m.r - 0.5)), on = smoothstep(0.5, 0.68, m.b);
        return clamp(0.5 + 0.5 * (a.g - 0.5) + 0.3 * (m.g - 0.5) + n * (sw * (0.06 + 0.24 * on) * (t - 0.55) + 0.24 * (b2.g - 0.5) + 0.1 * (p.r - 0.5)), 0.0, 1.0); }
      vec2 bend(vec2 p) { return p; }`;
const TOOLED = /* glsl */`
      // level beds, broken faces; in patches short strokes of the tool, rows, slants and spaces all uneven
      float hewn(vec2 q) { vec4 w = TN(q * vec2(0.9, 0.7) + 0.2, 0.9), a = TN(q * vec2(0.5, 1.2), 1.2), b = TN(q * vec2(0.13, 0.9) + 0.3, 0.9), p = TN(q * 3.1 + 0.6, 3.1); float n = 1.0 - smoothstep(0.008, 0.02, gF);
        float row = q.y / 0.21 + 2.2 * (w.r - 0.5), i = floor(row), s = 0.8 + (hh(vec2(i, 3.0)) - 0.5) * 1.3, x = (q.x + s * (row - i) * 0.19 + 0.12 * (w.g - 0.5)) / (0.04 + 0.03 * hh(vec2(i, 5.0))) + hh(vec2(i, 1.0)) * 9.0, k = hh(vec2(floor(x), i)), c = smoothstep(0.0, 0.5, abs(fract(x) - 0.5));
        float on = smoothstep(0.56, 0.72, TN(q * vec2(0.31, 0.37) + 0.8, 0.37).b) * step(0.35, k); return 0.34 * a.g + 0.3 * b.r + 0.16 * w.b + 0.12 * p.g + 0.12 * mix(0.6, c, n * on * smoothstep(0.0, 0.2, row - i) * smoothstep(1.0, 0.75, row - i)); }
      vec2 bend(vec2 p) { return p + vec2(0.0, 0.12 * (TN(p * 0.17, 0.17).r - 0.5)); }`;
// joints and veins share one pattern of great broken blocks: x how far to the nearest joint, y the joint's own number, z the block's
const BLOCKS = /* glsl */`
      vec3 cleft(vec2 p) { vec2 i = floor(p), f = p - i; float a = 9.0, b = 9.0; vec2 ia = vec2(0.0), ib = vec2(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(hh(i + g), hh(i + g + 17.7)); vec2 d = g + 0.08 + 0.84 * o - f; float l = dot(d, d); if (l < a) { b = a; ib = ia; a = l; ia = i + g; } else if (l < b) { b = l; ib = i + g; } } return vec3(sqrt(b) - sqrt(a), hh(ia + ib + 0.5), hh(ia + 5.1)); }`;

// rain's runs: x along the face, dp metres under the edge they start from. Returns black, rust, lime
const RUNS = /* glsl */`
      vec3 runs(float x, float y, float dp) { x += 0.22 * (TN(vec2(x * 0.03, y * 0.06), 0.06).r - 0.5) + 0.05 * (TN(vec2(x * 0.2, y * 0.35), 0.35).g - 0.5);
        vec4 a = TN(vec2(x * 0.075, 0.13 + y * 0.0021), 0.075), b = TN(vec2(x * 0.24 + 0.7, 0.4 + y * 0.004), 0.24), c = TN(vec2(x * 0.9 + 0.2, 0.7 + y * 0.012), 0.9), e = TN(vec2(x * 0.5, y * 0.11), 0.5);
        float far = dp * 0.017, wet = smoothstep(0.4, 0.62, textureLod(nTex, vec2(x * 0.021 + 0.3, 0.6), 3.0).r), bk = max(smoothstep(0.5, 0.66, a.g * 0.6 + b.r * 0.28 + c.r * 0.12 - far + 0.07 * (wet - 0.5)), (0.12 + 0.6 * wet) * smoothstep(0.58, 0.76, b.g * 0.6 + c.g * 0.4 - far * 1.6 * b.a));
        bk *= (0.62 + 0.38 * smoothstep(0.3, 0.62, c.g)) * (0.75 + 0.5 * e.r) * smoothstep(-0.05, 0.25, dp);
        float ru = smoothstep(0.55, 0.7, b.b * 0.6 + a.r * 0.25 + c.b * 0.15), li = smoothstep(0.6, 0.7, b.a * 0.55 + c.r * 0.45) * smoothstep(0.36, 0.56, e.g); return vec3(clamp(bk, 0.0, 1.0), ru, li); }`;

const LOOK = /* glsl */`
      { vec3 tq = taLoc(vWp), tn = vec3(dot(Ng, Lx), Ng.y, dot(Ng, Lz)); float up = 1.0 - smoothstep(0.5, 0.85, abs(Ng.y)), side = smoothstep(0.5, 0.8, abs(tn.x)); vec2 rp = vec2(dot(vWp, T0), dot(vWp, B0));
        vec4 m1 = TN(rp * vec2(0.031, 0.037) + uSeed, 0.037), m2 = TN(rp * vec2(0.13, 0.16) + 0.4, 0.16), m3 = TN(rp * vec2(0.6, 0.75) + 0.2, 0.75);
        float topY = EDGE;
        #if defined(LOOK_CUT) || defined(LOOK_QUARRY)
          float nr9 = 1.0 - smoothstep(0.015, 0.05, gF), cav = smoothstep(0.5, 0.15, gH) * (0.35 + 0.65 * nr9), v = 0.84 + 0.32 * mix(0.5, gH, 0.5 + 0.5 * nr9); v *= 0.9 + 0.2 * m3.g; v *= 1.0 - 0.3 * cav;
          // the skin: grey-brown, tan where it has worn; side walls hold more of the dark
          vec3 tan1 = mix(vec3(0.46, 0.355, 0.255), vec3(0.485, 0.345, 0.225), smoothstep(0.4, 0.7, m1.b)), skin = mix(vec3(0.345, 0.285, 0.225), vec3(0.28, 0.25, 0.215), smoothstep(0.35, 0.7, m1.r * 0.6 + m2.g * 0.4));
          vec3 k = mix(tan1, skin, clamp(smoothstep(0.3, 0.62, m1.g * 0.55 + m2.r * 0.45) * 0.8 + 0.35 * side * DARK, 0.0, 1.0));
          #ifdef LOOK_QUARRY
            k = mix(vec3(0.4, 0.33, 0.255), vec3(0.32, 0.285, 0.235), smoothstep(0.35, 0.65, m1.r * 0.5 + m2.g * 0.5)); { float bd = TN(vec2(rp.x * 0.02, rp.y * 0.55 + 0.3 * m2.r), 0.55).g; k *= 0.82 + 0.36 * bd; k = mix(k, vec3(0.42, 0.29, 0.17), 0.4 * smoothstep(0.62, 0.75, TN(vec2(rp.x * 0.03 + 0.4, rp.y * 0.37), 0.37).b)); }
          #endif
          #ifdef LOOK_RUBBLE   // undressed blocks, each its own stone: grey, buff, a few rusty
            k = mix(vec3(0.36, 0.32, 0.262), vec3(0.3, 0.275, 0.24), fract(vS.x * 17.3)); k = mix(k, vec3(0.4, 0.31, 0.205), 0.6 * step(0.8, fract(vS.x * 5.7))); k *= 0.72 + 0.56 * fract(vS.x * 41.9);
          #endif
          c = k * v;
          vec3 rn = runs(rp.x, rp.y, topY - tq.y); rn *= up * RUNK; rn.x *= mix(0.72, 1.12, side * DARK);
          c = mix(c, vec3(0.44, 0.29, 0.17) * v, (0.42 - 0.2 * side) * rn.y); c = mix(c, vec3(0.115, 0.1, 0.086) * (0.7 + 0.6 * gH), min(0.82, 0.74 * rn.x)); c = mix(c, vec3(0.56, 0.48, 0.375) * v, 0.5 * rn.z * (1.0 - 0.6 * rn.x));
          // lichen's pale grey freckles on what faces the sky a little
          c = mix(c, vec3(0.42, 0.4, 0.35) * v, 0.35 * smoothstep(0.62, 0.75, m3.b) * smoothstep(0.0, 0.5, Ng.y + 0.25) * (1.0 - rn.x));
          // joints, thin veins
          { vec2 w = (textureLod(nTex, rp * 0.07 + 0.2, 4.3).rg - 0.5) * 2.2 + (m2.rg - 0.5) * 0.35 + (m3.rb - 0.5) * 0.12 + (vec2(gH) - 0.5) * 0.05; vec3 q = cleft((rp + w) * CELLS + uSeed); float ds = q.x / (CELLS.x + CELLS.y), wd = 0.006 + 0.04 * m2.b * m2.b, crk = step(1.0 - JOINTS, q.y), vn = step(q.y, VEINS);
            float dk = 1.0 - smoothstep(wd * 0.5, wd + gF * 0.8, ds), lip = 1.0 - smoothstep(wd, wd + 0.16, ds); gCr = lip * crk; c = mix(c, mix(tan1, vec3(0.5, 0.31, 0.155), 0.6) * v, 0.5 * lip * crk * (1.0 - 0.5 * rn.x)); c *= 1.0 - up * 0.9 * dk * crk * min(1.0, wd / max(gF, 1e-4));
            float vw = 0.004 + 0.014 * m3.r; c = mix(c, (fract(q.y * 71.0) < 0.45 ? vec3(0.42, 0.2, 0.09) : vec3(0.58, 0.47, 0.33)) * (0.8 + 0.4 * gH), 0.6 * vn * min(1.0, vw * 2.0 / max(gF, 1e-4)) * (1.0 - smoothstep(vw, vw + gF, ds)) * smoothstep(0.42, 0.56, m2.g)); c *= 1.0 + TONE * (q.z - 0.5); }
          // broken faces and undersides: the raw orange rock
          { float raw = max(brk, 0.85 * smoothstep(-0.25, -0.7, Ng.y)); c = mix(c, mix(vec3(0.54, 0.34, 0.17), vec3(0.5, 0.38, 0.25), m2.r) * (0.72 + 0.5 * gH), raw * (0.85 - 0.45 * smoothstep(0.5, 0.75, m2.g))); }
          rough = 0.95;
        #else
          float lum = dot(c, vec3(0.34, 0.4, 0.26)) / 0.57, v = mix(1.0, lum, 0.85) * (0.93 + 0.14 * m3.g), car = 0.0;
          #ifdef RELIEF
            v = mix(1.0, lum, 0.5) * (0.88 + 0.24 * m3.g);
          #endif
          vec3 k = mix(vec3(0.52, 0.375, 0.25), vec3(0.525, 0.345, 0.205), smoothstep(0.35, 0.68, m1.b * 0.6 + m2.r * 0.4)); k = mix(k, vec3(0.44, 0.345, 0.245), 0.7 * smoothstep(0.45, 0.7, m1.g * 0.5 + m2.g * 0.5));
          #ifdef RELIEF
            car = 1.0; { float hi = smoothstep(0.012, 0.05, texture2D(rTex, vUv).r * 0.125); k = mix(vec3(0.555, 0.43, 0.315), vec3(0.54, 0.375, 0.24), smoothstep(0.4, 0.65, m1.b * 0.5 + m2.r * 0.5)); k = mix(k, vec3(0.4, 0.365, 0.31), (0.25 + 0.5 * hi) * smoothstep(0.42, 0.6, m2.g * 0.6 + m3.r * 0.4)); }
          #endif
          #if !defined(RELIEF) && !defined(LOOK_CRYPT)
            // (photographs cm/39, 21: the northern front smooth, pale tan in level beds, warmer and greyer by turns; cm/79, 83: the southern one rougher, its grey skin holding in ragged patches)
            { vec4 y1 = sk(0.0, rp * vec2(1.0, 0.7) + 3.3, 2.9, gF), y2 = sk(0.0, rp * vec2(0.6, 1.0) + 8.1, 0.43, gF); float j9 = (m3.g - 0.5) * 0.12 + (d.b - 0.5) * 0.08 + (fi.r - 0.5) * 0.02, bd = TN(vec2(rp.x * 0.021, rp.y * 0.27 + 0.12 * m2.r), 0.27).g;
              k = mix(vec3(0.585, 0.465, 0.335), vec3(0.555, 0.415, 0.275), smoothstep(0.38, 0.62, bd * 0.7 + m1.b * 0.3 + j9 * 0.6)); k = mix(k, vec3(0.465, 0.405, 0.325), (0.12 + 0.6 * WORN) * smoothstep(0.46, 0.56, y2.a * 0.6 + m2.g * 0.4 + j9)); { float b3 = TN(vec2(rp.x * 0.05 + 0.3, rp.y * 0.41 + 0.05 * m2.b), 0.41).b * 0.7 + TN(vec2(rp.x * 0.21, rp.y * 2.3), 2.3).r * 0.3; k *= 1.0 - (0.05 + 0.1 * WORN) * smoothstep(0.4, 0.68, b3 + j9); k = mix(k, k * vec3(1.13, 0.97, 0.8), WORN * 0.7 * smoothstep(0.5, 0.62, m1.g * 0.5 + m2.b * 0.5 + j9)); }   // the beds, darker and lighter; iron
              k = mix(k, vec3(0.64, 0.555, 0.445), (0.4 - 0.2 * WORN) * smoothstep(0.51, 0.59, y1.a + j9));
              v = clamp(1.0 + 0.6 * s1.b + (0.15 + 0.6 * WORN) * (y1.b * 0.6 + y2.b * 0.8), 0.5, 1.35) * (0.97 + 0.06 * m3.g) * crkK; }
          #endif
          c = k * v;
          // level beds, faintly, across the smooth wall
          c *= 0.95 + 0.1 * TN(vec2(rp.x * 0.02, rp.y * 0.4 + 0.25 * m2.b), 0.4).r;
          float dry = smoothstep(6.55, 6.1, tq.y) * step(tq.z, 1.7) * step(-0.6, tq.y), dp = tq.y > 7.72 ? 16.3 - tq.y : 7.78 - tq.y; vec3 rn = runs(rp.x + 3.0 * step(tq.y, 7.72), rp.y, max(dp, 0.0)) * up * (1.0 - dry) * RUNK; rn.x *= mix(0.75, 1.0, smoothstep(-2.5, 1.0, tq.x));
          c = mix(c, vec3(0.45, 0.25, 0.12) * v, 0.55 * rn.y); c = mix(c, vec3(0.085, 0.072, 0.06) * (0.7 + 0.5 * v), 0.8 * rn.x); c = mix(c, vec3(0.62, 0.55, 0.46) * v, 0.55 * rn.z * (1.0 - 0.7 * rn.x));
          if (tq.y > 6.0 && tq.y < 16.4 && tq.z < 3.0 && tq.z > -0.6) { // the crust on the carving (photographs 25, 05): grey, lime and orange lying in patches drawn out downward, near-black where water stands or runs longest, all of it worn through again on what stands out
              vec4 c1 = TN(rp * vec2(0.19, 0.036) + 0.15, 0.19), c2 = TN(rp * vec2(0.62, 0.12) + 0.55, 0.62), c3 = TN(rp * vec2(1.9, 0.9) + 0.35, 1.9), c4 = TN(rp * vec2(6.1, 5.3) + 0.35, 6.1); vec2 q = vec2(tq.x, tq.y - 7.78);
              vec3 bare = c; float hi = 0.0; 
              #ifdef RELIEF
                hi = smoothstep(0.006, 0.04, texture2D(rTex, vUv).r * 0.125);
              #endif
              float ed = 0.3 * (c3.r - 0.5) + 0.16 * (c4.g - 0.5), low = smoothstep(4.0, 2.8, q.y) * step(0.0, q.y);
              c = mix(c, vec3(0.36, 0.34, 0.305) * v, (0.55 + 0.15 * low) * smoothstep(0.4, 0.62, c1.g * 0.55 + c2.r * 0.45 + ed + 0.06 * low)); c = mix(c, vec3(0.57, 0.325, 0.18) * v, 0.5 * smoothstep(0.5, 0.68, c1.b * 0.5 + c2.g * 0.5 + ed));
              c = mix(c, vec3(0.7, 0.63, 0.535) * v, 0.6 * smoothstep(0.48, 0.7, c1.r * 0.4 + c2.b * 0.6 + ed) * (0.55 + 0.45 * c3.g)); c = mix(c, vec3(0.66, 0.61, 0.53) * v, 0.4 * low * smoothstep(0.58, 0.7, c3.b * 0.7 + c4.r * 0.3));
              vec2 l1 = (q - vec2(-2.4, 0.7)) * vec2(0.5, 0.9); float wet = CRUST * (0.17 * exp(-dot(l1, l1)) + 0.2 * smoothstep(0.5, 0.05, abs(q.x + 0.35 + 0.5 * (c3.g - 0.5))) * smoothstep(5.0, 7.8, q.y) + 0.16 * smoothstep(0.45, 0.05, abs(q.x - 3.5)) * smoothstep(3.6, 6.6, q.y));
              c = mix(c, vec3(0.11, 0.1, 0.088) * (0.7 + 0.6 * c4.b), 0.78 * smoothstep(0.56, 0.74, c1.a * 0.3 + c2.a * 0.4 + c3.b * 0.3 + 0.5 * ed + wet)); c = mix(c, vec3(0.54, 0.45, 0.345) * v, 0.3 * hi * smoothstep(0.4, 0.6, c3.a)); c = mix(bare, c, CRUSTK * (tq.y > 7.72 ? step(abs(tq.x), 5.62) : 0.6 * smoothstep(6.05, 6.4, tq.y))); }
          #ifdef RELIEF   // the shade that lies round what stands up, and the light on its back: the carving reads before the stains
            { float h9 = texture2D(rTex, vUv).r * 0.125, m9 = max(textureLod(rTex, vUv, 2.6).r, textureLod(rTex, vUv, 4.2).r) * 0.125; c = mix(c, k * v, 0.38 * step(tq.y, 12.6)); c *= (1.0 - 0.62 * smoothstep(0.004, 0.026, m9 - h9)) * (1.0 + 0.2 * smoothstep(0.004, 0.022, h9 - m9 + 0.012)); }
          #endif
          // a vein or two, hair thin
          { vec2 w = (textureLod(nTex, rp * 0.06 + 0.7, 4.3).rg - 0.5) * 2.4 + (m2.rg - 0.5) * 0.4 + (m3.rb - 0.5) * 0.14; vec3 q = cleft((rp + w) * vec2(0.17, 0.12) + uSeed * 1.7); float ds = q.x / 0.29, vw = 0.003 + 0.009 * m3.r; c = mix(c, (fract(q.y * 71.0) < 0.4 ? vec3(0.4, 0.2, 0.1) : vec3(0.6, 0.5, 0.37)) * v, 0.5 * step(q.y, VEINS) * min(1.0, vw * 2.0 / max(gF, 1e-4)) * (1.0 - smoothstep(vw, vw + gF, ds)) * smoothstep(0.42, 0.56, m2.g)); }
          // damp black under the beams, where the water creeps back
          { vec4 w9 = TN(vec2(rp.x * 0.7, rp.y * 0.07 + 0.3), 0.7), z9 = TN(vec2(rp.x * 2.9, rp.y * 0.19), 2.9); c = mix(c, c * vec3(0.5, 0.48, 0.47), 0.6 * smoothstep(5.0, 6.3, tq.y + 1.5 * (w9.r * 0.6 + z9.g * 0.4 - 0.5)) * smoothstep(0.3, 0.6, w9.b * 0.7 + z9.r * 0.3) * dry); }
          #ifdef BAND
            { float yb = 1.55 + 0.7 * (m2.r - 0.5) + 0.25 * (m3.g - 0.5), on = step(-0.4, tq.y) * step(tq.z, 3.0) * step(-0.72, tq.z), s = 1.0 - smoothstep(yb - 0.95, yb + 0.35, tq.y); c = mix(c, vec3(0.33, 0.345, 0.335) * v * (0.86 + 0.28 * TN(vec2(rp.x * 0.05, rp.y * 0.8), 0.8).g), BAND * on * s); }
          #endif
          c = mix(c, vec3(0.53, 0.37, 0.21) * (0.7 + 0.45 * v), 0.6 * brk);
          #ifdef LOOK_CRYPT
            // (photograph tombs/cm/65: smoothly dressed, pale, warm below, a grey bloom of lime; the soot of old fires thickens softly toward the vault and hangs down in long veils; rust in thin threads)
            vec4 y1 = sk(0.0, rp * vec2(1.0, 0.7) + 3.3, 2.9, gF), y2 = sk(0.0, rp * vec2(1.7, 0.5) + 8.1, 1.7, gF); float j9 = (m3.g - 0.5) * 0.1 + (fi.r - 0.5) * 0.03; v = clamp(1.0 + 0.7 * s1.b + 0.5 * y1.b, 0.5, 1.35) * (0.97 + 0.06 * m3.g) * crkK; c = mix(vec3(0.545, 0.46, 0.355), vec3(0.525, 0.42, 0.3), 0.8 * smoothstep(0.42, 0.56, y2.a + j9)); c = mix(c, vec3(0.545, 0.495, 0.415), 0.5 * smoothstep(0.5, 0.58, y1.a + j9)); c *= v;
            { vec4 vl = TN(vec2(rp.x * 0.3, rp.y * 0.035 + 0.2), 0.3), v2 = TN(vec2(rp.x * 1.1, rp.y * 0.09), 1.1); vec4 v3 = TN(vec2(rp.x * 5.3, rp.y * 0.23 + 0.4), 5.3); float in9 = smoothstep(-3.3, -4.6, tq.z), hang = 0.9 * (vl.g * 0.5 + v2.r * 0.3 + v3.g * 0.2 - 0.5), so = 0.9 * smoothstep(mix(2.0, 1.55, in9), mix(3.3, 2.5, in9), tq.y + hang + 1.2 * j9) * (0.86 + 0.14 * smoothstep(0.35, 0.6, v3.r)) + 0.12 * in9; so *= 1.0 - 0.35 * smoothstep(0.55, 0.64, v2.g * 0.6 + v3.b * 0.4) * smoothstep(0.9, 0.5, so); { float cl = smoothstep(0.25, 0.6, -Ng.y); vec4 z1 = TN(vWp.xz * 0.37, 0.37), z2 = sk(0.0, vWp.xz + 0.7, 1.9, gF); so = mix(so, 0.62 + 0.2 * in9 + 0.25 * (z1.r - 0.5) + 0.22 * z2.b, cl); v = mix(v, 1.0, cl); }   /* the ceiling: soot all over, no veils drawn along it */ c = mix(c, vec3(0.35, 0.19, 0.095) * v, 0.2 * smoothstep(0.52, 0.8, v2.b * 0.6 + vl.b * 0.4) * (1.0 - so)); c = mix(c, vec3(0.07, 0.056, 0.044) * (0.8 + 0.4 * m3.g), clamp(so, 0.0, 0.86)); }
          #endif
        #endif
        // what lies flat: swept, bleached, dust in the hollows; cracked
        { float fl = smoothstep(0.85, 0.97, Ng.y); if (fl > 0.0) { vec4 k1 = TN(vWp.xz * 0.23 + 0.3, 0.23), k2 = TN(vWp.xz * 1.3 + 0.1, 1.3); vec2 fw9 = (k1.rg - 0.5) * 1.1 + (k2.rg - 0.5) * 0.22 + (TN(vWp.xz * 5.7, 5.7).rg - 0.5) * 0.035; vec3 f9 = cleft((vWp.xz + fw9) * 0.36 + uSeed); float cr = step(f9.y, 0.3) * (1.0 - smoothstep(0.0, 0.002 + 0.006 * k2.b + gF * 0.6, f9.x / 0.72)) * smoothstep(0.42, 0.55, k1.b + 0.3 * (k2.r - 0.5));
          c = mix(c, mix(vec3(0.555, 0.475, 0.38), vec3(0.525, 0.43, 0.325), 0.5 * smoothstep(0.4, 0.65, k1.g)) * (0.96 + 0.08 * k2.r) * clamp(1.0 + 0.6 * sk(2.0, vWp.xz + 0.3, 0.9, gF).b + 0.45 * sk(0.0, vWp.xz * 1.1, 2.3, gF).b, 0.5, 1.4) * (1.0 - 0.45 * cr * (1.0 - smoothstep(0.02, 0.08, gF))), fl * 0.88); } } }`;

// f: the fragment source; kind; edge: GLSL for the height of the rock's top edge over the point; runs, dark (side walls), joints, veins (shares of the blocks' edges), cells (blocks a metre), tone (between blocks), band
export function rockLook(f, kind, { rubble = false, edge = '16.0', runs = 1, dark = 1, joints = 0.2, veins = 0.06, cells = [0.17, 0.26], tone = 0.1, band = 0, crust = 0, crusted = 0, worn = 0.15, axes }) {
  const n = (x) => Number(x).toFixed(3), hew = kind === 'cut' || kind === 'quarry';
  f = swap(f, 'float gF; vec4 TN(vec2 p, float s) { return textureLod(nTex, p, log2(max(gF * s * 256.0, 1e-3))); }', 'float gF, gH = 0.5, gCr = 0.0;' + FREE + (hew ? (kind === 'cut' ? HEWN : TOOLED) : '') + '\nvec3 taLoc(vec3 P);' + BLOCKS + RUNS);
  if (hew) f = swap(f, 's3 = sk(3.0, gp, 0.74, gF)', 's3 = vec4(0.0, 0.0, (gH - 0.5) * 0.6, 0.5)').replace(', s4 = sk(3.0, gp * vec2(1.0, 0.8) + 0.6, 2.7, gF)', ', s4 = vec4(0.0)');
  if (kind === 'crypt') f = swap(f, 's3 = sk(3.0, gp, 0.74, gF)', 's3 = sk(1.0, gp, 0.61, gF)').replace('s4 = sk(3.0, gp * vec2(1.0, 0.8) + 0.6, 2.7, gF)', 's4 = sk(1.0, gp * vec2(1.0, 0.8) + 0.6, 2.7, gF) * 0.6');   // smoothly dressed, no picked hollows
  f = between(f, 'vec3 Lx = vec3(', '), An', axes + ', An');
  f = swap(f, 'gF = max(length(fwidth(vWp)), 1e-4);', `gF = max(length(fwidth(vWp)), 1e-4);
      { vec2 q0 = vec2(dot(vWp, T0), dot(vWp, B0)); gK = vec2(textureLod(nTex, q0 * 0.0037 + 0.21, 3.5).r * 9.0, textureLod(nTex, q0 * 0.043 + 0.63, 4.5).g * 6.0 + textureLod(nTex, q0 * 0.0091 + 0.4, 4.0).r * 9.0); }${hew ? `
      vec2 hq = bend(vec2(dot(vWp, T0), dot(vWp, B0))); float he = max(0.009, gF * 0.9); gH = hewn(hq); vec2 hg = (vec2(hewn(hq + vec2(he, 0.0)), hewn(hq + vec2(0.0, he))) - gH) / he;` : ''}`);
  f = swap(f, 'diffuseColor.rgb *= c;', 'vec4 a = TN(gp * 0.043 + uSeed * 0.17, 0.043); float crkK = 1.0; { vec2 cw = (TN(gp * 0.06 + 0.7, 0.06).rg - 0.5) * 1.6 + (TN(gp * 0.31 + 0.2, 0.31).rb - 0.5) * 0.4 + (TN(gp * 1.7, 1.7).gb - 0.5) * 0.05 + (TN(gp * 7.3, 7.3).rg - 0.5) * 0.018; vec3 q9 = cleft((gp + cw) * vec2(0.5, 0.17) + uSeed); float ds = q9.x / 0.9, w9 = (0.0012 + 0.006 * b.g * b.g) * (1.0 - step(0.16, taLoc(vWp).z) * step(taLoc(vWp).z, 0.6) * step(taLoc(vWp).y, 6.2)) * step(q9.y, ' + n(0.08 + 0.3 * worn) + ') * smoothstep(0.36, 0.5, d.g + 0.25 * (b.r - 0.5)); crkK = 1.0 + 0.1 * step(1e-4, w9) * (1.0 - smoothstep(0.006, 0.05 * d.r + 0.012, ds)) - 0.88 * step(1e-4, w9) * (1.0 - smoothstep(w9, w9 + 0.002 + gF * 0.8, ds)) * min(1.0, w9 / (gF * 0.6 + 1e-4)) * (1.0 - smoothstep(0.03, 0.09, gF)); }   // long cracks of the rock\n c *= crkK;\n' + LOOK.replaceAll('EDGE', edge).replaceAll('RUNK', n(runs)).replaceAll('DARK', n(dark)).replaceAll('JOINTS', n(joints)).replaceAll('VEINS', n(veins)).replaceAll('CELLS', `vec2(${n(cells[0])}, ${n(cells[1])})`).replaceAll('TONE', n(tone)).replaceAll('CRUSTK', n(crusted)).replaceAll('WORN', n(worn)).replaceAll('CRUST', n(crust)).replace('#ifdef BAND', band ? '#if 1' : '#if 0').replaceAll('BAND', n(band)) + '\n diffuseColor.rgb *= c;');
  f = swap(f, 'g += (vec2(b.r, b.g) - 0.5) * 0.02;', hew ? `g = hg * ${kind === 'cut' ? '0.036' : '0.02'} * (1.0 - smoothstep(0.03, 0.12, gF)) * (1.0 - 0.85 * smoothstep(0.8, 0.97, Ng.y)) + (vec2(fi.r, fi.b) - 0.5) * 0.4 * (1.0 - smoothstep(0.0012, 0.006, gF)); { vec4 j9 = TN(gp * 0.33 + 0.2, 0.33); g += (j9.rg - 0.5) * 0.3 * (1.0 - 0.85 * smoothstep(0.8, 0.97, Ng.y)); }`
    : `g *= 1.0 - 0.8 * smoothstep(0.8, 0.97, Ng.y); ${kind === 'crypt' ? 'g *= 0.6;' : `g += sk(0.0, vec2(dot(vWp, T0), dot(vWp, B0)) * vec2(0.6, 1.0) + 8.1, 0.43, gF).rg * ${n(0.05 + 0.35 * worn)} * (1.0 - rg);`}`);
  return `#define LOOK_${kind.toUpperCase()}\n${rubble ? '#define LOOK_RUBBLE\n' : ''}` + f;
}
export const meta = {
  id: 'persepolis-site/tomb-rock', name: { fa: 'نمای سنگ کوه رحمت', en: 'The looks of the mountain\'s rock' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'],
};
export async function build() { const { ROCK } = await import('./tomb-stone.js'); return ROCK.N.stone({ look: 'cut' }); }
