// The entrance portal of the Nasir al-Mulk Mosque on the alley (r30, r31): a tiled screen 7 m wide and 7.2 m high. In the middle a recess 2.5 m wide under a
// low, round-shouldered pointed arch with deep muqarnas; in it the pale stone frame of the doorway: a level lintel, a blind pointed arch
// over it edged with a twisted rope, carved leaves in its corners; over that a row of small panels, among them a tablet of verses (not read:
// blank). On each side, between ribs of cut brick, a strip of cartouches, a bay with a deep mosaic niche over a stone seat, a square and a tall arched
// panel, and a paler strip. Along the top the Fatiha (NOTES.md#inscriptions). Heights and widths measured on r30 (NOTES.md#entrance). Local frame: u
// across, y up, v from the alley inward.
import { Group, Matrix4, TubeGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { archPts, bayGeo, box, Parts } from './arch.js';
import { crownBand, place, Y0 } from './front.js';
import { ropeArch, ropeRun } from './ribbon.js';
import * as muqarnas from './muqarnas.js';
import * as panel from './panel.js';
import * as brick from './mat/brick.js';
import * as stone from './mat/stone.js';
import * as carved from './mat/carved.js';
import { upperPanel, wreathSquare, goldSpandrel, blueSpandrel, diamondTex, smallPanel } from './tex/portal-panels.js';
import { HOODS, SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/portal', name: { fa: 'سردر ورودی', en: 'Entrance portal' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 7, d: 1.9, h: 7.2 }, sources: ['SOURCES.md r30 r31', 'NOTES.md#entrance'], budget: { tris: 16000, textures: '12 panels' },
};
export const DOOR = { w: 1.42, h: 1.95 };             // the doorway in the stone frame: its width, its lintel's height
const HEAD = 6.12;                                   // the inscription band's foot

export function build(ctx = {}, { M = new Matrix4() } = {}) {
  const E = SITE.ENTRY, A = HOODS.portal, P = new Parts(), g = new Group(), T = A.d, w2 = E.w / 2, o2 = A.w / 2, mB = brick.build(), mS = stone.build(), a = { u: 0, w: A.w, spring: A.spring, crown: A.crown };
  // ---- the wall: thin before the hood, piers behind on both sides
  P.add(mB, bayGeo(-o2 - 0.62, o2 + 0.62, Y0, HEAD + 0.02, 0.1, a)); ropeArch(P, a, { y0: 0.92, b: 0.11, t: 0.09 });
  const sp = [A.spring - 0.35, HEAD - 0.1], hw = o2 + 0.12; panel.picture(P, 'portal-spandrel', () => goldSpandrel({ ...a }, hw, ...sp), bayGeo(-hw, hw, ...sp, 0.03, { ...a, w: a.w + 0.1, crown: a.crown + 0.06 }, 20).translate(0, 0, -0.03), 0, hw, sp[0], sp[1] - sp[0], { mirror: true });
  for (const s of [-1, 1]) {
    P.add(mB, box(0.1, A.spring - Y0, T, s * (o2 + 0.06), Y0, T / 2), box(0.5, HEAD + 0.02 - Y0, T, s * (o2 + 0.36), Y0, T / 2));
    // ---- the side: strip, rib, bay, rib, strip, rib
    const c = s * 2.38, W = 0.86, lo = { u: c, w: 0.72, spring: 2.02, crown: 2.44 }, hi = { u: c, w: 0.72, spring: 5.36, crown: 5.72 }, L = c - W / 2 - 0.06, R = c + W / 2 + 0.06, out = s * w2, [l, r] = [Math.min(s * (o2 + 0.6), out), Math.max(s * (o2 + 0.6), out)];
    P.add(mB, bayGeo(L, R, Y0, 2.66, 0.5, lo), box(R - L, HEAD - 2.66, 0.5, c, 2.66, 0.33), bayGeo(L, R, 3.86, HEAD + 0.02, 0.08, hi), box(r - l, HEAD + 0.02 - Y0, T - 0.5, (l + r) / 2, Y0, 0.5 + (T - 0.5) / 2)); for (const [p, q] of [[l, L], [R, r]]) P.add(mB, box(q - p, HEAD + 0.02 - Y0, 0.5, (p + q) / 2, Y0, 0.25));
    P.add(mB, box(R - L, 0.25, 0.08, c, 2.66, 0.04), box(R - L, 0.18, 0.08, c, 3.72, 0.04), box(R - L, 1.2, 0.08, c, 2.6, 0.05));
    // the low niche: a stone back and seat, over it three splayed faces of diamond mosaic
    P.add(mS, box(0.72, 0.17 - Y0, 0.5, c, Y0, 0.25), box(0.72, 0.78, 0.05, c, 0.17, 0.42)); ropeArch(P, lo, { y0: 0.92, b: 0.08, t: 0.07 });
    for (const [ang, wd, x, v] of [[0, 0.42, 0, 0.42], [1, 0.4, 0.28, 0.24], [-1, 0.4, -0.28, 0.24]]) panel.picture(P, 'portal-diamond', diamondTex, box(wd, 1.6, 0.03, 0, 0.9, 0), 0, 0.32, 0.9, 0.4, { sky: 0.6, M: new Matrix4().makeRotationY(ang * 1.12).setPosition(c + x, 0, v) });
    const small = (q, y0, y1) => panel.picture(P, 'portal-small-' + y0, () => blueSpandrel({ ...q, u: 0 }, W / 2, y0, y1), bayGeo(c - W / 2, c + W / 2, y0, y1, 0.025, { ...q, w: q.w + 0.06, crown: q.crown + 0.04 }, 16).translate(0, 0, -0.025), c, W / 2, y0, y1 - y0, { mirror: true });
    small(lo, 1.9, 2.6); small(hi, 5.2, HEAD - 0.1);
    panel.picture(P, 'portal-square', () => wreathSquare(W, 1.0), box(W, 1.0, 0.03, c, 2.72, -0.015), c - W / 2, W, 2.72, 1.0);
    panel.picture(P, 'portal-upper', () => upperPanel(0.72, 1.86, { w: 0.72, spring: 5.36 - 3.88, crown: 5.72 - 3.88 }), bayGeo(c - 0.4, c + 0.4, 3.87, 5.78, 0.02).translate(0, 0, 0.06), c - 0.36, 0.72, 3.88, 1.86); ropeArch(P, hi, { y0: 3.86, b: 0.08, t: 0.07 });
    for (const y of [2.65, 3.8]) ropeRun(P, c - W / 2, y, c + W / 2, y, { b: 0.1, t: 0.08 });
    // the strips and the ribs from the stone foot to the band
    for (const [u, w, kind] of [[s * 1.63, 0.5, 'gold'], [s * 3.13, 0.5, 'pale']]) { panel.strip(P, u, w, 0.92, HEAD - 0.1, 0.03, kind); P.add(mS, box(w + 0.27, 0.92 - Y0, 0.1, u, Y0, -0.05)); }
    for (const u of [s * 1.91, s * 2.85, s * 3.43]) ropeRun(P, u, 0.92, u, HEAD - 0.08, { b: 0.09, t: 0.085 });
    // ---- inside the recess: a stone foot and bench, a tall panel with a niche drawn in it, a square over it (r30, right side)
    const side = new Matrix4().makeRotationY(s * Math.PI / 2).setPosition(s * (o2 - 0.0), 0, T / 2);
    P.add(mS, box(T, 0.92 - Y0, 0.05, 0, Y0, -0.02).applyMatrix4(side), box(0.4, 0.46, T - 0.06, s * (o2 - 0.2), Y0, T / 2 + 0.02));
    panel.wall(P, T - 0.06, 1.62, 0, 0.93, -0.035, { ground: 'cobalt', design: 5, sky: 0.7, M: side }); panel.picture(P, 'portal-side', () => wreathSquare(T - 0.06, 0.92), box(T - 0.06, 0.92, 0.035, 0, 2.62, -0.018), -(T - 0.06) / 2, T - 0.06, 2.62, 0.92, { sky: 0.7, M: side });
  }
  ropeRun(P, -w2, HEAD - 0.05, w2, HEAD - 0.05, { b: 0.1, t: 0.085 }); crownBand(P, -w2, w2, HEAD, E.h, 0.6, [{ name: 'portal', u0: -w2 + 0.06, u1: w2 - 0.06 }]);
  // ---- the back of the recess: the stone frame, 1.94 m wide and 3 m high over the sill, and the panels round it
  const f = 0.97, top = 2.98, b = { u: 0, w: 1.42, spring: 2.02, crown: 2.8 }, d2 = DOOR.w / 2;
  P.add(mS, ...[-1, 1].map((s) => box(f - d2, top - Y0, 0.3, s * (f + d2) / 2, Y0, T + 0.15)), box(DOOR.w, top - DOOR.h, 0.22, 0, DOOR.h, T + 0.19));
  P.add(carved.build(), bayGeo(-f + 0.1, f - 0.1, 2.02, top - 0.1, 0.06, b, 18).translate(0, 0, T - 0.03)); P.add(mS, box(2 * f, 0.09, 0.09, 0, top - 0.09, T - 0.02), box(0.09, top - Y0, 0.07, -f + 0.05, Y0, T - 0.02), box(0.09, top - Y0, 0.07, f - 0.05, Y0, T - 0.02));
  // the twisted rope: two strands wound round the blind arch and down the jambs
  const line = [[-d2 - 0.03, Y0 + 0.45], [-d2 - 0.03, 1.2], ...archPts(b.w + 0.06, b.spring, b.crown + 0.03, b.spring, 16).slice(1, -1), [d2 + 0.03, 1.2], [d2 + 0.03, Y0 + 0.45]], path = new CatmullRomCurve3(line.map(([u, y]) => new Vector3(u, y, T - 0.03)), false, 'catmullrom', 0.1), N = 260, pts = path.getSpacedPoints(N);
  for (const ph of [0, Math.PI]) P.add(mS, new TubeGeometry(new CatmullRomCurve3(pts.map((p, i) => { const t = path.getTangentAt(i / N), k = i / N * 150 + ph; return new Vector3(p.x - t.y * 0.022 * Math.cos(k), p.y + t.x * 0.022 * Math.cos(k), p.z + 0.022 * Math.sin(k)); })), 620, 0.024, 5));
  const row = [[-0.98, 0.5, 'gold'], [-0.555, 0.34, 'blue'], [0, 0.76, 'tablet'], [0.555, 0.34, 'blue'], [0.98, 0.5, 'gold']], hr = A.foot + 0.04 - top;
  for (const [u, w, kind] of row) panel.picture(P, 'portal-row-' + kind, () => smallPanel(w, hr, kind), box(w, hr, 0.03, u, top, T - 0.01), u - w / 2, w, top, hr, { sky: 0.6 });
  for (const s of [-1, 1]) { P.add(mB, box(o2 - f, top - Y0, 0.28, s * (o2 + f) / 2, Y0, T + 0.14)); panel.strip(P, s * (o2 + f) / 2, o2 - f - 0.02, 0.92, top, 0.03, 'gold', T); }
  P.add(mB, box(A.w, 1.0, 0.25, 0, top, T + 0.14), box(E.w, E.h - Y0 - 3.4, 0.3, 0, Y0 + 3.4, T + 0.35));
  P.add(stone.underfoot(), box(3.0, 0.2, T + 1.2, 0, Y0 - 0.18, (T + 1.2) / 2));
  g.add(place(P, 'portal-body', M), muqarnas.placed(ctx, { hood: 'portal', palette: 'portal' }, M)); g.name = 'portal'; return g;
}
