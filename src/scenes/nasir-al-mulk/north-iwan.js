// The north front of the Nasir al-Mulk courtyard and the great iwan behind it (r19, r33, r34, r35, r37; plan and photo in
// p02): one tiled screen across the whole court, two storeys and 11.5 m high; in the middle the arch of the north iwan
// («طاق مروارید»), 7.3 m wide; on each side below a muqarnas niche and an open room, above them two arched openings, the
// outer glazed with wooden lattices. Behind the arch a cross-shaped chamber: a square under a star-ribbed vault with five
// round medallions, two side arms and a back arm under rose muqarnas half-vaults, a niche (mihrab) at the end.
import { Group, Matrix4, Shape, ExtrudeGeometry } from 'three';
import { NS } from './north-east.js';
import { bayGeo, doorWall, box, Parts, frameMatrix } from './arch.js';
import { storey, crownBand, place, Y0 } from './front.js';
import * as niche from './niche.js';
import * as bayVault from './bay-vault.js';
import * as muqarnas from './muqarnas.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as panel from './panel.js';
import * as panelMat from './mat/panel.js';
import { ropeArch, courses, soffit } from './ribbon.js';
import { stripTex, STRIP } from './tex/strips.js';
import * as starVault from './star-vault.js';
import * as stone from './mat/stone.js';
import * as paving from './mat/paving.js';
import * as roof from './mat/roof.js';
import { rimGeos } from './roof-cupolas.js';
import * as lattice from './mat/lattice.js';
import { woodDoorMat } from './door.js';
import { HOODS, SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/north-iwan', name: { fa: 'جبههٔ شمالی و ایوان طاق مروارید', en: 'North front and iwan (Morvarid arch)' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 24.1, d: 12.5, h: 11.5 },
  sources: ['NOTES.md#north-iwan', 'SOURCES.md r19 r33 r34 r35 r37 p02'], budget: { tris: 70000 },
};
// a wall's own frame turned to face: 'v' (into the building), '-v', 'u' or '-u', its middle at (u, v)
export const facing = (u, v, dir) => new Matrix4().makeRotationY({ '-v': 0, v: Math.PI, '-u': Math.PI / 2, u: -Math.PI / 2 }[dir]).setPosition(u, 0, v);
export const massGeo = (pts, y0, y1) => { const s = new Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath(); return new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0); };   // (u, v) outline to a prism

