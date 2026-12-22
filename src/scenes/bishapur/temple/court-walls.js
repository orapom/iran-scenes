// The court's four walls, seen from the court: coursed dry ashlar (courses ~0.45-0.55 m, blocks 0.6-1.9 m, no
// mortar: b042, f104, f272), each with a door in its middle whose passage runs through the inner skin (1.0 m) into the
// corridor in the wall (f266, b081); the SW wall's stepped gable over the shoulder (b081, f272). Today the tops broken,
// the upper courses rougher and out of line, streaks under the tops, a few spalled blocks; complete, the same faces
// whole in fresh stone with a gable on the NE wall too. The door frames themselves are carved (carved.js).
import { IN, CORR, DOOR, COURSES, plan, sunShadeOf } from './plan.js';
import { frame, at, mix, tone, colourFor, streaks, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-court-walls', name: { fa: 'دیوارهای حیاط معبد آناهیتا', en: 'Temple of Anahita: the court walls' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 14, d: 14, h: 9.6 },
  sources: ['places/bishapur/NOTES.md#temple', 'f272', 'b081', 'f104', 'b042', 'f266'],
  budget: { tris: 70000 },
};

// the faces, each looking into the court: NE (x = 7), SW (x = -7), SE (z = 7), NW (z = -7), with the top they keep
export const innerFaces = (P) => [
  [frame([IN, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), P.WALLS.ne], [frame([-IN, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), P.WALLS.swIn],
  [frame([0, 0, IN], [1, 0, 0], [0, 1, 0], [0, 0, -1]), P.WALLS.se], [frame([0, 0, -IN], [1, 0, 0], [0, 1, 0], [0, 0, 1]), P.WALLS.nw],
];

function lay(B, P, r, ctx) {
  const G = ctx.ground || B, fresh = P.complete, shade = sunShadeOf(P);
  const bandBot = DOOR.y + DOOR.band, bandTop = DOOR.y + DOOR.top;
  const doorHole = (u, y0, y1) => y0 < bandTop - 0.02 && (Math.abs(u) < DOOR.jw || (Math.abs(u) < DOOR.fw && y1 > bandBot + 0.02));
  const T = () => tone(r, fresh);
  for (const [F, top] of innerFaces(P)) {
    B.layFace(F, { rnd: r, ends: () => [-IN, IN], top, hole: doorHole, colour: colourFor({ top, fresh }), shade, depth: 0.55, lost: 0.035, vgrad: fresh ? null : streaks(top), fresh });
    // the dark core seen through the open joints
    for (const [ua, ub, ya] of [[-IN, -DOOR.w / 2 - 0.02, 0], [DOOR.w / 2 + 0.02, IN, 0], [-DOOR.w / 2 - 0.02, DOOR.w / 2 + 0.02, DOOR.y + DOOR.h + 0.02]]) {
      const a = at(F, ua, ya, -0.24), b = at(F, ub, Math.min(...[-IN, 0, IN].map(top)) - 0.3, -0.24), lo = a.clone().min(b), hi = a.clone().max(b);
      B.box(lo.x, lo.y, lo.z, Math.max(hi.x, lo.x + 0.001), hi.y, Math.max(hi.z, lo.z + 0.001), [0.16, 0.15, 0.13], F.N.x > 0 ? 'px' : F.N.x < 0 ? 'nx' : F.N.z > 0 ? 'pz' : 'nz');
    }
    // over the cornice, the rest of its course in one long block
    const k = COURSES.findIndex(([y0, h]) => y0 < bandTop && y0 + h > bandTop);
    const [y0, h] = COURSES[k];
    B.block(F, -DOOR.fw + 0.01, DOOR.fw - 0.01, bandTop + 0.01, y0 + h - 0.006, 0.55, -0.01, T(), { rnd: r, shade });
    // beside the jambs, under the cornice, the part of the course the cornice's band cut away
    const kb = COURSES.findIndex(([y0, h]) => y0 < bandBot && y0 + h > bandBot + 0.02);
    if (kb >= 0) for (const sg of [-1, 1]) { const a = sg * DOOR.jw, b = sg * DOOR.fw; B.block(F, Math.min(a, b) + 0.006, Math.max(a, b) - 0.006, COURSES[kb][0] + 0.005, bandBot - 0.005, 0.55, 0, T(), { rnd: r, shade }); }
    // under the frame's foot (the bench line), a sill course (walked on: in the ground)
    G.block(F, -DOOR.jw, DOOR.jw, 0.004, DOOR.y - 0.004, 0.55, 0.0, mix(T(), [0.7, 0.64, 0.54], fresh ? 0.1 : 0.25), { rnd: r, shade });
    // the passage through the inner skin: its stone reveal lit at the mouth and darkening inward (b088, b042), the
    // lintel's soffit, the worn threshold (walked on: in the ground buffer), opening into the corridor
    const w2 = DOOR.w / 2, ya = DOOR.y, yb = DOOR.y + DOOR.h, D = CORR.a - IN, NS = 4, st = mix(T(), [0.86, 0.82, 0.74], 0.4);
    const lit = (t) => { const k2 = Math.exp(-t * 2.6) * 0.62 + 0.12; return [st[0] * k2, st[1] * k2 * 0.98, st[2] * k2 * 0.95]; };
    for (let i = 0; i < NS; i++) {
      const n0 = -0.03 - (D * i) / NS, n1 = -0.03 - (D * (i + 1)) / NS - (i === NS - 1 ? -0.03 : 0), c0 = lit(i / NS), c1 = lit((i + 1) / NS);
      B.quad(at(F, -w2, ya, n0), at(F, -w2, yb, n0), at(F, -w2, yb, n1), at(F, -w2, ya, n1), c0, c0, c1, c1, F.U);
      B.quad(at(F, w2, ya, n0), at(F, w2, yb, n0), at(F, w2, yb, n1), at(F, w2, ya, n1), c0, c0, c1, c1, F.U.clone().negate());
      const cf = (c) => c.map((v) => v * 0.8);
      B.quad(at(F, -w2, yb, n0), at(F, w2, yb, n0), at(F, w2, yb, n1), at(F, -w2, yb, n1), cf(c0), cf(c0), cf(c1), cf(c1), F.V.clone().negate());
      G.quad(at(F, -w2, ya, n0), at(F, w2, ya, n0), at(F, w2, ya, n1), at(F, -w2, ya, n1), c0, c0, c1, c1, F.V);
    }
    // the reveal's joints: two course lines and a block end in each side
    for (const yy of [ya + 0.92, ya + 1.83]) for (const sg of [-1, 1]) {
      const a = at(F, sg * w2 * 0.995, yy, -0.05), b = at(F, sg * w2 * 0.995, yy + 0.012, -0.7), lo = a.clone().min(b), hi = a.clone().max(b);
      B.box(lo.x - 0.003, lo.y, lo.z - 0.003, hi.x + 0.003, hi.y, hi.z + 0.003, [0.1, 0.09, 0.08], 'pxnxpznz');
    }
  }
  // the court's inside corners: behind the two faces' chamfered block ends, stone (not the dark core), so the corner
  // reads as a tight joint, not a black slot (pass 5; f272, b088, f104)
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const yt = Math.min(P.wallTopAt(sx * IN, sz * (IN - 0.3)), P.wallTopAt(sx * (IN - 0.3), sz * IN)) - 0.25, c = mix(T(), [0.6, 0.57, 0.51], 0.5);
    const x0 = sx > 0 ? IN - 0.015 : -IN - 0.3, x1 = sx > 0 ? IN + 0.3 : -IN + 0.015, z0 = sz > 0 ? IN - 0.015 : -IN - 0.3, z1 = sz > 0 ? IN + 0.3 : -IN + 0.015;
    B.box(x0, 0, z0, x1, yt, z1, c, sx > 0 ? (sz > 0 ? 'nxnz' : 'nxpz') : (sz > 0 ? 'pxnz' : 'pxpz'));
  }
}

export const build = standalone(lay, plan, 9123);
export { lay };
