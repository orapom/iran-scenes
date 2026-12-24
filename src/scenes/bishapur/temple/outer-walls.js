// The temple's outer faces over the ground: ashlar in thinner courses than the court's (0.45 m, blocks 0.9 m: elevations 1 to 4), much of it new masonry of the repairs of 1975
// and later. Today each face keeps the tops drawn there: the NW one a stepped triangle up to the bulls with the rubble core bare on its W half, the SW one whole to 3.3 m
// over the ground, the NE one a level 1.4 m, the SE one low on both sides of the stair (b009, b044, f203, f188, b024). Complete, all four whole.
import { IN, OUT, TER, OUTER, STAIR, plan } from './plan.js';
import { frame, colourFor, streaks, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-outer-walls', name: { fa: 'نمای بیرونی دیوارهای معبد آناهیتا', en: 'Temple of Anahita: the outer faces' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 18.5, d: 18.5, h: 6.1 },
  sources: ['u-map-55', 'u-map-58', 'u-map-59', 'b009', 'b044', 'f203', 'f188', 'f244', 'b024', 'places/bishapur/NOTES.md#what-the-official-drawings-say'],
  budget: { tris: 50000 },
};

export const OD = 0.5;
export const outerFaces = (P) => [
  [frame([OUT, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), P.WALLS.neOut, 0], [frame([-OUT, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), P.WALLS.sw, 0],
  [frame([0, 0, OUT], [1, 0, 0], [0, 1, 0], [0, 0, 1]), P.WALLS.seOut, 1], [frame([0, 0, -OUT], [1, 0, 0], [0, 1, 0], [0, 0, -1]), P.WALLS.nwOut, 1],
];

function lay(B, P, r) {
  const fresh = P.complete;
  for (const [F, top, par] of outerFaces(P)) {
    B.layFace(F, {
      rnd: r, depth: OD, top, courses: OUTER, len: [0.8, 0.24], colour: colourFor({ top, outer: true, fresh }), base: TER, cornered: true, even: true, rough: 0.12, lost: 0, vgrad: fresh ? null : streaks(top, TER, 0.7), fresh,
      ends: (k) => (k % 2 === par ? [-OUT, OUT] : [-OUT + OD, OUT - OD]),
    });
    // the dark core behind the joints
    const n = -OD + 0.12, face = F.N.x > 0 ? 'px' : F.N.x < 0 ? 'nx' : F.N.z > 0 ? 'pz' : 'nz', yt = Math.min(...[-9, -6, -3, 0, 3, 6, 9].map(top)) - 0.1;
    const a = F.O.clone().addScaledVector(F.U, -OUT + 0.3).addScaledVector(F.N, n), b = F.O.clone().addScaledVector(F.U, OUT - 0.3).addScaledVector(F.N, n), lo = a.clone().min(b), hi = a.clone().max(b);
    B.box(lo.x, OUTER[0][0], lo.z, Math.max(hi.x, lo.x + 0.001), yt, Math.max(hi.z, lo.z + 0.001), [0.15, 0.14, 0.12], face);
  }
  void IN; void STAIR;
}

export const build = standalone(lay, plan, 7717);
export { lay };
