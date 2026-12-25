// The fortification round the Great Stairway as built. The 1953 excavation report, p. 64: "There is now no trace of the fortification wall of sun-dried bricks which once protected the stairway and the Terrace entrance as far as the adjoining Gate";
// about 10 m high over the edge of the stone by its architect's estimate; its general course is suggested on figs 21 and 26, "but its details are problematical": they can only be assumed after the stretches dug in the north and east.
// T (figs 21 and 26, whose lines agree; moved onto our stair and gate by 6 m to the east and 0.7 m to the north): the inner faces, and the passage about 21 m wide from the landing to the gate. The outer face stands on the edge of the stone.
// Its outer face is the Treasury's, piers with arrow slots and recesses with stepped niches (pier-face.js: T by the report's word).
// A (ours): the merlons and upper loopholes (as on the southern fortification beside it), where the wall ends north and south (both figures break off there), that it runs plainly against the gate's walls, one height throughout, no towers, no way up shown.
// Unknown: the forecourt's true size, how the wall met the gate. Today: no trace, so nothing is built.
import { ShapeUtils, Vector2 } from 'three';
import { terraceGroup, ST } from './frame.js';
import { SB } from './tachara-geo.js';
import { merlons } from './treasury-timber.js';
import { gateGroundMaterial } from './gate-ground.js';
import { gateLampU } from './gate-stone.js';
import { WEST } from './edge-light.js';
import { put } from './mudworks.js';
import { pierFace } from './pier-face.js';
import { Slots, slotLook } from './pier-slot.js';

const FOOT = -1.2, EDGE = -0.05, e = 0.04;   // e: a finger before the stone parapets of the stair's niche and of the terrace's edge, which the wall takes in; EDGE: over the stone the wall stands on its upper edge, elsewhere it goes into the ground
export const TOP = 10;
// terrace metres, going round. `gate`: the sides inside the gate's own walls; `out`: the outward ones, with loopholes; `on`: those standing on the stone's edge
export const RUNS = [
  { p: [[ST.xOut - e, -45.4], [17.4, -45.4], [17.4, -28], [29.5, -28], [29.5, -16.3], [22.6, -16.3], [22.6, -10.5], [ST.xUp1 - e, -10.5], [ST.xUp1 - e, -ST.zEnd + e], [ST.xOut - e, -ST.zEnd + e]], gate: [4, 5], out: [6, 7, 8, 9], on: [7, 8, 9] },
  { p: [[-10.6 - e, 44.7], [17.4, 44.7], [17.4, 28.1], [29.5, 28.1], [29.5, 16.3], [22.6, 16.3], [22.6, 10.6], [ST.xUp1 - e, 10.6], [ST.xUp1 - e, ST.zEnd - e], [-9 - e, ST.zEnd - e], [-9 - e, 42 - e], [-10.6 - e, 42 - e]], gate: [4, 5], out: [6, 7, 8, 9, 11], on: [7, 8, 9, 10, 11] },
];
export function stairFort(era = 'today') {
  const site = terraceGroup('fort-stair'); if (era !== 'complete') return site; const w = new SB(), slot = new Slots();
  for (const { p, gate, out: O, on } of RUNS) {
    const P = p.map(([x, z]) => new Vector2(x, z)), turn = ShapeUtils.area(P) > 0 ? 1 : -1, T = ShapeUtils.triangulateShape(P, []);
    for (const [a, b, c] of T) w.q([p[a][0], TOP, p[a][1]], [p[b][0], TOP, p[b][1]], [p[c][0], TOP, p[c][1]], [p[c][0], TOP, p[c][1]], [0, 1, 0], 0.5, 0);
    const plates = (w.fill ??= []); for (let h = 0.4; h < TOP; h += 1.3) for (const t of T) for (const i of t) plates.push(p[i][0], h, p[i][1]);   // for the walk alone (walk-mass.js)
    p.forEach(([x0, z0], i) => {
      if (gate.includes(i)) return; const [x1, z1] = p[(i + 1) % p.length], L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L, out = [turn * ez, -turn * ex];
      // at an inner corner the face runs on into the masonry behind the next one: no seam for the sun
      const n = p.length, bend = (k) => { const [a, b, c] = [p[(k + n - 1) % n], p[k % n], p[(k + 1) % n]]; return ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) * turn < 0 ? 0.3 : 0; }, s0 = -bend(i), s1 = L + bend(i + 1), y0 = on.includes(i) ? EDGE : FOOT, A = (s, y) => [x0 + ex * s, y, z0 + ez * s];
      if (O.includes(i) && L >= 5) pierFace(w, slot, [x0, z0], [x1, z1], out, { yb: y0, yt: TOP, y: Math.max(0.05, y0), s0, s1, loop: 3.6 }); else w.q(A(s0, y0), A(s1, y0), A(s1, TOP), A(s0, TOP), [out[0], 0, out[1]], 0.5, 0);
      // unseen in the masonry, 1.3 m behind (the niches are 0.88 m deep) each face: the scene's sun lets light through within half a metre of what shades, which drew bright lines down the corners and along the foot
      { const I = 1.3, c0 = s0 ? 0 : I, c1 = s1 > L ? L : L - I, B = (s, y) => { const q = A(s, y); return [q[0] - out[0] * I, y, q[2] - out[1] * I]; }; if (c1 > c0) w.q(B(c0, y0), B(c1, y0), B(c1, TOP - 0.1), B(c0, TOP - 0.1), [out[0], 0, out[1]], 0.5, 0); }
      merlons(w, x0, z0, x1, z1, TOP, [-out[0], -out[1]], { p: 1.4, h: 1.1, cope: 0.2, th: 0.5 });
    });
  }
  const own = { casts: (o) => { o.castShadow = o.receiveShadow = true; }, hook: () => {} };   // it stands in the scene's own sun shadow, beside the gate, in the gate's plaster
  WEST.also(put(site, own, w, gateGroundMaterial('plaster', { foot: 0, top: TOP }), 'fort-stair-whole')); put(site, own, slot, slotLook(gateGroundMaterial('plaster', { foot: 0, top: TOP })), 'fort-stair-slots', { casts: false, noCollide: true });
  site.updateMatrixWorld(true); gateLampU.gToT.value.copy(site.matrixWorld).invert();   // the plaster asks where the gate's red room is; the gate sets the same, but seen alone this part has no gate
  site.userData.tris = w.tris; return site;
}
export const meta = {
  id: 'persepolis-site/stair-fort', name: { fa: 'باروی گرد پلکان بزرگ', en: 'The fortification round the Great Stairway' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 40, d: 90, h: 11.3 }, sources: ['places/persepolis-site/NOTES.md#the-fortification-round-the-great-stairway'], budget: { tris: 20000 },
};
export function build(ctx = {}) { return stairFort(ctx.era || 'complete'); }
