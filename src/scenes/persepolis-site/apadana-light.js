// The daylight inside the Apadana's hall as built (the complete state), fix pass 1: what each doorway and window sends
// in, dimmed behind the 36 columns, worked out once when the hall is first drawn (~50 ms) on a coarse grid of the room
// and kept as two small 3D textures: at each place the light arriving from the six sides (±u, ±v, up, down; an ambient
// cube). So a shaft is bright toward the openings and dark away from them, and the floor carries the columns' soft
// shade. The sun's own beams, with the columns' sharp shadows, are worked out per pixel (apadana-stone.js, arCols).
// Apadana frame (apadana-plan.js); h over the floor.
import { Data3DTexture, HalfFloatType, RGBAFormat, LinearFilter, DataUtils } from 'three';
import { DAY_GLSL } from './stone.js';
import { APA, LINES, DOOR_SPEC, WIN_SPEC } from './apadana-plan.js';

const N = 44, NH = 8, H = 19.2, R = 0.8;
let TEX = null;
export function hallLight() {
  if (TEX) return TEX;
  const hi = APA.half, S = [];   // the light's sources: points on the openings' inner faces, their area and inward axis
  for (const [side, c, w, top, sill = 0] of [...DOOR_SPEC, ...WIN_SPEC]) {
    if (side === 's') continue;   // the storerooms are dark, the south side has niches only
    const nh = w > 3 ? 3 : 1, nv = top - sill > 6 ? 3 : 1;
    for (let i = 0; i < nh; i++) for (let j = 0; j < nv; j++) {
      const a = c + w * ((i + 0.5) / nh - 0.5), h = sill + (top - sill) * (j + 0.5) / nv, A = w * (top - sill) / nh / nv;
      S.push(side === 'n' ? [a, -hi, h, 0, 1, A] : side === 'e' ? [hi, a, h, -1, 0, A] : [-hi, a, h, 1, 0, A]);
    }
  }
  const a = new Uint16Array(N * N * NH * 4), b = new Uint16Array(N * N * NH * 4), acc = new Float64Array(NH * 6);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = ((i + 0.5) / N - 0.5) * APA.hall, v = ((j + 0.5) / N - 0.5) * APA.hall; acc.fill(0);
    for (const [su, sv, sh, nu, nv, A] of S) {
      const du = su - u, dv = sv - v, d2 = du * du + dv * dv, dl = Math.sqrt(d2) || 1e-3, cs = -(du * nu + dv * nv) / dl; if (cs <= 0.02) continue;
      // the columns between: the shade of each by how near the ray passes its axis
      let vis = 1;
      for (const cu of LINES) for (const cv of LINES) {
        const wu = cu - u, wv = cv - v, t = (wu * du + wv * dv) / dl; if (t < 0.2 || t > dl) continue;
        const p = Math.abs(wu * dv - wv * du) / dl; if (p < 1.15) vis *= 0.06 + 0.94 * Math.max(0, (p - 0.45) / 0.7);
      }
      if (vis < 0.004) continue;
      for (let k = 0; k < NH; k++) {
        const dh = sh - (k + 0.5) / NH * H, r2 = d2 + dh * dh + 1.5, r = Math.sqrt(r2), c0 = cs * dl / r, E = vis * A * c0 * Math.sqrt(c0) / r2;   // the deep reveals narrow the beam
        const x = du / r, y = dv / r, z = dh / r, q = k * 6;
        acc[q] += E * Math.max(x, 0); acc[q + 1] += E * Math.max(-x, 0); acc[q + 2] += E * Math.max(y, 0); acc[q + 3] += E * Math.max(-y, 0); acc[q + 4] += E * Math.max(z, 0); acc[q + 5] += E * Math.max(-z, 0);
      }
    }
    for (let k = 0; k < NH; k++) { const o = (k * N * N + j * N + i) * 4, q = k * 6, f = DataUtils.toHalfFloat;
      // the light thrown back by the floor and the walls: a little of everything arriving, from every side, most from below
      const m = (acc[q] + acc[q + 1] + acc[q + 2] + acc[q + 3]) * 0.12;
      a[o] = f(acc[q] + m); a[o + 1] = f(acc[q + 1] + m); a[o + 2] = f(acc[q + 2] + m); a[o + 3] = f(acc[q + 3] + m); b[o] = f(acc[q + 4] + m * 0.7); b[o + 1] = f(acc[q + 5] + m * 1.6 + 0.02); b[o + 3] = f(1); }
  }
  const mk = (d) => { const t = new Data3DTexture(d, N, N, NH); t.format = RGBAFormat; t.type = HalfFloatType; t.minFilter = t.magFilter = LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
  return (TEX = { hA: { value: mk(a) }, hB: { value: mk(b) } });
}
export const HALL_LIGHT_GLSL = /* glsl */`
  ${DAY_GLSL}
  uniform highp sampler3D hA; uniform highp sampler3D hB;
  // p, n in the Apadana frame (u, h, v)
  float hallCube(vec3 p, vec3 n) {
    vec3 q = vec3(p.x / ${APA.hall.toFixed(2)} + 0.5, p.z / ${APA.hall.toFixed(2)} + 0.5, p.y / ${H.toFixed(2)}); vec4 a = texture(hA, q) * sideW, b = texture(hB, q); vec3 n2 = n * n;
    float e = n2.x * (n.x > 0.0 ? a.x : a.y) + n2.z * (n.z > 0.0 ? a.z : a.w) + n2.y * (n.y > 0.0 ? b.x : b.y);
    // a column's foot: the floor and the plinths close round it lie in its own shade
    vec2 c = abs(fract(p.xz / ${APA.step.toFixed(2)}) - 0.5) * ${APA.step.toFixed(2)};
    if (n.y > 0.6 && p.y < 2.0) e *= 1.0 - 0.45 * (1.0 - smoothstep(1.2, 2.6, length(c)));
    return e;
  }
`;