export function build(ctx = {}) {
  const C = SITE.CY, N = SITE.NI, g = new Group(), P = new Parts(), L = C.z1 - C.z0, m = L / 2, T = N.T, M = frameMatrix(C.x0, C.z0, [-1, 0]);
  const mB = brick.build(), mI = brickIn.build(), mS = stone.build(), mR = roof.build(), mD = woodDoorMat(), mH = mB, F = Y0 + 0.02;
  const o2 = N.ow / 2, e0 = m - o2 - 0.45, e1 = 3.95, room = { w: 3.0, spring: 2.7, crown: 4.35 }, nic = { w: 2.95, spring: 2.72, crown: 4.32, hood: true }, up = { w: 2.95, spring: 7.95, crown: 9.4 }, a = { u: m, w: N.ow, spring: N.spring, crown: N.crown };
  const sides = (f) => { for (const s of [0, 1]) f((u) => (s ? L - u : u), (x, y) => (s ? [L - y, L - x] : [x, y])); };
  // ---- the screen
  sides((U, R) => {
    const bay = (x, y, q) => { const [u0, u1] = R(x, y); return { u0, u1, a: q }; }, sort = (l) => l.sort((x, y) => x.u0 - y.u0);
    storey(P, sort([bay(0, e1, room), bay(e1, e0, nic)]), { y1: N.up, T, t1: 5.5 });
    storey(P, sort([bay(0, e1, up), bay(e1, e0, up)]), { y0: N.up, y1: 9.92, T: 0.24, t0: N.up + 0.1, t1: 9.86, dado: false });
    const [u0, u1] = R(0, e0); P.add(mS, box(u1 - u0, 0.14, 0.2, (u0 + u1) / 2, N.up - 0.1, -0.1), box(u1 - u0, 0.1, T, (u0 + u1) / 2, N.up - 0.1, T / 2));
    P.add(lattice.build(), box(3.0, 3.6, 0.08, U(e1 / 2), N.up, 0.16));                         // the outer upper opening's window
    // the inner one: a small open gallery with a door
    const c = U((e1 + e0) / 2); P.add(mD, box(0.9, 1.95, 0.06, c, N.up, T - 0.04));
    g.add(niche.build(ctx, { M, u: c, w: 2.95, spring: 2.72, crown: 4.32, door: true, palette: 'pink' }));
    // the open room below: its walls, back door, floor, brick vault
    const west = U(0) > 0, uc = U(1.9), D = west ? N.roomD : NS.v1 - 0.2 - T;   // (the east room is shallower: its stair runs behind it)
    P.add(mI, ...(west ? [box(0.3, N.up - F, D, uc - 1.68, F, T + D / 2)] : doorWall(0, T + D, F, N.up, 0.37, { u: (NS.d1 + NS.d2) / 2, w: NS.d2 - NS.d1, spring: F + 2.0, crown: F + 2.4 }).map((q) => q.rotateY(-Math.PI / 2).translate(0.37, 0, 0))), box(0.3, N.up - F, D, uc + 1.68, F, T + D / 2), ...(west ? [bayGeo(uc - 1.83, uc + 1.83, F, N.up, 0.3, { u: uc, w: 1.1, spring: 1.7, crown: 2.35 }).translate(0, 0, T + D)] : [bayGeo(0.07, NS.u2, F, N.up - 0.14, 0.2, { u: uc, w: 1.1, spring: 1.7, crown: 2.35 }).translate(0, 0, T + D), box(3.73 - NS.u2, N.up - 0.14 - F, 0.2, (3.73 + NS.u2) / 2, F, T + D + 0.1)]));
    P.add(mD, box(1.1, 2.4, 0.06, uc, F, T + D + (west ? 0.2 : 0.1))); P.add(mS, box(0.04, 0.95, D, U(3.42), F, T + D / 2), box(0.04, 0.95, west ? D : T + D - NS.d2, U(0.38), F, west ? T + D / 2 : (NS.d2 + T + D) / 2)); P.add(paving.build(), box(3.36, 0.2, D + T, uc, F - 0.2, (D + T) / 2));
    const at = [[C.x0 - T - D / 2, C.z0 + uc]]; g.add(bayVault.build(ctx, { at, su: D, sv: 3.06, spring: 2.8, crown: 4.95 }));
  });
  P.add(mB, bayGeo(e0, L - e0, Y0, 9.92, T, a));
  panel.greatSpandrel(P, a, m - e0 - 0.06, N.spring - 0.6, 9.78, 2.1); ropeArch(P, a, { b: 0.16, t: 0.1, y0: Y0 });
  for (const s of [-1, 1]) { P.add(mS, box(0.45, 0.68 - Y0, 0.09, m + s * (o2 + 0.225), Y0, -0.045)); panel.strip(P, m + s * (o2 + 0.3), 0.28, 0.68, 4.98); }
  crownBand(P, 0, L, 9.9, N.h, 0.6);
  // ---- the chamber. Its square stands behind the screen, v from T to T + sq
  const v1 = T + N.sq, vm = T + N.sq / 2, A = HOODS.arm, bw = N.backW / 2, top = 9.75;
  // the great arch's soffit and jambs: three chains of cartouches on ochre between brick edges (r33, r19)
  courses(P, a, 0, 0.12, 0); courses(P, a, T - 0.12, T, 0); P.add(panelMat.build({}, 'strip-gold', () => stripTex('gold')), soffit(a, 0.12, T - 0.12, 0.6, STRIP.h, 3, 24, 0.02));
  for (const s of [-1, 1]) {   // the side arms: the arch into each, its tiled walls and hood
    const X = m + s * o2, q = { u: vm, w: A.w - 0.5, spring: A.spring, crown: A.crown - 0.05 }, F2 = facing(X, vm, s > 0 ? '-u' : 'u'), q0 = { ...q, u: 0 }, W = N.sq / 2;
    P.add(mB, bayGeo(-W, W, 0, top, 0.35, q0).applyMatrix4(F2)); const R2 = new Parts(); ropeArch(R2, q0, { b: 0.14, t: 0.07, y0: 0.9 }); courses(R2, q0, 0, 0.35, 0); panel.greatSpandrel(R2, q0, W - 0.03, A.spring - 0.3, top - 0.1, 1.5); for (const [mt, l] of R2.g) P.add(mt, ...l.map((k) => k.applyMatrix4(F2)));
    const c = X + s * (0.35 + (N.arm - 0.35) / 2), w = N.arm - 0.3; P.add(mH, box(w, 4.62, 0.12, c, 0, T + 0.06), box(w, 4.62, 0.12, c, 0, v1 - 0.06), box(0.15, 5.2, N.sq, X + s * (N.arm + 0.05), 0, vm));
    panel.great(P, w, 3.72, 'dark', 0.9, -0.01, facing(c, T + 0.13, 'v')); panel.great(P, w, 3.72, 'dark', 0.9, -0.01, facing(c, v1 - 0.13, '-v')); panel.great(P, N.sq - 0.26, 3.72, 'dark', 0.9, -0.01, facing(X + s * (N.arm - 0.03), vm, s > 0 ? '-u' : 'u'));
    P.add(mS, box(w, 0.9, 0.06, c, 0, T + 0.14), box(w, 0.9, 0.06, c, 0, v1 - 0.14), box(0.06, 0.9, N.sq, X + s * (N.arm - 0.05), 0, vm));
    g.add(muqarnas.placed(ctx, { hood: 'arm', palette: 'pink' }, frameMatrix(C.x0 - vm, C.z0 + X + s * 0.07, [0, s])));
  }
  { const q = { u: m, w: N.backW - 0.3, spring: A.spring, crown: A.crown - 0.05 }, V1 = new Matrix4().makeTranslation(0, 0, v1), R2 = new Parts(); P.add(mB, bayGeo(m - o2, m + o2, 0, top, 0.35, q).translate(0, 0, v1)); ropeArch(R2, q, { b: 0.14, t: 0.07, y0: 0.9 }); courses(R2, q, 0, 0.35, 0); panel.greatSpandrel(R2, q, o2 - 0.03, A.spring - 0.3, top - 0.1, 1.5); for (const [mt, l] of R2.g) P.add(mt, ...l.map((k) => k.applyMatrix4(V1))); }
  for (const s of [-1, 1]) { P.add(mH, box(0.12, 4.62, N.back, m + s * (bw - 0.06), 0, v1 + N.back / 2)); P.add(mS, box(0.06, 0.9, N.back, m + s * (bw - 0.13), 0, v1 + N.back / 2)); panel.great(P, N.back - 0.1, 3.72, 'light', 0.9, -0.01, facing(m + s * (bw - 0.13), v1 + N.back / 2, s > 0 ? '-u' : 'u')); panel.great(P, bw - 0.95, 3.72, 'light', 0.9, v1 + N.back - 0.01, new Matrix4().makeTranslation(m + s * (bw + 0.95) / 2, 0, 0)); }
  { const q = { u: m, w: 1.5, spring: 1.9, crown: 2.8 }, R2 = new Parts(); P.add(mH, bayGeo(m - bw, m + bw, 0, 5.2, 0.2, q).translate(0, 0, v1 + N.back)); panel.spandrel(R2, q, 0.93, 1.7, 4.62, 'gold'); ropeArch(R2, q, { b: 0.09, t: 0.06, y0: 0 }); for (const [mt, l] of R2.g) P.add(mt, ...l.map((k) => k.translate(0, 0, v1 + N.back))); } P.add(mS, box(1.9, 0.9, 0.06, m - bw + 0.95, 0, v1 + N.back - 0.02), box(1.9, 0.9, 0.06, m + bw - 0.95, 0, v1 + N.back - 0.02));
  const bM = frameMatrix(C.x0 - v1 - 0.07, C.z0 + m, [-1, 0]), back = muqarnas.build(ctx, { hood: 'arm', palette: 'pink' }); back.traverse((q) => { if (q.isMesh) q.geometry.scale(N.backW / A.w, 1, (N.back + 0.1) / A.d).applyMatrix4(bM); }); g.add(back);
  g.add(niche.build(ctx, { M: frameMatrix(C.x0 - v1 - N.back - 0.05, C.z0 + m, [-1, 0]), u: 0, w: 1.5, spring: 1.9, crown: 2.78, d: 0.7, y0: 0, palette: 'pink' }));
  const star = starVault.build(ctx, { hu: N.sq / 2, hv: o2 }); star.geometry.translate(C.x0 - vm, 0, C.z0 + m); g.add(star);
  P.add(paving.build(), box(L - 2 * (e1 + 0.3), 0.4, N.sq, m, -0.4, vm)); P.add(stone.underfoot(), box(N.backW, 0.4, N.back + 0.8, m, -0.4, v1 + N.back / 2 + 0.4), box(N.ow, 0.4, T, m, -0.4, T / 2));     // the floor, one step above the court
  // ---- the body behind: thick masses round the rooms (black on the plan), the roofs
  const D = N.roomD + 0.3, V = 9.3, q = v1 + 0.35;
  P.add(mB, massGeo([[0, T + D], [3.73, T + D], [3.73, T], [m - o2 - N.arm - 0.1, T], [m - o2 - N.arm - 0.1, q], [m - bw - 0.05, q], [m - bw - 0.05, V], [0, V]], Y0, N.h - 0.35), box(0.07, N.h - 0.35 - 8.4, D, 0.035, 8.4, T + D / 2));   // (its side wall: north-east.js, upper-gallery.js)
  P.add(mB, massGeo([[L, T], [L - 0.07, T], [L - 0.07, T + D], [L - 3.73, T + D], [L - 3.73, T], [m + o2 + N.arm + 0.1, T], [m + o2 + N.arm + 0.1, q], [m + bw + 0.05, q], [m + bw + 0.05, V], [L - 2.6, V], [L, 7.6]], Y0, N.up - 0.15));
  P.add(mB, massGeo([[L - 3.73, T], [m + o2 + N.arm + 0.1, T], [m + o2 + N.arm + 0.1, q], [m + bw + 0.05, q], [m + bw + 0.05, V], [L - 2.6, V], [L, 7.6], [L, T + D], [L - 3.73, T + D]], N.up - 0.15, N.h - 0.35));   // over the upper floor: open to the passage
  P.add(mB, box(0.5, 8.3, N.back + 1.0, m - bw - 0.3, Y0, v1 + 0.7 + N.back / 2), box(0.5, 8.3, N.back + 1.0, m + bw + 0.3, Y0, v1 + 0.7 + N.back / 2), box(N.backW + 1.1, 8.3, 0.4, m, Y0, v1 + N.back + 1.2));
  P.add(mB, box(N.backW + 0.3, N.h - 0.35 - 7.6, 0.3, m, 7.6, V - 0.16), box(0.1, N.h - 0.35 - Y0, V - T - D + 0.05, -0.05, Y0, (V + T + D) / 2));   // the back closed over the back arm's roof; the east side's skin out to the corner
  P.add(mB, ...rimGeos([[0, 0.5], [0, V], [L - 2.6, V], [L, 7.6], [L, 0.5]], N.h - 0.27, { open: true, h: 0.3 }), ...rimGeos([[m - bw - 0.55, v1 + 0.4], [m - bw - 0.55, v1 + N.back + 1.4], [m + bw + 0.55, v1 + N.back + 1.4], [m + bw + 0.55, v1 + 0.4]], 8.04, { open: true, h: 0.25 })); for (const u of [3, 9, 15, 20]) P.add(mD, box(0.13, 0.1, 0.8, u, N.h - 0.3, V + 0.25));
  P.add(mR, massGeo([[0, 0.4], [L, 0.4], [L, 7.6], [L - 2.6, V], [0, V]], N.h - 0.36, N.h - 0.26), box(N.backW + 1.1, 0.1, N.back + 1.4, m, 7.95, v1 + 0.7 + N.back / 2));
  g.add(place(P, 'north-body', M)); g.name = 'north-iwan'; return g;
}
