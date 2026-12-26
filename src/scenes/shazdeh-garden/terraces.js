// The terraces of Shazdeh Garden (r03, r04, r14, r54, r55; plan r46): from the forecourt inside the gate up to the upper
// pool's terrace, eleven cross walls of split field stone under pale copings, each with the cascade's dark wet brick
// chute between two stone cheeks in the middle, a flight of brick steps either side, and outside the steps a paved ramp;
// the walks either side of the channel paved in pinkish-buff stone; along both sides a low stone wall that climbs with
// the ramps, a clipped hedge on it, and the ground of the groves behind; the raised rim of the big pool.
import { pavingTextures, rubbleTextures } from './tex.js';
import { Group } from 'three';
import { box, flat, prism, span, merged } from './geo.js';
import { PAVE_M, RUB_M, BRK_M, STONE_M, SOIL_M, HDG_M } from './tex.js';
import { WALLS, WALL_H, NB, TOP, X, RAMP, RUN, NSTEP, PARAPET, sideX, bay, COURT, BIG, UP, FRONT } from './layout.js';
import { shared, stonework } from './context.js';
import { through } from '../../through.js';

export const meta = {
  id: 'shazdeh-garden/terraces', name: { fa: 'سکوها، دیوارها و پله‌ها', en: 'Terraces, walls and steps' }, kind: 'building-part',
  place: 'shazdeh-garden', made: 'code', size: { w: 121, d: 318, h: 18.5 }, sources: ['places/shazdeh-garden/NOTES.md#plan'], budget: { tris: 20000 },
};
// the channel across the forecourt, just inside the gate (r55)
export const CROSS = { z0: -6.9, z1: -8.1, hw: 11 };

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  yield* pavingTextures.ahead(77); yield* rubbleTextures.ahead(); const M = stonework(shared(ctx)); yield; const group = new Group(); yield;
  const pave = [], beds = [], soil = [], cope = [], rubble = [], wet = [], tread = [], hedge = [], H = WALL_H; yield;
  const well = NSTEP * RUN, k12 = [1, NB]; yield;

  for (let k = 0; k <= NB; k++) {
    const y = k * H, [zf, zb] = bay(k), last = k === NB, S = sideX(k), wide = k12.includes(k);
    const inner = k === 1 ? BIG.out.hw + 0.35 : last ? UP.hw + 0.4 : X.rim;
    for (const s of [1, -1]) {
      const P = (a, b, z0, z1, yy = y) => pave.push(flat(...span(s, a, b), z0, z1, yy));
      const wz = k > 0 ? zf - well : zf, rz = last ? zb : zb + RAMP;
      if (k === 0) {
        P(X.rim, X.side, zf, CROSS.z0 + 0.3); P(X.rim, X.bed0, CROSS.z1 - 0.3, zb); P(X.bed0, X.bed1, CROSS.z1 - 0.3, -9.4); P(X.bed0, X.bed1, zb + 1.6, zb);
        P(X.bed1, X.st1, CROSS.z1 - 0.3, zb); P(X.st1, X.ramp, CROSS.z1 - 0.3, zb + RAMP); P(X.ramp, S, CROSS.z1 - 0.3, rz);
        beds.push(flat(...span(s, X.bed0, X.bed1), -9.4, zb + 1.6, y + 0.09));
      } else if (!wide) {
        P(X.rim, X.bed0, zf, zb); P(X.bed0, X.bed1, zf, zf - 1.6); P(X.bed0, X.bed1, zb + 1.3, zb); P(X.bed1, X.st0, zf, zb);
        P(X.st0, X.st1, wz, zb); P(X.st1, X.ramp, zf, rz); P(X.ramp, S, zf, rz);
        beds.push(flat(...span(s, X.bed0, X.bed1), zf - 1.6, zb + 1.3, y + 0.09));
      } else {
        const q = k === 1 ? BIG.out : UP, c = k === 1 ? 0.35 : 0.4;
        // before the pool, beside it and behind it
        P(X.rim, X.st0, zf, q.z0 + c); P(X.st0, X.st1, wz, q.z0 + c); P(X.st1, S, zf, q.z0 + c);
        if (k === 1) P(inner, S, q.z0 + c, q.z1 - c);
        else { P(13.6, S, q.z0 + c, q.z1 - c); beds.push(flat(...span(s, inner, 13.6), q.z0 + c, q.z1 - c, y + 0.09)); }
        P(X.rim, X.st1, q.z1 - c, zb); P(X.st1, X.ramp, q.z1 - c, rz); P(X.ramp, X.side, q.z1 - c, rz); P(X.side, S, q.z1 - c, zb);
      }
      // the beds' edging stones
      const bz = k === 0 ? [-9.4, zb + 1.6] : !wide ? [zf - 1.6, zb + 1.3] : null;
      if (bz) for (const [a, b] of [[X.bed0 - 0.14, X.bed0], [X.bed1, X.bed1 + 0.14]]) cope.push(box(...span(s, a, b), y - 0.1, y + 0.13, bz[0] + 0.14, bz[1] - 0.14));
      if (bz) for (const zz of [bz[0] + 0.14, bz[1]]) cope.push(box(...span(s, X.bed0, X.bed1), y - 0.1, y + 0.13, zz, zz - 0.14));

      // the side wall, its coping, the hedge on it and the ground of the groves
      const top = y + PARAPET, up = y + H, line = last ? [[zf, y - 0.4, top], [zb, y - 0.4, top]] : wide ? [[zf, y - 0.4, top], [zb, y - 0.4, top]]
        : [[k === 0 ? zf : zf, y - 0.4, top], [zb + RAMP, y - 0.4, top], [zb, y - 0.4, up + PARAPET]];
      const lift = (d, e = d) => line.map(([z, , t]) => [z, t + d - 0.1, t + e]);
      rubble.push(prism(...span(s, S, S + 0.45), line));
      cope.push(prism(...span(s, S - 0.05, S + 0.52), line.map(([z, , t]) => [z, t, t + 0.09])));
      hedge.push(prism(...span(s, S + 0.62, S + 1.5), line.map(([z, , t], i) => [z + (i === 0 && k > 1 ? 0 : 0), t - 0.4, t + 0.82])));
      soil.push(prism(...span(s, S + 0.45, X.edge), lift(-0.15)));
      if (wide) {
        // the wide bays: the walls that close them toward the narrower ones below and above
        const S1 = X.side;
        rubble.push(box(...span(s, S1, S + 0.45), y - 0.9, top, zf, zf - 0.45)); cope.push(box(...span(s, S1 - 0.05, S + 0.5), top, top + 0.09, zf + 0.05, zf - 0.5));
        hedge.push(box(...span(s, S1 + 0.62, S + 1.5), top - 0.6, top + 0.8, zf + 1.35, zf + 0.12));
        if (!last) {
          rubble.push(box(...span(s, S1, S + 0.45), y - 0.3, up + PARAPET - 0.4, zb, zb - 0.45)); cope.push(box(...span(s, S1 - 0.05, S + 0.5), up + PARAPET - 0.4, up + PARAPET - 0.31, zb + 0.06, zb - 0.5));
          hedge.push(box(...span(s, S1 + 0.55, S + 1.5), up, up + PARAPET + 0.8, zb - 0.55, zb - 1.5));
        }
      }
      // the channel's rims
      const runs = k === 0 ? [[CROSS.z1, zb]] : k === 1 ? [[zf, BIG.out.z0 + 0.2], [BIG.out.z1 - 0.2, zb]] : last ? [[zf, UP.z0 + 0.2], [UP.z1 - 0.2, zb]] : [[zf, zb]];
      for (const [a, b] of runs) cope.push(box(...span(s, X.water, X.rim + 0.02), y - 0.55, y + 0.06, a, b));

      if (!last) {
        // the cross wall: stone between the chute's cheek and the steps, with its coping; the cheeks
        rubble.push(box(...span(s, X.rim, X.st0), y - 0.3, up - 0.02, zb, zb - 0.5));
        cope.push(box(...span(s, X.rim - 0.03, X.st0 + 0.02), up - 0.02, up + 0.07, zb + 0.07, zb - 0.45));
        wet.push(box(...span(s, X.water, X.rim), y - 0.5, up + 0.1, zb + 0.28, zb - 0.55));
        // the steps, cut back into the terrace above, between low side walls
        const rise = H / NSTEP;
        for (let j = 0; j < NSTEP; j++) tread.push(box(...span(s, X.st0, X.st1), y - 0.05, y + (j + 1) * rise, zb - j * RUN, zb - (j + 1) * RUN - (j === NSTEP - 1 ? 0.02 : 0)));
        rubble.push(box(...span(s, X.st0 - 0.02, X.st0 + 0.02), y, up, zb - 0.05, zb - well));
        // the ramp outside the steps and the wall between them
        pave.push(prism(...span(s, X.ramp, X.side), [[zb + RAMP, y - 0.3, y], [zb, y - 0.3, up]]));
        rubble.push(prism(...span(s, X.st1, X.ramp), [[zb + RAMP + 0.1, y - 0.3, y + 0.12], [zb, y - 0.3, up + 0.1], [zb - well, y - 0.3, up + 0.1]]));
        cope.push(prism(...span(s, X.st1 - 0.03, X.ramp + 0.03), [[zb + RAMP + 0.14, y, y + 0.2], [zb, up + 0.08, up + 0.18], [zb - well - 0.03, up + 0.08, up + 0.18]]));
      }
    }
    // the chute: dark wet brick behind the falling water, its lip
    if (!last) { wet.push(box(-X.water, X.water, y - 0.5, up(k) - 0.03, zb - 0.02, zb - 0.5)); }
   yield; } yield;
  function up(k) { return (k + 1) * H; }

  // the forecourt's cross channel
  for (const [a, b] of [[CROSS.z0 + 0.3, CROSS.z0]]) { cope.push(box(-CROSS.hw, CROSS.hw, -0.5, 0.06, a, b)); yield; } yield;
  for (const s of [1, -1]) { cope.push(box(...span(s, X.rim, CROSS.hw), -0.5, 0.06, CROSS.z1, CROSS.z1 - 0.3)); yield; } yield;
  pave.push(flat(-X.rim, X.rim, FRONT, CROSS.z0 + 0.3, 0)); yield;
  // the big pool: the sheet's flush kerb, the raised rim of the inner basin (the pots stand on it)
  {
    const y = H, o = BIG.out, c = 0.35; yield;
    for (const s of [1, -1]) {
      cope.push(box(...span(s, o.hw, o.hw + c), y - 0.5, y + 0.05, o.z0 + c, o.z1 - c), box(...span(s, X.water, o.hw), y - 0.5, y + 0.05, o.z0 + c, o.z0), box(...span(s, X.water, o.hw), y - 0.5, y + 0.05, o.z1, o.z1 - c));
      cope.push(box(...span(s, BIG.hw, BIG.hw + BIG.rim), y - 0.5, y + 0.2, BIG.z0 + BIG.rim, BIG.z1 - BIG.rim));
     yield; } yield;
    cope.push(box(-BIG.hw, BIG.hw, y - 0.5, y + 0.2, BIG.z0 + BIG.rim, BIG.z0), box(-BIG.hw, BIG.hw, y - 0.5, y + 0.2, BIG.z1, BIG.z1 - BIG.rim)); yield;
  } yield;
  // the upper pool's kerb, open on the axis
  {
    const y = TOP, c = 0.4; yield;
    for (const s of [1, -1]) { cope.push(box(...span(s, UP.hw, UP.hw + c), y - 0.5, y + 0.14, UP.z0 + c, UP.z1 - c), box(...span(s, X.water, UP.hw), y - 0.5, y + 0.14, UP.z0 + c, UP.z0), box(...span(s, X.water, UP.hw), y - 0.5, y + 0.14, UP.z1, UP.z1 - c)); yield; } yield;
  } yield;
  // the low wall behind the upper terrace, and the pavilion's court on it, with steps up either side
  {
    const y0 = TOP, y1 = COURT.y, z = COURT.z; yield;
    for (const s of [1, -1]) {
      rubble.push(box(...span(s, X.rim, 7), y0 - 0.3, y1, z, z - 0.5), box(...span(s, 9, X.edge), y0 - 0.3, y1, z, z - 0.5));
      cope.push(box(...span(s, X.rim, 7.02), y1, y1 + 0.08, z + 0.06, z - 0.45), box(...span(s, 8.98, X.edge), y1, y1 + 0.08, z + 0.06, z - 0.45));
      for (let j = 0; j < 4; j++) tread.push(box(...span(s, 7, 9), y0, y0 + (j + 1) * (y1 - y0) / 4, z - j * 0.32, z - 1.3));
      wet.push(box(...span(s, X.water, X.rim), y0 - 0.4, y1 + 0.1, z + 0.2, z - 0.5));
      pave.push(flat(...span(s, X.rim, 7), z, -319.5, y1), flat(...span(s, 7, 9), z - 1.3, -319.5, y1), flat(...span(s, 9, 32), z, -319.5, y1));
      cope.push(box(...span(s, X.water, X.rim), y1 - 0.4, y1 + 0.06, z, -318.9));
     yield; } yield;
    wet.push(box(-X.water, X.water, y0 - 0.4, y1 - 0.03, z - 0.02, z - 0.5)); yield;
    cope.push(box(-X.rim, X.rim, y1 - 0.4, y1 + 0.06, -318.6, -318.9)); yield;
    pave.push(flat(-32, 32, -318.9, -341, y1)); yield; // the court's ground behind, inside the curve of the back wall
    for (const s of [1, -1]) { soil.push(flat(...span(s, 32, X.edge), z, -341, y1 - 0.02)); yield; } yield;
    for (let q = 0; q < 14; q++) { const za = -341 - q * 2, w = Math.sqrt(77 * 77 - (za - 2 + 292.4) ** 2) + 0.4; soil.push(flat(-w, w, za, za - 2, y1 - 0.02));  yield; } yield;
  } yield;

  group.add(merged(pave, M.pave, PAVE_M, { cast: false }), merged(soil, M.soil, SOIL_M, { cast: false }), merged(beds, M.bed, SOIL_M, { cast: false }),
    merged(rubble, M.rubble, RUB_M), merged(cope, M.cope, STONE_M), merged(wet, M.wet, BRK_M), merged(tread, M.tread, BRK_M)); yield;
  const hd = merged(hedge, M.hedge, HDG_M, { name: 'hedge' }); yield; group.add(hd); yield;
  return group;
}
