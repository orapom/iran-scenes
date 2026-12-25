// The walls' coats of earth near by: as built, a thin clay wash over mud plaster with chopped straw; today, the restorers' mud coat (upright faces) and their pale crumbled caps.
// Why a file of its own: the old coat was clouds of noise with drawn contour lines, straight courses and slanting hatching. A real coat laid by hand (NOTES.md, "Contrast by size") is nearly even over metres, its
// contrast lies in straw, grit and small pits of 1 to 4 cm, and what is larger has ragged edges: a patch mended later, wash worn off to the mud, splashes at the foot, thin runs from the coping.
// Used inside gate-ground.js; the names (inner, thin, the two whites) are leant on by apadana-stone.js.
import { SKIN_GLSL, skinU } from './stone-skin.js';
export { SKIN_GLSL, skinU };

// in scope: q (metres on the face), flatF, fw, nearK, inner, c, bump, NZ, pTop, pFoot, h2; coat 'grey' | 'white'
export const plasterGLSL = (coat) => /* glsl */`
          mat2 R2 = mat2(0.8, 0.6, -0.6, 0.8); vec4 a = NZ(q * 0.035), b = NZ(q * vec2(0.55, 0.3) + 0.4), d = NZ(q * 1.7), w = NZ(q * 0.42 + 0.11), g1 = NZ(R2 * q * 0.23 + 0.17), g2 = NZ(R2 * q * 0.87 + 0.5), g3 = NZ(q * 5.3 + 0.3);
          c = ${coat === 'grey' ? 'mix(vec3(0.605, 0.608, 0.51), vec3(0.57, 0.575, 0.485), inner)' : 'vec3(0.80, 0.765, 0.70)'};
          float mid = 1.0 - smoothstep(0.02, 0.09, fw), fine = 1.0 - smoothstep(0.004, 0.018, fw), jag = (g3.g - 0.5) * 0.05 + (d.b - 0.5) * 0.07;
          // the mud with its straw, twice, turned against itself; the brush's strokes; two pictures of ragged patches
          vec4 m1 = sk(2.0, q, 1.23, fw), m2 = sk(2.0, R2 * q + 0.37, 3.1, fw), f1 = sk(1.0, q * vec2(1.0, 0.7) + 0.2, 1.7, fw), p1 = sk(0.0, q * vec2(0.8, 1.0) + 2.1, 7.3, fw), p2 = sk(0.0, R2 * q + 5.3, 2.7, fw);
          // the hand: the coat laid on in throws of an arm's reach, each pressed a little its own way and stroked in its own direction, one overlapping the next
          vec3 hw = vec3(0.0); float hs = 0.0, ht = 0.0; if (fw < 0.06) { vec2 hp = (q + (g1.rg - 0.5) * 0.7 + (g2.rg - 0.5) * 0.16) / vec2(1.15, 0.7), hi9 = floor(hp), hf = fract(hp); float w9 = 1e-5; for (int k = 0; k < 9; k++) { vec2 o = vec2(float(k % 3) - 1.0, float(k / 3) - 1.0), id9 = hi9 + o; float u1 = h2(id9), u2 = h2(id9 + 17.3), u3 = h2(id9 + 5.1); vec2 v = o + vec2(u1, u2) - hf; float ww = exp(-14.0 * dot(v, v)); w9 += ww; hw += ww * vec3(u2 - 0.5 - v.x * 0.35, u3 - 0.5 - v.y * 0.35, u1 - 0.5); } hw /= w9;
            float an = hw.z * 2.4 + 0.25; vec2 qr = vec2(q.x * cos(an) - q.y * sin(an), q.x * sin(an) + q.y * cos(an)); vec4 st9 = sk(1.0, vec2(qr.x * 0.16, qr.y * 1.3) + 0.3, 1.5, fw); hs = st9.b; ht = st9.g * 0.5; } float hk = 1.0 - smoothstep(0.02, 0.06, fw);
          float worn = smoothstep(0.52, 0.62, p1.a + jag * 0.45 + (p2.a - 0.5) * 0.2), thin = worn * (1.0 - 0.7 * inner), mend = smoothstep(0.5, 0.52, p2.a * 0.45 + p1.a * 0.55 + jag * 0.4 + (a.r - 0.5) * 0.3);
          c *= (1.0 + 0.055 * (a.r - 0.5) + 0.03 * (mend - 0.5)) * (1.0 + 0.1 * (g1.r - 0.5) + 0.1 * (b.g - 0.5)) * (1.0 + hk * (0.06 * hw.z + 0.13 * hs));
          vec4 m0 = sk(2.0, R2 * q * vec2(1.0, 1.1) + 0.9, 0.53, fw); float rel = (m1.b * 0.5 + m2.b * 0.3 + m0.b * 0.45) * (0.45 + 1.1 * smoothstep(0.35, 0.65, g1.b * 0.5 + g2.a * 0.2 + b.r * 0.3)); c *= clamp(1.0 + rel * (0.55 + 0.6 * thin) + f1.b * 0.13 + (g3.r - 0.5) * 0.05 * fine, 0.55, 1.3);
          c = mix(c, ${coat === 'grey' ? 'vec3(0.60, 0.54, 0.43), thin * 0.4' : 'vec3(0.74, 0.67, 0.56), thin * 0.28'});
          c = mix(c, vec3(0.74, 0.66, 0.47), 0.3 * (0.35 + thin) * smoothstep(0.1, 0.24, m1.b) * nearK);   // straws showing
          bump = (w.rg - 0.5) * 0.07 + (b.gb - 0.5) * 0.05 + (g1.ba - 0.5) * 0.05 + m1.rg * (0.13 + 0.16 * thin) + m0.rg * 0.13 + m2.rg * (0.07 + 0.08 * thin) + f1.rg * 0.05 + hk * (hw.xy * 0.2 + vec2(0.0, ht * 0.16));
          if (!flatF) {
            // a thin jagged crack here and there, more or less upright, for a part of the height
            { float lx = q.x / 6.3 + 0.31, li = floor(lx), h9 = h2(vec2(li, 7.0)), ox = (fract(lx) - 0.2 - 0.6 * h9) * 6.3 + (NZ(vec2(q.y * 0.17, h9)).r - 0.5) * 1.1 + (NZ(vec2(q.y * 0.83, h9 + 0.3)).g - 0.5) * 0.12 + (NZ(vec2(q.y * 4.3, h9 + 0.6)).b - 0.5) * 0.016, on = smoothstep(0.56, 0.66, NZ(vec2(q.y * 0.09 + h9, h9 + 0.17)).b) * step(h9, 0.4), wd = 0.0011 * on * (0.4 + 1.5 * d.r);
              c *= 1.0 - 0.34 * step(1e-4, wd) * (1.0 - smoothstep(wd, wd + 0.0015 + fw * 0.8, abs(ox))) * min(1.0, wd / (fw * 0.6 + 1e-4) + 0.1); }
            // the rain's runs from under the parapet and the roof's edge, long and thin, buff and grey, no two alike
            float fall = max(pTop - vWp.y, 0.0), len = 0.5 + 6.5 * pow(smoothstep(0.35, 0.8, NZ(vec2(q.x * 0.11, 0.31)).r), 1.5), run = NZ(vec2(q.x * 0.93, q.y * 0.03) + 0.63).r * 0.45 + NZ(vec2(q.x * 3.1, q.y * 0.05) + 0.2).g * 0.35 + NZ(vec2(q.x * 9.7, q.y * 0.11) + 0.7).b * 0.2;
            float wet = smoothstep(0.47, 0.6, run + jag * 0.5) * (1.0 - smoothstep(len * 0.3, len, fall)) * (1.0 - inner) * step(pTop, 60.0); c = mix(c, vec3(0.52, 0.46, 0.38), wet * 0.36);
            c = mix(c, vec3(0.42, 0.385, 0.33), (1.0 - smoothstep(0.05, 0.5, fall + (run - 0.5) * 1.1)) * 0.35 * (1.0 - inner) * step(pTop, 60.0));
            // the foot: splashes of mud, thick low down and single above; the wash rubbed off in ragged patches to the mud under it
            float up = vWp.y - pFoot, on = step(-0.5, up), hi = 0.35 + 0.5 * w.g, sp = smoothstep(0.0, 0.1, 0.62 - up / (hi + 0.35) + (p2.a - 0.5) * 1.3 + m1.b * 0.7 + jag) ;
            c = mix(c, vec3(0.555, 0.465, 0.365) * (1.0 + rel * 0.6), max(sp * 0.75, 0.55 * (1.0 - smoothstep(0.0, hi * 1.3, up))) * (0.16 + 0.26 * (1.0 - smoothstep(0.0, hi, up))) * (1.0 - inner * 0.6) * on);
            float lost = smoothstep(0.55, 0.58, p2.a + jag + 0.12 * (1.0 - smoothstep(0.0, 0.3, up))) * (1.0 - smoothstep(0.15, 0.6, up + (g2.r - 0.5) * 0.4)) * on; c = mix(c, vec3(0.54, 0.455, 0.36) * (1.0 + rel * 1.1), lost * 0.42 * (1.0 - 0.5 * inner)); bump += m1.rg * 0.15 * lost;
          } else if (N0.y > 0.6 && vWp.y > pFoot + 2.4 && vWp.y > pTop - 7.5 && pTop < 60.0) {
            // the tops of walls and roofs: the earth of the roof, not the walls' coat (the report: beams, mats, mud)
            c = vec3(0.56, 0.47, 0.335) * (0.94 + 0.12 * a.r) * clamp(1.0 + rel * 1.1, 0.5, 1.4); bump += m1.rg * 0.2;
          } else {
            // floors: swept and trodden smooth in the ways, grit and straw beside them, the wash worn through in ragged patches; crazed like any clay floor
            // (photographs of trodden yards: one even colour over metres, all the life in grit of 2 to 20 mm; no clouds)
            c /= (1.0 + 0.055 * (a.r - 0.5) + 0.03 * (mend - 0.5)) * (1.0 + 0.1 * (g1.r - 0.5) + 0.1 * (b.g - 0.5)) * (1.0 + hk * (0.06 * hw.z + 0.13 * hs));
            float way = smoothstep(0.42, 0.6, g1.a * 0.4 + a.r * 0.6 + jag); vec4 e9 = ggFree(ggE, GGB * q / 2.8, NZ(q * 0.027 + 0.71).r, 0.6); float ek = 1.0 - 0.75 * smoothstep(0.05, 0.25, fw), wr = smoothstep(0.4, 0.66, p1.a * 0.35 + g1.b * 0.65 + (e9.b - 0.5) * 0.5 * nearK);
            c *= mix(1.0, e9.b * 2.0, (0.6 + 0.3 * wr) * ek * (1.0 - 0.45 * way)) * (1.0 + 0.05 * (a.g - 0.5) + 0.03 * way); c = mix(c, c * vec3(0.95, 0.93, 0.905), 0.7 * wr);
            bump = (bump - hk * (hw.xy * 0.2 + vec2(0.0, ht * 0.16))) * 0.35 + (e9.rg * 2.0 - 1.0) * (0.45 + 0.5 * wr) * (1.0 - 0.45 * way) * GGB;
          }`;
