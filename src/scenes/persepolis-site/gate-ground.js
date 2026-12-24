// The ground and the modern fittings at the Gate of All Nations, all procedural: the gravel and packed earth of the
// floor and the forecourt, the restored mud-brick footings of the lost walls (straw-tempered mud plaster, tan, cracked,
// eroded at the edges), the timber boardwalk (planks across the way, grey-weathered), the glass screens round the
// colossi's plinths on steel posts. Each takes the gate's floodlights at night.
import { MeshStandardMaterial, Color } from 'three';
import { noiseTex, lampU } from './stone.js';
import { gateLampU, GATE_LAMP_GLSL } from './gate-stone.js';
import { completeLight, torchU } from './complete-light.js';
import { GRAIN_GLSL, grainU } from './ground-grain.js';

const COMPLETE_ONLY = ['plaster', 'glaze', 'door', 'beam', 'bronze'];

const HEAD = `uniform sampler2D nTex; varying vec3 vWp; varying vec3 vOp; varying vec3 vWn;
  float h2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  vec4 NZ(vec2 p) { return texture2D(nTex, p); }`;

// mode: 'gravel' | 'mud' | 'deck' | 'steel'
export function gateGroundMaterial(mode, params = {}) {
  const { foot, y0, h, ...mp } = params;   // shader-only settings, not material parameters
  const { edges, top, upright, fade = null, coat = mp.color === undefined ? 'grey' : 'white', ...mp2 } = mp;   // shader-only too; coat: a wall's finish where no colour is given (below)
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, ...mp2 });
  const SURF = mode === 'plaster' || mode === 'glaze';
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { nTex: { value: noiseTex() }, pFoot: { value: params.foot ?? 0 }, pTop: { value: params.top ?? 17.8 } }, lampU, gateLampU, mode === 'gravel' || mode === 'mud' ? grainU() : {});   // (uniforms: one program serves walls of every height)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vOp; varying vec3 vWn;\n#ifdef UPR\nattribute vec2 aS; varying float vUp9;\n#endif\n#ifdef HAS_EDGE\nattribute vec4 aE; varying vec4 vE;\n#endif')
      .replace('#include <project_vertex>', `#include <project_vertex>
      #ifdef UPR
        vUp9 = step(8.0, aS.y);
      #endif
      #ifdef HAS_EDGE
        vE = aE;
      #endif
      { vec4 w4 = vec4(transformed, 1.0); vec3 nn = objectNormal;
      #ifdef USE_INSTANCING
        w4 = instanceMatrix * w4; nn = mat3(instanceMatrix) * nn;
      #endif
        vWp = (modelMatrix * w4).xyz; vOp = w4.xyz; vWn = normalize(mat3(modelMatrix) * nn); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float pFoot; uniform float pTop;\n' + HEAD + (mode === 'gravel' || mode === 'mud' ? GRAIN_GLSL : '') + GATE_LAMP_GLSL + '\n#ifdef UPR\nvarying float vUp9;\n#endif\n#ifdef HAS_EDGE\nvarying vec4 vE;\n#endif')
      .replace('#include <color_fragment>', `#include <color_fragment>
      float fw = max(length(fwidth(vWp)), 1e-4), nearK = 1.0 - smoothstep(0.003, 0.02, fw);
      vec2 p = vOp.xz; vec3 c = vec3(0.6); float rough = 1.0; vec2 bump = vec2(0.0); vec3 eDir = vec3(0.0); float eK = 0.0;
      ${mode === 'gravel' ? `
        // the place's gravel over packed earth that shows where feet have worn it through (ground-grain.js)
        { vec2 bG, bE; float gG, gE; vec4 a = ggSlow(p, 0.05); ggSet(p); float k = 0.8 * smoothstep(0.52, 0.68, a.g * 0.7 + a.b * 0.3); ${fade ? `{ float e = -99.0; ${fade.map(([x0, x1, z0, z1]) => `e = max(e, min(min(p.x - ${x0.toFixed(2)}, ${x1.toFixed(2)} - p.x), min(p.y - ${z0.toFixed(2)}, ${z1.toFixed(2)} - p.y)));`).join(' ')} k *= smoothstep(0.3, 7.0, e + (ggSlow(p, 0.33).r - 0.5) * 6.0); }` : ''} vec3 gv = ggGravel(p, fw, bG, gG), ea = vec3(0.4); bE = vec2(0.0); if (k > 0.01) ea = ggEarth(p, fw, 0.35, 0.15, 0.2, bE, gE); c = mix(gv, ea, k); bump = mix(bG, bE, k); }` : ''}
      ${mode === 'mud' ? `
        // straw-tempered mud plaster: tan, a little pink, eroded softer at the top edge, hairline cracks, straw flecks
        { vec2 q = abs(vWn.y) > 0.6 ? vWp.xz : vec2(dot(vWp.xz, normalize(vec2(-vWn.z, vWn.x))), vWp.y);
          vec4 a = NZ(q * 0.05), b = NZ(q * 0.27 + 0.4), d = NZ(q * 1.3);
          c = vec3(0.65, 0.525, 0.405) * (0.9 + 0.18 * a.r) * (0.94 + 0.12 * b.g);
          c = mix(c, vec3(0.55, 0.44, 0.335), smoothstep(0.55, 0.8, a.b) * 0.5); if (abs(vWn.y) < 0.5) c *= 1.0 - 0.2 * smoothstep(0.5, 0.74, NZ(vec2(q.x * 0.31, q.y * 0.017 + 0.3)).r * 0.6 + NZ(vec2(q.x * 1.3, q.y * 0.04)).g * 0.4);   // the rain's grey runs
          float crk = 1.0 - smoothstep(0.0, 0.012 + fw, abs(NZ(q * vec2(0.3, 0.45) + 0.2).g - 0.5));
          c *= 1.0 - 0.35 * crk * smoothstep(0.5, 0.7, b.r) * nearK;
          float straw = step(0.93, h2(floor(q * vec2(60.0, 90.0)))) * nearK; c = mix(c, vec3(0.85, 0.74, 0.5), straw * 0.5);
          c *= 0.97 + 0.06 * d.r; vec4 g5 = ggFree(ggE, q / 2.3, a.b, 0.6); c *= mix(1.0, g5.b * 2.0, 0.6);
          bump = (vec2(d.g, d.b) - 0.5) * 0.25 * nearK; }` : ''}
      ${mode === 'deck' ? `
        // planks laid across the way (aligned in the deck's own frame: vOp.x along, vOp.z across), weathered grey-brown,
        // dark gaps, the grain along each plank, the trodden middle paler
        { float along = vOp.x, across = vOp.z; float pk = along / 0.145, pi = floor(pk), pf = fract(pk);
          float rnd = h2(vec2(pi, 3.0)); vec4 g = NZ(vec2(across * 0.5 + rnd * 9.0, pi * 0.37));
          c = mix(vec3(0.52, 0.46, 0.38), vec3(0.62, 0.58, 0.52), rnd * 0.6 + g.r * 0.4) * (0.9 + 0.15 * NZ(vec2(across * 3.0, pi * 0.71 + pf * 0.05)).g);
          float gap = 1.0 - smoothstep(0.0, 0.06 + fw * 2.0, min(pf, 1.0 - pf)), gapK = 1.0 - smoothstep(0.006, 0.03, fw);
          c *= mix(0.93, 1.0 - 0.5 * gap, gapK);   // far off the gaps blend into a slightly darker tone c *= 1.0 + 0.08 * (1.0 - smoothstep(0.5, 1.4, abs(across)));
          if (abs(vWn.y) < 0.5) c *= 0.7;
          rough = 0.85; }` : ''}
      ${mode === 'steel' ? `c = vec3(0.32, 0.33, 0.34); rough = 0.5;` : ''}
      ${mode === 'plaster' ? `
        // the complete state's walls: mud brick under a mud plaster of 2 to 5 cm, finished with a thin coat of greenish-grey clay, outside and inside: found on almost every wall the excavators cleared
        // (NOTES.md, "White, grey or green"); 'white' where white is attested (the garrison, the mountain fort) and under a caller's own colour. Laid by hand:
        // the trowel's waviness over metres and its sweeps close up, the coat thinner in patches where the buff
        // mud plaster shows, faint runs under the parapet, mud splashed up the foot, the arrises softened and worn
        { vec3 N0 = normalize(vWn); bool flatF = abs(N0.y) > 0.6;
          vec3 Tf = flatF ? vec3(1.0, 0.0, 0.0) : normalize(vec3(-N0.z, 0.0, N0.x));
          vec2 q = flatF ? vWp.xz : vec2(dot(vWp, Tf), vWp.y);
          vec3 tt = (gToT * vec4(vWp, 1.0)).xyz;
          float inner = step(26.45, tt.x) * step(tt.x, 51.3) * step(abs(tt.z), 12.43) * step(tt.y, 16.95);
          vec4 a = NZ(q * 0.035), a2 = NZ(q * 0.011 + 0.21), b = NZ(q * vec2(0.55, 0.3) + 0.4), d = NZ(q * 1.7), e = NZ(q * vec2(0.8, 0.05) + 0.63), w = NZ(q * 0.42 + 0.11);
          c = ${coat === 'grey' ? 'mix(vec3(0.605, 0.608, 0.51), vec3(0.57, 0.575, 0.485), inner)' : 'vec3(0.80, 0.765, 0.70)'};
          // (surface detail finer than a pixel fades: no shimmer far off)
          float mid = 1.0 - smoothstep(0.02, 0.09, fw), fine = 1.0 - smoothstep(0.004, 0.018, fw); mat2 R2 = mat2(0.8, 0.6, -0.6, 0.8);
          vec4 g1 = NZ(R2 * q * 0.23 + 0.17), g2 = NZ(R2 * q * 0.87 + 0.5), g3 = NZ(q * 5.3 + 0.3);
          c *= (0.93 + 0.11 * a.r) * (0.955 + 0.08 * a2.g) * (0.965 + 0.07 * b.g) * (0.985 + 0.03 * d.r * nearK) * (1.0 + (g2.r - 0.5) * 0.07 * mid + (g3.g - 0.5) * 0.09 * fine);
          float thin = smoothstep(0.56, 0.8, a.b * 0.6 + g1.r * 0.4) * (1.0 - inner);
          c = mix(c, ${coat === 'grey' ? 'vec3(0.60, 0.54, 0.43), thin * 0.4' : 'vec3(0.74, 0.67, 0.56), thin * 0.28'});
          // straw and grit in the coat; hairline cracks where it dried too fast
          c *= 1.0 - 0.055 * smoothstep(0.62, 0.8, NZ(R2 * q * vec2(3.1, 9.7) + 0.61).b) * fine;
          float crk = (1.0 - smoothstep(0.0, 0.009 + fw * 0.6, abs(a.g - 0.5 + (g1.g - 0.5) * 0.10 + (g2.b - 0.5) * 0.012) * 0.8)) * smoothstep(0.52, 0.68, a2.b * 0.5 + b.b * 0.5) * (1.0 - smoothstep(0.008, 0.03, fw)); c *= 1.0 - 0.16 * crk;
          bump = (w.rg - 0.5) * 0.07 + (b.gb - 0.5) * 0.05 + (g1.ba - 0.5) * 0.05 + (vec2(d.g, d.b) - 0.5) * 0.07 * nearK + (g3.rb - 0.5) * 0.05 * fine;
          if (!flatF) {
            // the courses of the brick under it, 13 cm high, telling here and there through the coat; the edge of one day's plastering over the last
            float cy = q.y / 0.135, cf = fract(cy) - 0.5, tell = smoothstep(0.4, 0.75, a.a * 0.5 + g1.b * 0.5) * mid;
            bump.y += -cf * abs(cf) * 0.24 * tell; c *= 1.0 - 0.07 * smoothstep(0.38, 0.5, abs(cf)) * tell;
            float dy = fract(q.y / 1.9 + (NZ(q * vec2(0.13, 0.02) + 0.9).r - 0.5) * 0.5), lap = (1.0 - smoothstep(0.0, 0.012 + fw, dy)) * mid; c *= 1.0 - 0.06 * lap; c *= 1.0 + 0.025 * (dy - 0.5); bump.y -= 0.1 * lap;
            // the rain's runs from under the parapet and the roof's edge, long and thin, buff and grey, no two alike
            float fall = max(pTop - vWp.y, 0.0), len = 0.5 + 6.5 * pow(smoothstep(0.35, 0.8, NZ(vec2(q.x * 0.11, 0.31)).r), 1.5), run = NZ(vec2(q.x * 0.93, q.y * 0.03) + 0.63).r * 0.6 + NZ(vec2(q.x * 3.1, q.y * 0.05) + 0.2).g * 0.4;
            float wet = smoothstep(0.42, 0.66, run) * (1.0 - smoothstep(len * 0.3, len, fall)) * (1.0 - inner) * step(pTop, 60.0); c = mix(c, vec3(0.52, 0.46, 0.38), wet * 0.4);
            c = mix(c, vec3(0.42, 0.385, 0.33), (1.0 - smoothstep(0.05, 0.5, fall + (run - 0.5) * 0.8)) * 0.35 * (1.0 - inner) * step(pTop, 60.0));
            // the foot: mud splashed up, damp risen to a wavering line with salts drying out along it, the coat rubbed and lost lowest down
            float up = vWp.y - pFoot, hi = 0.45 + 0.75 * w.g + 0.35 * (g1.r - 0.5), damp = 1.0 - smoothstep(hi * 0.55, hi, up), on = step(-0.5, up);
            c = mix(c, vec3(0.555, 0.465, 0.365), damp * (0.27 + 0.16 * b.b) * (1.0 - inner * 0.6) * on);
            c = mix(c, ${coat === 'grey' ? 'vec3(0.70, 0.695, 0.61)' : 'vec3(0.86, 0.835, 0.78)'}, (1.0 - smoothstep(0.0, 0.09, abs(up - hi * 0.98))) * smoothstep(0.45, 0.65, g2.a) * 0.25 * on);
            float lost = smoothstep(0.6, 0.68, g2.g * 0.55 + g1.r * 0.45 + 0.16 * (1.0 - smoothstep(0.0, 0.35, up))) * (1.0 - smoothstep(0.1, 0.55, up)) * on; c = mix(c, vec3(0.53, 0.42, 0.31) * (0.85 + 0.3 * g3.r), lost * 0.4);
          } else if (N0.y > 0.6 && vWp.y > pFoot + 2.4 && vWp.y > pTop - 7.5 && pTop < 60.0) {
            // the tops of walls and roofs: the earth of the roof, not the walls' coat (the report: beams, mats, mud)
            c = vec3(0.56, 0.47, 0.335) * (0.9 + 0.12 * a.r + 0.1 * (g1.r - 0.5)) * (1.0 + (g3.g - 0.5) * 0.1 * fine);
          } else {
            // floors: swept and trodden, polished in the ways, dust and darker damp in the hollows, crazed like any clay floor
            float way = smoothstep(0.4, 0.62, g1.a * 0.4 + a.r * 0.6); c *= 0.93 + 0.1 * way; c = mix(c, c * vec3(0.8, 0.77, 0.73), smoothstep(0.35, 0.85, g1.b * 0.5 + b.r * 0.25 + a.g * 0.25) * 0.4);
            vec2 cq = R2 * q * 1.35 + (g2.rg - 0.5) * 0.5, ci = floor(cq), cv = fract(cq); float m1 = 9.0, m2 = 9.0; if (fw < 0.02) for (int k = 0; k < 9; k++) { vec2 o = vec2(float(k % 3) - 1.0, float(k / 3) - 1.0), v = o + vec2(h2(ci + o), h2(ci + o + 17.3)) - cv; float l = dot(v, v); if (l < m1) { m2 = m1; m1 = l; } else m2 = min(m2, l); }
            float craze = (1.0 - smoothstep(0.0, 0.02 + fw * 1.5, sqrt(m2) - sqrt(m1))) * smoothstep(0.42, 0.6, a.b * 0.5 + g1.r * 0.5) * (1.0 - smoothstep(0.006, 0.02, fw)); c *= 1.0 - 0.28 * craze;
          }
          #ifdef HAS_EDGE
          { float ed = min(min(vE.x, vE.y), min(vE.z, vE.w)), jag = (NZ(q * 2.7 + 0.5).g - 0.5) * 0.06 + (d.r - 0.5) * 0.03;
            eK = 1.0 - smoothstep(0.0, max(0.015, 0.06 + jag), ed);
            vec3 U = flatF ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
            eDir = ed == vE.x ? -Tf : ed == vE.y ? Tf : ed == vE.z ? -U : U;
            c = mix(c, mix(vec3(0.72, 0.63, 0.51), c, 0.4 + 0.3 * inner), eK * (0.2 + 0.35 * step(0.6, NZ(q * 4.3 + 0.2).r))); }
          #endif
          rough = flatF ? 0.86 : 0.93; }` : ''}
      ${mode === 'door' || mode === 'beam' ? `
        // cedar and cypress: dark red-brown, oiled, the grain ${mode === 'door' ? 'upright (planks of the door leaves)' : 'along the beam'}
        { vec3 o = vOp; vec3 an = abs(vWn); float al = ${mode === 'door' || upright ? 'o.y' : '(an.x > 0.5 ? o.z : o.x + o.z)'}, ac = ${upright ? 'o.x + o.z * 0.62' : mode === 'door' ? '(an.x > 0.5 ? o.z : o.x)' : '(an.y > 0.5 ? o.x * 0.3 + o.z * 0.7 : o.y)'};
          #ifdef UPR
            if (vUp9 > 0.5) { al = o.y; ac = o.x + o.z * 0.62; }   // columns' shafts among the beams
          #endif
          vec4 g = NZ(vec2(ac * 3.0, al * 0.06) + 0.3), g2 = NZ(vec2(ac * 11.0, al * 0.15) + 0.7);
          c = vec3(0.36, 0.22, 0.13) * (0.85 + 0.25 * g.r) * (0.9 + 0.15 * g2.g);
          ${mode === 'door' ? 'float pl = fract(ac / 0.42); c *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.025 + fw, min(pl, 1.0 - pl)));' : ''}
          rough = 0.7; }` : ''}
      ${mode === 'glaze' ? `
        // the glazed brick frieze under the parapet, its motifs those of the bricks found at Persepolis itself (the heaps along the Apadana's eastern front; the two panels on the museum's wall; ISAC P 58470): a white-petalled rosette with a
        // yellow heart in a ring, by turns with rings of yellow, green and turquoise; rows of small triangles; bands of yellow and green. The motifs are sure, their order is not: the excavators' own panel was laid together at will.
        // Bricks 33 cm long in courses of an eighth of the band, in running bond, each its own tone and gloss
        { float u = dot(vWp.xz, normalize(vec2(-vWn.z, vWn.x))), v = vWp.y - ${(params.y0 ?? 0).toFixed(2)};
          float H = ${(params.h ?? 0.6).toFixed(2)}, BH = H / 8.0, row = floor(v / BH), bu = u / 0.33 + 0.5 * mod(row, 2.0), col = floor(bu);
          float fv = fract(v / BH), fu = fract(bu), hb = h2(vec2(col, row + 17.0));
          float PM = 0.66, mu = u / (H * PM) + (hb - 0.5) * 0.012, mi = floor(mu), cu = (fract(mu) - 0.5) * PM, cv = v / H - 0.5 + (h2(vec2(col + 3.0, row)) - 0.5) * 0.01, av = abs(cv);
          float r = length(vec2(cu, cv)), ang = atan(cv, cu), pet = 0.205 + 0.028 * cos(ang * 12.0), e9 = 0.006 + fw / H, odd = step(0.5, fract(mi * 0.5));
          vec3 blue = vec3(0.2, 0.44, 0.47), turq = vec3(0.16, 0.5, 0.44), grn = vec3(0.07, 0.36, 0.2), yel = vec3(0.8, 0.56, 0.14), wht = vec3(0.86, 0.84, 0.76);
          c = mix(blue, vec3(0.34, 0.5, 0.5), 0.5 * hb);
          vec3 ros = mix(c, turq, 1.0 - smoothstep(0.245 - e9, 0.245, r)); ros = mix(ros, wht, 1.0 - smoothstep(pet - e9, pet, r)); ros = mix(ros, blue * 0.8, 1.0 - smoothstep(0.1 - e9, 0.1, r)); ros = mix(ros, yel, 1.0 - smoothstep(0.075 - e9, 0.075, r));
          vec3 rin = mix(c, yel, 1.0 - smoothstep(0.245 - e9, 0.245, r)); rin = mix(rin, c, 1.0 - smoothstep(0.21 - e9, 0.21, r)); rin = mix(rin, grn, 1.0 - smoothstep(0.18 - e9, 0.18, r)); rin = mix(rin, turq * 1.25, 1.0 - smoothstep(0.13 - e9, 0.13, r)); rin = mix(rin, yel, 1.0 - smoothstep(0.08 - e9, 0.08, r));
          c = mix(ros, rin, odd);
          // the triangles, standing below, hanging above
          float ty = (av - 0.27) / 0.11, tx = abs(fract(u / (H * 0.11)) - 0.5) * 2.0; vec3 tri = mix(turq * 0.9, wht * 0.95, smoothstep(-0.12, 0.12, ty - tx + (cv > 0.0 ? 0.0 : 0.0))); c = mix(c, tri, step(0.27, av));
          c = mix(c, grn, step(0.38, av)); c = mix(c, yel, step(0.435, av));
          c = mix(c, vec3(dot(c, vec3(0.33))), 0.2) * 0.95;
          c *= 0.9 + 0.16 * hb;
          float jd = min(min(fv, 1.0 - fv) * BH, min(fu, 1.0 - fu) * 0.33), jm = (1.0 - smoothstep(0.003, 0.008 + fw * 1.5, jd)) * (1.0 - smoothstep(0.004, 0.012, fw));
          c = mix(c, vec3(0.5, 0.48, 0.44), jm * 0.85); c *= 1.0 - 0.1 * smoothstep(0.004, 0.012, fw);   // far off the joints blend into the tone
          bump = vec2(fu - 0.5, fv - 0.5) * 0.12 * (1.0 - jm) * nearK;
          rough = mix(0.14 + 0.16 * hb, 0.9, jm); }` : ''}
      ${mode === 'bronze' ? `c = vec3(0.42, 0.28, 0.14) * (0.85 + 0.3 * NZ(vOp.xz * 2.0 + vOp.yy).r); rough = 0.45;` : ''}
      diffuseColor.rgb *= c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 Nw = normalize(vWn); if (abs(Nw.y) > 0.6) Nw = normalize(Nw + vec3(bump.x, 0.0, bump.y) * 0.6);
        ${SURF ? 'else Nw = normalize(Nw + normalize(vec3(-Nw.z, 0.0, Nw.x)) * bump.x + vec3(0.0, bump.y, 0.0)); Nw = normalize(Nw + eDir * eK * 0.85);' : ''}
        normal = normalize((viewMatrix * vec4(Nw, 0.0)).xyz); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (gRoofK > 0.5) { float ro = roofOcc(vWp); reflectedLight.indirectDiffuse *= ro; reflectedLight.indirectSpecular *= ro; }
        if (lampK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * lampCol * gateLamps(vWp, normalize(vWn)) * lampK;`);
    // the complete state's own materials take its torches, its cool moon and the shaded faces' fill (complete-light.js)
    if (COMPLETE_ONLY.includes(mode)) { Object.assign(sh.uniforms, torchU); sh.fragmentShader = completeLight(sh.fragmentShader, { fill: mode === 'plaster' ? 0.05 : 0 }); }
  };
  if (params.edges) m.defines = { HAS_EDGE: 1 }; if (mode === 'beam') m.defines = { ...(m.defines || {}), UPR: 1 };
  m.customProgramCacheKey = () => 'gate-ground-' + mode + (SURF ? coat : '') + (params.y0 != null ? '-' + params.y0 : '') + (params.edges ? '-e' : '') + (upright ? '-up' : '') + (fade ? '-fade' + fade.join('_') : '');
  return m;
}

// glass screens: thin, a little green at the edges, reflecting the sky
export function glassMaterial() {
  return new MeshStandardMaterial({ color: new Color(0.75, 0.82, 0.8), roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false });
}
