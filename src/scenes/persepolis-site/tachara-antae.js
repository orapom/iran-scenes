// The two great monoliths at the front corners of the portico (part 4): 7.52 m high, 1.5 m wide, 1.03 m deep (the report's profile).
// Their portico sides are cut back in steps from 5.93 m up, the bed of the lost wooden beams and roof edge: the evidence for the
// roof as built (tachara-hall.js). Three framed panels on the inner face carry texts: the uppermost of the western one is cut (tachara-texts.js), the others are plain until they are read sign by sign.
// Today their backs and outer edges are ragged; the west one whole, the east one's upper block set back on.
import { TA, yF } from './tachara-plan.js';
import { vn } from './tachara-geo.js';

const STEP = [[0.35, 0.41], [0.283, 0.38], [0.19, 0.315], [0.175, 0.284], [0.18, 0.255], [0.188, 0.225], [0.225, 0.194]];   // [height, what is left from the south face]
export function antae(b, era, far) {
  const C = era === 'complete', v1 = TA.s, v0 = v1 - 1.03, H = 7.52, bed = 0.26;
  for (const k of [-1, 1]) {
    const u0 = TA.hu, u1 = TA.hu + TA.wall, id = 0.35 + 0.1 * k, y = (h) => yF + h, n = far ? 2 : 26;
    const rag = (h, a) => (C ? 0 : (vn(h * 1.9 + k * 7, a * 3, 3) - 0.55) * (a > 1.5 ? 0.15 : 0.035) + (vn(h * 7, a * 7 + k, 5) - 0.5) * (a > 1.5 ? 0.05 : 0.018));
    const hh = C ? H : k < 0 ? H : H - 0.03, topc = (u) => (C ? 0 : (u - u0 < 0.5 && k > 0 ? 0.1 : 0) + 0.04 * vn(u * 4, k, 8));   // the top's small steps
    // the south face, the outer side, the back
    const S = (u, h) => [k * u, y(h), v1];
    b.grid((s, t) => S(u0 + bed + (u1 + rag(hh * t, 1) - u0 - bed) * s, Math.min(hh * t, hh - (t === 1 ? topc(u0 + (u1 - u0) * s) : 0))), far ? 1 : 6, n, [0, 0, 1], id, 0);
    b.grid((s, t) => S(u0 + bed * s, TA.beam * t), 1, 4, [0, 0, 1], id, 0);
    b.grid((s, t) => { const e = Math.min(1, Math.min(s, 1 - s) * 5); return [k * (u1 + rag(hh * t, s < 0.5 ? 1 + (1 - s) * 0 : 1) - (C ? 0 : e * 0.03 * vn(s * 5, t * 30, k))), y(hh * t - (t === 1 ? topc(u1) : 0)), v1 + (v0 - rag(hh * t, 2) - v1) * s]; }, far ? 1 : 4, n, [k, 0, 0], id, 0);
    b.grid((s, t) => [k * (u0 + bed + (u1 + rag(hh * t, 1) - u0 - bed) * s), y(hh * t - (t === 1 ? topc(u0 + (u1 - u0) * s) : 0)), v0 - rag(hh * t, 2) + (C ? 0 : 0.05 * vn(s * 6, t * 34, k + 2))], far ? 1 : 5, n, [0, 0, -1], id, 1);
    b.grid((s, t) => [k * (u0 + bed * s), y(TA.beam * t), v0 - rag(TA.beam * t, 2)], 1, far ? 1 : 12, [0, 0, -1], id, 1);
    // the inner face up to the beams, with its three panels; over them the beds stepping back
    b.grid((s, t) => [k * u0, y(TA.beam * t), v0 - rag(TA.beam * t, 2) * (1 - s) + 1.03 * s], 1, far ? 1 : 12, [-k, 0, 0], id, 0);
    if (!far) { let p = TA.beam - 0.17; for (const ph of [0.595, 0.58, 0.54]) { const a = v0 + 0.035, c = v1 - 0.035, e = 0.008, w = 0.014, x = k > 0 ? [u0 - e, u0] : [-u0, -u0 + e];
      for (const [d0, d1, h0, h1] of [[a, c, p - w, p], [a, c, p - ph, p - ph + w], [a, a + w, p - ph, p], [c - w, c, p - ph, p]]) b.box(x[0], x[1], y(h0), y(h1), d0, d1, { id }); p -= ph + 0.08; } }
    let h = TA.beam, prev = 1.03;
    for (const [dh, left] of STEP) { const f = C ? 0 : 2 * 0, z = v1 - left; b.q([k * u0, y(h), v1 - prev], [k * (u0 + bed), y(h), v1 - prev], [k * (u0 + bed), y(h), z], [k * u0, y(h), z], [0, 1, 0], id, 1);
      b.q([k * u0, y(h), z], [k * (u0 + bed), y(h), z], [k * (u0 + bed), y(h + dh), z], [k * u0, y(h + dh), z], [0, 0, -1], id, 1); b.q([k * u0, y(h), z], [k * u0, y(h + dh), z], [k * u0, y(h + dh), v1], [k * u0, y(h), v1], [-k, 0, 0], id, 0);
      b.q([k * u0, y(h), v1], [k * (u0 + bed), y(h), v1], [k * (u0 + bed), y(h + dh), v1], [k * u0, y(h + dh), v1], [0, 0, 1], id, f); b.q([k * (u0 + bed), y(h), v0], [k * (u0 + bed), y(h + dh), v0], [k * (u0 + bed), y(h + dh), z], [k * (u0 + bed), y(h), z], [-k, 0, 0], id, 1); h += dh; prev = left; }
    b.q([k * u0, y(h), v1 - prev], [k * (u0 + bed), y(h), v1 - prev], [k * (u0 + bed), y(h), v1], [k * u0, y(h), v1], [0, 1, 0], id, 1);
    b.grid((s, t) => [k * (u0 + bed + (u1 + rag(hh, 1) - u0 - bed) * s), y(hh - topc(u0 + (u1 - u0) * s)), v1 + (v0 - rag(hh, 2) - v1) * t], far ? 1 : 6, far ? 1 : 3, [0, 1, 0], id, 1);
    // the base course it stands on
    if (!C) b.rock(k > 0 ? u0 + 0.02 : -u1 - 0.12, k > 0 ? u1 + 0.12 : -u0 - 0.02, yF - 0.06, yF + 0.06, v0 - 0.35, v1 - 0.02, { id: 0.6, fin: 1, amp: 0.02, wear: 0.02, seed: k });
  }
}