// today's mud coat: one brown over metres, straw and grit in it, long thin rills from the cap's lip down, patches mended in another year with ragged edges; no clouds and no drawn cracks
export const mudGLSL = /* glsl */`
        { vec2 q = abs(vWn.y) > 0.6 ? vWp.xz : vec2(dot(vWp.xz, normalize(vec2(-vWn.z, vWn.x))), vWp.y); mat2 R2 = mat2(0.8, 0.6, -0.6, 0.8);
          vec4 a = NZ(q * 0.05), d = NZ(q * 1.3), m0 = sk(2.0, R2 * q + 0.9, 0.53, fw), g3 = NZ(q * 5.3 + 0.3); float jag = (g3.g - 0.5) * 0.05 + (d.b - 0.5) * 0.07;
          vec4 m1 = sk(2.0, q, 1.17, fw), m2 = sk(2.0, R2 * q + 0.37, 2.9, fw), p1 = sk(0.0, q * vec2(0.6, 1.0) + 2.1, 6.7, fw);
          float cap9 = smoothstep(0.2, 0.8, vWn.y + (g3.g - 0.5) * 0.35 + (d.b - 0.5) * 0.3); c = mix(vec3(0.515, 0.41, 0.315), vec3(0.66, 0.56, 0.46), cap9) * (0.96 + 0.08 * a.r);   // upright: a redder, darker brown; what lies under the sky bleaches to pale straw (photographs treasury/cm/23, 29)
          if (abs(vWn.y) < 0.5) c *= 1.0 - 0.2 * smoothstep(0.5, 0.74, NZ(vec2(q.x * 0.31, q.y * 0.017 + 0.3)).r * 0.4 + NZ(vec2(q.x * 1.3, q.y * 0.04)).g * 0.35 + NZ(vec2(q.x * 5.1, q.y * 0.07)).b * 0.25);   // the rain's grey runs
          float crk = 0.0; c = mix(c, c * vec3(0.93, 0.9, 0.86), smoothstep(0.5, 0.62, p1.a + jag * 0.5)); c *= 1.0 + 0.08 * (NZ(q * vec2(0.37, 0.29) + 0.4).r - 0.5) + 0.1 * (d.g - 0.5) * nearK;
          c *= clamp(1.0 + (m1.b * 0.5 + m2.b * 0.35 + m0.b * 0.4) * (1.0 + 0.9 * cap9) + (g3.r - 0.5) * 0.08 * nearK, 0.5, 1.35); c = mix(c, vec3(0.85, 0.74, 0.5), 0.35 * smoothstep(0.1, 0.24, m1.b) * nearK);
          bump = (m1.rg * 0.24 + m2.rg * 0.16 + m0.rg * 0.16) * (1.0 + cap9) + (vec2(d.g, d.b) - 0.5) * 0.1 * nearK; }`;
export const meta = {
  id: 'persepolis-site/plaster-skin', name: { fa: 'اندود گلی دیوارها', en: 'The walls\' coats of earth' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#contrast-by-size'],
};
export async function build(ctx = {}) { const { Mesh, BoxGeometry } = await import('three'), { gateGroundMaterial } = await import('./gate-ground.js'); return new Mesh(new BoxGeometry(5, 3, 0.8).translate(0, 1.5, 0), gateGroundMaterial(ctx.era === 'complete' ? 'plaster' : 'mud', { foot: 0, top: 3 })); }
