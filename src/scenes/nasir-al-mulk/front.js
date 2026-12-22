// The front of the Nasir al-Mulk courtyard, shared by its four sides (r14, r17, r20, r22, r23, r38; the elevation in p02):
// a row of pointed openings between piers; each pier a strip of tile between cut-brick fillets over a carved stone dado,
// each opening edged in brick, a framed spandrel over it; along the top a cobalt band, then plain brick and a coping.
// Built in a local frame (u along the front, y up, v into the building; arch.js frameMatrix), as pieces for Parts.
import { bayGeo, box, Parts, frameMatrix } from './arch.js';
import * as brick from './mat/brick.js';
import * as panel from './panel.js';
import * as frieze from './mat/frieze.js';
import * as stone from './mat/stone.js';
import { ropeArch, ropeRun } from './ribbon.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/front', name: { fa: 'نمای رو به حیاط (سازندهٔ مشترک)', en: 'Courtyard front (shared builder)' }, kind: 'building-part',
  place: 'nasir-al-mulk', made: 'code', size: { w: 12.4, d: 1.35, h: 6.2 }, sources: ['NOTES.md#fronts', 'SOURCES.md r14 r17 r22 r38 p02'], budget: { tris: 3000 },
};
export const Y0 = SITE.CY.y;                                  // the court's level
const DADO = 0.68;                                            // the dado's top (1.03 m over the court)

// one storey: bays [{ u0, u1, a: { w, spring, crown } | null }], from y0 to y1, T thick; the tiled zone from t0 to t1
export function storey(P, bays, { y0 = Y0, y1, T, t0 = DADO, t1, dado = true, sill = null }) {
  const mB = brick.build(), mS = stone.build(), piers = [], strips = [];
  for (const [i, { u0, u1, a: q }] of bays.entries()) {
    const uc = (u0 + u1) / 2, a = q && { u: q.u ?? uc, w: q.w, spring: q.spring, crown: q.crown };
    if (a) {
      // the wall: its jambs from the floor (or the sill), the arch cut through
      if (!q.hood) P.add(mB, bayGeo(u0, u1, y0, y1, T, a));
      else {   // before a muqarnas niche: a thin front, the piers' mass on both sides of the hood
        P.add(mB, bayGeo(u0, u1, y0, y1, 0.1, a)); for (const [p, r] of [[u0, a.u - a.w / 2 - 0.1], [a.u + a.w / 2 + 0.1, u1]]) if (r - p > 0.02) P.add(mB, box(r - p, y1 - y0, T - 0.1, (p + r) / 2, y0, 0.1 + (T - 0.1) / 2));
      }
      if (sill !== null) P.add(mB, box(a.w, sill - y0, T, a.u, y0, T / 2));
      // the grounds alternate (r14); over the low doors, where the panel is tall, bold gold scrolls (r38)
      if (t1 - a.crown > 1.2) panel.greatSpandrel(P, a, a.w / 2 + 0.16, Math.max(t0, a.spring - 0.25), t1 - 0.12, 1.1); else panel.spandrel(P, a, a.w / 2 + 0.16, Math.max(t0, a.spring - 0.25), t1 - 0.12, i % 2 ? 'gold' : 'lav');
      ropeArch(P, a, { y0 });                 // the rope of cut bricks round the opening
      for (const [e, s] of [[u0, 1], [u1, -1]]) {
        const j = a.u - s * (a.w / 2 + 0.13), w = Math.abs(j - e) - 0.03; if (w < 0.05) continue;
        strips.push([Math.min(e, e + s * w), Math.max(e, e + s * w)]);
        ropeRun(P, e + s * (w + 0.04), t0, e + s * (w + 0.04), t1 - 0.1, { b: 0.065, t: 0.055 });
        if (dado) piers.push([Math.min(e, j) - 0.01, Math.max(e, j) + 0.01]);
      }
    } else { P.add(mB, box(u1 - u0, y1 - y0, T, uc, y0, T / 2)); panel.strip(P, uc, u1 - u0 - 0.06, t0, t1 - 0.12); if (dado) piers.push([u0, u1]); }
  }
  // (two halves on either side of a bay's edge are one strip)
  strips.sort((p, q) => p[0] - q[0]); const run = []; for (const p of strips) { const l = run[run.length - 1]; if (l && p[0] - l[1] < 0.03) l[1] = p[1]; else run.push([...p]); }
  for (const [p, q] of run) panel.strip(P, (p + q) / 2, q - p - 0.02, t0, t1 - 0.12);
  // the carved feet of the piers: the two halves on either side of a bay's edge are one block
  piers.sort((p, q) => p[0] - q[0]); const feet = []; for (const p of piers) { const l = feet[feet.length - 1]; if (l && p[0] - l[1] < 0.03) l[1] = p[1]; else feet.push([...p]); }
  for (const [p, q] of feet) if (q - p > 0.3 && q - p < 1.6) panel.dado(P, q - p, y0, t0, (p + q) / 2); else P.add(mS, box(q - p, t0 - y0, 0.09, (p + q) / 2, y0, -0.045));
  const A = bays[0].u0, B = bays[bays.length - 1].u1;
  ropeRun(P, A, t1 - 0.06, B, t1 - 0.06, { b: 0.09, t: 0.06 });
}
// the band and the brick over it, up to the coping at yTop
// text: [{ name, u0, u1 }], the stretches whose inscription has been read (tex/facade.js); the rest of the band is plain
export function crownBand(P, u0, u1, y, yTop, T = 0.5, text = []) {
  const c = (u0 + u1) / 2, L = u1 - u0, mB = brick.build();
  let a = u0; for (const q of [...text, { u0: u1, u1 }]) { if (q.u0 - a > 0.02) P.add(frieze.build(), box(q.u0 - a, 0.66, 0.05, (a + q.u0) / 2, y, -0.025)); if (q.name) panel.inscription(P, q.name, q.u0, q.u1, y); a = q.u1; }
  P.add(mB, box(L, yTop - y - 0.66, T, c, y + 0.66, T / 2), box(L, 0.07, 0.07, c, y + 0.66, -0.035), box(L + 0.06, 0.1, T + 0.24, c, yTop, T / 2 - 0.05));
}
// a run of box pilasters or walls placed in the front's frame, then moved to the world
export function place(P, name, M) { const g = P.build(name); g.children.forEach((m) => m.geometry.applyMatrix4(M)); return g; }

// standalone: three bays of the front
export function build() {
  const P = new Parts(), a = { w: 3.2, spring: 2.76, crown: 4.42 };
  storey(P, [0, 1, 2].map((k) => ({ u0: k * 4.125, u1: (k + 1) * 4.125, a })), { y1: SITE.RANGE_H, T: 1.35, t1: SITE.TILE_TOP });
  crownBand(P, 0, 12.375, SITE.TILE_TOP, SITE.RANGE_H + 0.35);
  return place(P, 'front', frameMatrix(0, 0, [0, -1]));
}
