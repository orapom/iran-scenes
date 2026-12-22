// The gate's front, set in the angle between the great gate tower and the curtain: a framed bay of cut brick. Below, the
// arched way in with its moulded pointed hood and a round tile medallion over it; above, two tall windows under a
// shallow pointed hood with a small pediment, between slim pilasters, under a dentilled cornice.
// The medallion is a plain blue and white roundel: its real drawing is not legible in the photos, so nothing is written.
import { Vector3 } from 'three';
import { CELL } from './textures.js';
import { G0, H } from './plan.js';
import { setF, quadF } from './panel.js';

import { Geo } from './geo.js';
import { make as makeShell } from './shell.js';
import { show, random } from './part.js';

export const meta = {
  id: 'falak-ol-aflak/gate', name: { fa: 'سردر دروازه', en: 'Gate front' }, kind: 'building-part', place: 'falak-ol-aflak', made: 'code',
  size: { w: 4.4, d: 0.5, h: 10.8 }, sources: ['NOTES.md#the-gate'], budget: { tris: 900 },
};
export function make({ brick, open, dark, F, c, top = 6.2 }) {
  setF(brick, F); const T = 4, g = G0 + H.gate;
  const flip = Math.sign(-F.r[1] * F.n[0] + F.r[0] * F.n[1]) < 0;
  const box = (u0, u1, y0, y1, d, k = 1) => {
    const col = (s) => [k * s, k * s * 0.985, k * s * 0.96], uv = (q) => q.map((p) => [(p[0] + p[2]) / T, p[1] / T]);
    const q = (a, b, e, f, n, s) => quadF(brick, F, a, b, e, f, n, uv([a, b, e, f]), col(s));
    q([u0, y0, d], [u1, y0, d], [u1, y1, d], [u0, y1, d], [0, 0, 1], 1);
    q([u0, y0, 0], [u0, y0, d], [u0, y1, d], [u0, y1, 0], [-1, 0, 0], 0.85); q([u1, y0, d], [u1, y0, 0], [u1, y1, 0], [u1, y1, d], [1, 0, 0], 0.85);
    q([u0, y1, d], [u1, y1, d], [u1, y1, 0], [u0, y1, 0], [0, 1, 0], 1.08); q([u0, y0, 0], [u1, y0, 0], [u1, y0, d], [u0, y0, d], [0, -1, 0], 0.5);
  };
  // a moulding that follows an arch: hw half its width, y0 the springing, rise, th the band's width
  const arch = (cu, hw, y0, rise, th, d, k = 1.05, pt = 1.5) => {
    const N = 14, P = (t, o) => [cu + t * (hw + o), y0 + (rise + o) * (1 - Math.pow(Math.abs(t), pt))]; setF(brick, F);
    for (let i = 0; i < N; i++) {
      const t0 = -1 + 2 * i / N, t1 = -1 + 2 * (i + 1) / N, a = P(t0, 0), b = P(t1, 0), e = P(t1, th), f = P(t0, th), uv = (q) => q.map((p) => [(p[0] + p[2]) / T, p[1] / T]), cl = [k, k * 0.985, k * 0.96], nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny);
      for (const [q, n, s] of [[[[...a, d], [...b, d], [...e, d], [...f, d]], [0, 0, 1], 1], [[[...a, 0], [...b, 0], [...b, d], [...a, d]], [-nx / l, -ny / l, 0], 0.5], [[[...f, d], [...e, d], [...e, 0], [...f, 0]], [nx / l, ny / l, 0], 1.08]]) quadF(brick, F, ...q, n, uv(q), cl.map((v) => v * s));
    }
  };
  const L = c - 2.25, R = Math.min(F.len, c + 2.25), t = G0 + top - 1.15;
  box(L, L + 0.42, g, t - 0.1, 0.2); box(R - 0.42, R, g, t - 0.1, 0.2);                             // the pilasters
  box(L - 0.05, R + 0.05, t - 0.16, t + 0.02, 0.34, 1.08); box(L, R, t - 0.62, t - 0.48, 0.28, 1.05);   // the cornice and the string under it
  for (let u = L + 0.1; u < R - 0.15; u += 0.27) box(u, u + 0.14, t - 0.34, t - 0.16, 0.27, 1.02);      // dentils
  box(L + 0.42, R - 0.42, G0 - 1.02 + 1.45, G0 + 0.62, 0.24, 1.08);                                  // the sill of the windows
  box(c - 0.14, c + 0.14, G0 + 0.62, G0 + 3.4, 0.2); box(c - 1.36, c - 1.18, G0 + 0.62, G0 + 3.4, 0.2); box(c + 1.18, c + 1.36, G0 + 0.62, G0 + 3.4, 0.2);
  box(c - 1.45, c + 1.45, G0 + 3.4, G0 + 3.55, 0.26, 1.06); arch(c, 1.1, G0 + 3.62, 0.62, 0.14, 0.2);
  // the hood of the way in, its jambs, the moulding under the windows
  box(c - 1.72, c - 1.3, g, G0 - 2.45, 0.24); box(c + 1.3, c + 1.72, g, G0 - 2.45, 0.24);
  box(c - 1.85, c - 1.22, G0 - 2.45, G0 - 2.25, 0.32, 1.08); box(c + 1.22, c + 1.85, G0 - 2.45, G0 - 2.25, 0.32, 1.08);
  arch(c, 1.3, G0 - 2.3, 1.0, 0.3, 0.28); arch(c, 1.72, G0 - 2.25, 2.15, 0.16, 0.22);
  box(c - 1.95, c + 1.95, G0 - 0.12, G0 + 0.06, 0.26, 1.06);
  const pad = 2 / 512, dec = (u, y, w, h, cell, z) => { setF(open, F, z); const a = (cell % 4) / 4 + pad, b = 1 - (Math.floor(cell / 4) + 1) / 2 + pad, W = 0.25 - 2 * pad, Hh = 0.5 - 2 * pad; quadF(open, F, [u - w / 2, y - h / 2, 0], [u + w / 2, y - h / 2, 0], [u + w / 2, y + h / 2, 0], [u - w / 2, y + h / 2, 0], [0, 0, 1], flip ? [[a + W, b], [a, b], [a, b + Hh], [a + W, b + Hh]] : [[a, b], [a + W, b], [a + W, b + Hh], [a, b + Hh]], [1, 1, 1]); };
  dec(c - 0.66, G0 + 2.0, 1.02, 2.7, CELL.tall, 0.04); dec(c + 0.66, G0 + 2.0, 1.02, 2.7, CELL.tall, 0.04);
  // the medallion: a white ring round a blue field, with a pale star
  setF(dark, F, 0.1); const disc = (r0, r1, col) => { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832, b = (i + 1) / 20 * 6.2832, P = (r, q) => [c + Math.cos(q) * r, G0 - 0.86 + Math.sin(q) * r, r0 ? 0.02 : 0]; quadF(dark, F, P(r0, a), P(r1, a), P(r1, b), P(r0, b), [0, 0, 1], [[0, 0], [0, 0], [0, 0], [0, 0]], col); } };
  disc(0, 0.36, [0.16, 0.33, 0.5]); disc(0.3, 0.4, [0.85, 0.85, 0.8]); disc(0.08, 0.16, [0.8, 0.82, 0.8]);
}
// alone, for the part viewer
export function build() { const w = makeShell({ noise: () => 0.5, rnd: random() }), g = { brick: new Geo(), open: new Geo(), dark: new Geo() }; make({ ...g, F: w.gate.F, c: w.gate.c }); return show(g); }
