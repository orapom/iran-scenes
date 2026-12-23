// Daylight in a columned hall as built (complete state), for any palace: what every doorway and window sends in, dimmed behind the columns on its way, worked out once when the hall is first drawn on a coarse grid of
// the room and kept as two small 3D textures: at each place the light arriving from the six sides (an ambient cube). So a shaft is bright toward the openings and dark away from them, its flutes read by the side the
// light comes from, and the light dies away inward from the doors. The Apadana's hall has the same with its own numbers (apadana-light.js); door-light.js puts it into the shared shader.
import { Data3DTexture, HalfFloatType, RGBAFormat, LinearFilter, DataUtils } from 'three';

const NH = 8;
// hall: { u, v half inside, h ceiling, cols: [[u, v]], r: a shaft's radius }; open: [ax 'u' | 'v', c along the wall, side -1 | 1, width, sill, top, share of the open sky it sees (1: the open air; less: a portico before it)]
export function hallCube({ u: U, v: V, h: H, cols, r: R, n: N = 40 }, open) {
  const S = []; for (const [ax, c, s, w, y0, y1, k = 1] of open) { const nh = w > 3 ? 3 : 1, nv = y1 - y0 > 5 ? 3 : 1; for (let i = 0; i < nh; i++) for (let j = 0; j < nv; j++) { const a = c + w * ((i + 0.5) / nh - 0.5), y = y0 + (y1 - y0) * (j + 0.5) / nv, A = k * w * (y1 - y0) / nh / nv; S.push(ax === 'u' ? [a, s * V, y, 0, -s, A] : [s * U, a, y, -s, 0, A]); } }
  const a = new Uint16Array(N * N * NH * 4), b = new Uint16Array(N * N * NH * 4), acc = new Float64Array(NH * 6), f = DataUtils.toHalfFloat;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = ((i + 0.5) / N * 2 - 1) * U, v = ((j + 0.5) / N * 2 - 1) * V; acc.fill(0);
    for (const [su, sv, sy, nu, nv, A] of S) { const du = su - u, dv = sv - v, d2 = du * du + dv * dv, dl = Math.sqrt(d2) || 1e-3, cs = -(du * nu + dv * nv) / dl; if (cs <= 0.02 || A * cs / (d2 + 1.5) < 2e-4) continue;
      let vis = 1; for (const [cu, cv] of cols) { const wu = cu - u, wv = cv - v, t = (wu * du + wv * dv) / dl; if (t < R * 0.9 || t > dl) continue; const p = Math.abs(wu * dv - wv * du) / dl; if (p < R * 1.7) vis *= 0.1 + 0.9 * Math.max(0, (p - R * 0.6) / (R * 1.1)); } if (vis < 0.004) continue;
      for (let k = 0; k < NH; k++) { const dy = sy - (k + 0.5) / NH * H, r2 = d2 + dy * dy + 1.5, r = Math.sqrt(r2), c0 = cs * dl / r, E = vis * A * c0 * Math.sqrt(c0) / r2, x = du / r, y = dv / r, z = dy / r, q = k * 6;
        acc[q] += E * Math.max(x, 0); acc[q + 1] += E * Math.max(-x, 0); acc[q + 2] += E * Math.max(y, 0); acc[q + 3] += E * Math.max(-y, 0); acc[q + 4] += E * Math.max(z, 0); acc[q + 5] += E * Math.max(-z, 0); } }
    for (let k = 0; k < NH; k++) { const o = (k * N * N + j * N + i) * 4, q = k * 6, m = (acc[q] + acc[q + 1] + acc[q + 2] + acc[q + 3]) * 0.14;   // thrown back by floor and walls: a little from every side, most from below
      a[o] = f(acc[q] + m); a[o + 1] = f(acc[q + 1] + m); a[o + 2] = f(acc[q + 2] + m); a[o + 3] = f(acc[q + 3] + m); b[o] = f(acc[q + 4] + m * 0.7); b[o + 1] = f(acc[q + 5] + m * 1.6); b[o + 3] = f(1); } }
  const mk = (d) => { const t = new Data3DTexture(d, N, N, NH); t.format = RGBAFormat; t.type = HalfFloatType; t.minFilter = t.magFilter = LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
  return [mk(a), mk(b)];
}
// the two textures as uniforms, made when a shader first asks for them
export function cubeUniforms(hall, open) { let T = null; const get = () => (T ??= hallCube(hall, open)); return { dlA: { get value() { return get()[0]; }, set value(x) {} }, dlB: { get value() { return get()[1]; }, set value(x) {} } }; }
export const meta = {
  id: 'persepolis-site/hall-cube', name: { fa: 'روشنایی روز در تالار ستون‌دار', en: 'Daylight in a columned hall' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#the-worst-faults-of-the-third-review-23-december-2026'],
};
