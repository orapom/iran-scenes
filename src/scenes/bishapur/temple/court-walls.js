// The court's four walls, seen from the court: dry-laid ashlar in the courses of the base's section C-C (0.6-0.7 m high, blocks about 1 m long), each wall with
// a door in its middle whose passage runs through its whole thickness (2.41 m; the SE one 1.07 m, to the narrow corridor in that wall's foot).
// The NW wall, opposite the stair, keeps its stepped middle part up to the bulls. Today the lower courses flat and tight, the upper ones worn round, rougher and out of line,
// streaks under the tops, a few spalled blocks (b042, f272); complete, the same faces whole. The door frames are carved (carved.js).
import { IN, OUT, WT, DOOR, COURSES, CORRS, plan, sunShadeOf } from './plan.js';
import { frame, at, mix, tone, colourFor, streaks, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-court-walls', name: { fa: 'دیوارهای حیاط معبد آناهیتا', en: 'Temple of Anahita: the court walls' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 13.7, d: 13.7, h: 12.5 },
  sources: ['places/bishapur/NOTES.md#what-the-official-drawings-say', 'u-map-54', 'u-map-56', 'u-map-57', 'f272', 'b081', 'f104', 'b042'],
  budget: { tris: 60000 },
};

// the faces, each looking into the court: NE, SW, SE, NW, with the top they keep
export const innerFaces = (P) => [
  [frame([IN, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), P.WALLS.ne], [frame([-IN, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), P.WALLS.swIn],
  [frame([0, 0, IN], [1, 0, 0], [0, 1, 0], [0, 0, -1]), P.WALLS.se], [frame([0, 0, -IN], [1, 0, 0], [0, 1, 0], [0, 0, 1]), P.WALLS.nw],
];

function lay(B, P, r, ctx) {
  const G = ctx.ground || B, fresh = P.complete, shade = sunShadeOf(P);
  const bandBot = DOOR.y + DOOR.band, bandTop = DOOR.y + DOOR.top;
  const doorHole = (u, y0, y1) => y0 < bandTop - 0.02 && (Math.abs(u) < DOOR.jw || (Math.abs(u) < DOOR.fw && y1 > bandBot + 0.02));
  const T = () => tone(r, fresh);
  for (const [f, [F, top]] of innerFaces(P).entries()) {
    B.layFace(F, { rnd: r, ends: () => [-IN, IN], top, hole: doorHole, colour: colourFor({ top, fresh }), shade, depth: 0.55, lost: 0.03, base: 2.2, rough: 0.05, len: [0.88, 0.32], vgrad: fresh ? null : streaks(top), fresh });
    // the dark core seen through the open joints
    for (const [ua, ub, ya] of [[-IN, -DOOR.w / 2 - 0.02, 0], [DOOR.w / 2 + 0.02, IN, 0], [-DOOR.w / 2 - 0.02, DOOR.w / 2 + 0.02, DOOR.y + DOOR.h + 0.02]]) {
      const a = at(F, ua, ya, -0.24), b = at(F, ub, Math.min(...[-IN, -5, 0, IN].map(top)) - 0.3, -0.24), lo = a.clone().min(b), hi = a.clone().max(b);
      B.box(lo.x, lo.y, lo.z, Math.max(hi.x, lo.x + 0.001), hi.y, Math.max(hi.z, lo.z + 0.001), [0.16, 0.15, 0.13], F.N.x > 0 ? 'px' : F.N.x < 0 ? 'nx' : F.N.z > 0 ? 'pz' : 'nz');
    }
    // over the slab a dark slot, then the flat arch that keeps the weight off it: three wedges (section C-C, b042)
    const k = COURSES.findIndex(([y0, h]) => y0 < bandTop && y0 + h > bandTop), [y0, h] = COURSES[k], y1 = y0 + h - 0.006, ys = bandTop + (fresh ? 0.03 : 0.07);
    for (const [a, b] of [[-DOOR.fw + 0.01, -1.22], [-1.21, -0.42], [-0.41, 0.23], [0.24, 1.2], [1.21, DOOR.fw - 0.01]]) B.block(F, a, b, ys, y1, 0.55, -0.01, T(), { rnd: r, shade, rough: fresh ? 0.06 : 0.3, chip: fresh ? 0.01 : 0.35 });
    { const a = at(F, -DOOR.fw, bandTop - 0.02, -0.2), b = at(F, DOOR.fw, ys + 0.02, -0.2), lo = a.clone().min(b), hi = a.clone().max(b); B.box(lo.x, lo.y, lo.z, Math.max(hi.x, lo.x + 0.001), hi.y, Math.max(hi.z, lo.z + 0.001), [0.06, 0.055, 0.05], F.N.x > 0 ? 'px' : F.N.x < 0 ? 'nx' : F.N.z > 0 ? 'pz' : 'nz'); }
    // beside the jambs, under the slab, the part of the course the slab cut away
    const kb = COURSES.findIndex(([c, q]) => c < bandBot && c + q > bandBot + 0.02);
    for (const sg of [-1, 1]) { const a = sg * DOOR.jw, b = sg * DOOR.fw; B.block(F, Math.min(a, b) + 0.004, Math.max(a, b) - 0.006, COURSES[kb][0] + 0.005, bandBot - 0.004, 0.55, 0, T(), { rnd: r, shade, rough: fresh ? 0.05 : 0.15 }); }
    // the passage through the wall: its stone reveal lit at the mouth and darkening inward, a wider bay in its middle (the leaves' pockets on the plan),
    // the flat head, the threshold (walked on: in the ground buffer)
    const w2 = DOOR.w / 2, ya = DOOR.y, yb = DOOR.y + DOOR.h, D = f === 2 ? CORRS.se.a - IN : WT, st = mix(T(), [0.86, 0.82, 0.74], 0.4);
    const cuts = f === 2 ? [[0.03, 0], [0.45, 0], [0.45, 0.06], [D, 0.06]] : [[0.03, 0], [0.75, 0], [0.75, 0.09], [1.75, 0.09], [1.75, 0], [D, 0]];
    const lit = (n) => { const q = Math.exp(-n * 1.9) * 0.6 + 0.07; return [st[0] * q, st[1] * q * 0.98, st[2] * q * 0.95]; };
    for (let i = 0; i < cuts.length - 1; i++) {
      const [n0, e0] = cuts[i], [n1, e1] = cuts[i + 1], c0 = lit(n0), c1 = lit(n1), dim = (c) => c.map((v) => v * 0.7);
      for (const sg of [-1, 1]) B.quad(at(F, sg * (w2 + e0), ya, -n0), at(F, sg * (w2 + e0), yb, -n0), at(F, sg * (w2 + e1), yb, -n1), at(F, sg * (w2 + e1), ya, -n1), c0, c0, c1, c1, n0 === n1 ? F.N.clone().multiplyScalar(e1 > e0 ? -1 : 1) : F.U.clone().multiplyScalar(-sg));
      if (n0 === n1) continue;
      const w = w2 + e0;
      B.quad(at(F, -w, yb, -n0), at(F, w, yb, -n0), at(F, w, yb, -n1), at(F, -w, yb, -n1), dim(c0), dim(c0), dim(c1), dim(c1), F.V.clone().negate());
      G.quad(at(F, -w, ya, -n0), at(F, w, ya, -n0), at(F, w, ya, -n1), at(F, -w, ya, -n1), c0, c0, c1, c1, F.V);
      for (let q = 1; q < COURSES.length && COURSES[q][0] < yb - 0.1; q++) for (const sg of [-1, 1]) if (COURSES[q][0] > ya + 0.1) {   // the reveal's joints
        const p0 = at(F, sg * (w - 0.004), COURSES[q][0] - 0.006, -n0), p1 = at(F, sg * (w + 0.002), COURSES[q][0] + 0.006, -n1), lo = p0.clone().min(p1), hi = p0.clone().max(p1);
        B.box(lo.x, lo.y, lo.z, hi.x, hi.y, hi.z, lit(n0 + 0.4).map((v) => v * 0.25), 'pxnxpznz');
      }
    }
  }
  // the court's inside corners: behind the two faces' chamfered block ends, stone (not the dark core), so the corner reads as a tight joint, not a black slot (f272, b088, f104)
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const yt = Math.min(P.wallTopAt(sx * IN, sz * (IN - 0.3)), P.wallTopAt(sx * (IN - 0.3), sz * IN)) - 0.25, c = mix(T(), [0.6, 0.57, 0.51], 0.5);
    const x0 = sx > 0 ? IN - 0.015 : -IN - 0.3, x1 = sx > 0 ? IN + 0.3 : -IN + 0.015, z0 = sz > 0 ? IN - 0.015 : -IN - 0.3, z1 = sz > 0 ? IN + 0.3 : -IN + 0.015;
    B.box(x0, 0, z0, x1, yt, z1, c, sx > 0 ? (sz > 0 ? 'nxnz' : 'nxpz') : (sz > 0 ? 'pxnz' : 'pxpz'));
  }
  // where a face stands higher than its neighbour, its end over the lower wall's core is dressed too (section C-C: the NW wall over the NE one)
  void OUT;
}

export const build = standalone(lay, plan, 9123);
export { lay };
