// The temple's outer faces: coursed dry ashlar standing ~3.8 m over the walk round it (f244's visitor, b009), the
// corners bonded (the NE/SW faces running through on even courses, the others on odd ones). Today the SW face keeps
// its stepped gable NW of the rubble, broken down in the gable's steps to three courses towards the W corner, the S
// corner's block a course proud (b009, b044, f203, f188); complete, all four faces whole at the shoulder with the SW
// and NE gables stepped on the outside too. The SE face is pierced by the stair corridor's passage (stair.js).
import { IN, OUT, TER, CORR, STAIR, plan } from './plan.js';
import { frame, colourFor, streaks, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-outer-walls', name: { fa: 'نمای بیرونی دیوارهای معبد آناهیتا', en: 'Temple of Anahita: the outer faces' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 20.4, d: 20.4, h: 3.8 },
  sources: ['b009', 'b044', 'f203', 'f188', 'f244', 'b024', 'places/bishapur/NOTES.md#temple'],
  budget: { tris: 50000 },
};

export const OD = 0.6;
export const outerFaces = (P) => [
  [frame([OUT, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), P.WALLS.ne, 0], [frame([-OUT, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), P.WALLS.sw, 0],
  [frame([0, 0, OUT], [1, 0, 0], [0, 1, 0], [0, 0, 1]), P.WALLS.se, 1], [frame([0, 0, -OUT], [1, 0, 0], [0, 1, 0], [0, 0, -1]), P.WALLS.nwOut, 1],
];

function lay(B, P, r) {
  // (the faces run down to the corridor's floor: the pit's ground meets them below the walk in places)
  const fresh = P.complete, lowOut = () => CORR.floor;
  for (const [F, top, par] of outerFaces(P)) {
    const isSE = par === 1 && F.N.z > 0;
    B.layFace(F, {
      rnd: r, depth: OD, top, colour: colourFor({ top, outer: true, fresh }), base: TER, lost: 0.03, vgrad: fresh ? null : streaks(top, TER), fresh,
      ends: (k) => (k % 2 === par ? [-OUT, OUT] : [-OUT + OD, OUT - OD]), low: lowOut,
      // over the stair's passage the vault (stair.js) takes the place of the lowest courses
      hole: isSE ? (u, y0) => Math.abs(u - STAIR.x) < STAIR.w / 2 + 0.05 && y0 < CORR.crown + 0.12 : null,
    });
    // the dark core behind the open joints (open over the stair's passage)
    const n = -OD - 0.02, face = F.N.x > 0 ? 'px' : F.N.x < 0 ? 'nx' : F.N.z > 0 ? 'pz' : 'nz', yt = Math.min(...[-IN, 0, IN].map(top)) - 0.3;
    const g0 = STAIR.x - STAIR.w / 2 - 0.06, g1 = STAIR.x + STAIR.w / 2 + 0.06;
    for (const [u0, u1, y0] of isSE ? [[-OUT, g0, CORR.floor], [g1, OUT, CORR.floor], [g0, g1, CORR.crown + 0.12]] : [[-OUT, OUT, CORR.floor]]) {
      const a = F.O.clone().addScaledVector(F.U, u0).addScaledVector(F.N, n), b = F.O.clone().addScaledVector(F.U, u1).addScaledVector(F.N, n);
      const lo = a.clone().min(b), hi = a.clone().max(b);
      B.box(lo.x, y0, lo.z, Math.max(hi.x, lo.x + 0.001), yt, Math.max(hi.z, lo.z + 0.001), [0.15, 0.14, 0.12], face);
    }
  }
}

export const build = standalone(lay, plan, 7717);
export { lay };
