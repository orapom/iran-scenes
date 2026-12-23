// A TRIAL, never in the ordinary scene: ?trial=stairfort. The mud-brick wall that by the 1953 report "once protected the stairway and the Terrace entrance as far as the adjoining Gate of Xerxes" (p. 64): no trace of it is left; the report's
// estimate: about 10 m high over the edge of the stone; its "general course is suggested" on figs 21 and 26 (T: the broken lines there are its inner faces: a passage about 21 m wide from the stair's landing to the gate, the wall about 10 m
// thick round the stair's niche), "but its details are problematical"; the forecourt's size and how the wall met the gate are unknown. Ours (A): merlons, loopholes, where it ends north and south, no towers. The owner decides whether it stays.
import { Mesh, ShapeUtils, Vector2 } from 'three';
import { terraceGroup } from './frame.js';
import { SB } from './tachara-geo.js';
import { merlons } from './treasury-timber.js';
import { gateGroundMaterial } from './gate-ground.js';

const FOOT = -1.2, TOP = 10;
// the plan's lines moved onto the model's stairway and gate (+6 m east, -0.7 m); the outer faces a finger outside the parapet, which the wall takes in
export const RUNS = [
  { p: [[-7.64, -45.4], [17.4, -45.4], [17.4, -28], [29.5, -28], [29.5, -17.35], [21.5, -17.35], [21.5, -10.5], [7.95, -10.5], [7.56, -12.2], [7.56, -36.71], [-7.64, -36.71]], bare: [4, 5, 7] },
  { p: [[-9.04, 44.5], [17.4, 44.5], [17.4, 28.1], [29.5, 28.1], [29.5, 17.35], [21.5, 17.35], [21.5, 10.7], [7.95, 10.7], [7.56, 12.2], [7.56, 36.71], [-9.04, 36.71]], bare: [4, 5, 7] },
];
export function stairFort() {
  const site = terraceGroup('trial-stair-fort'), w = new SB(), slot = new SB();
  for (const { p, bare } of RUNS) {
    const P = p.map(([x, z]) => new Vector2(x, z)), turn = ShapeUtils.area(P) > 0 ? 1 : -1; for (const [a, b, c] of ShapeUtils.triangulateShape(P, [])) w.q([p[a][0], TOP, p[a][1]], [p[b][0], TOP, p[b][1]], [p[c][0], TOP, p[c][1]], [p[c][0], TOP, p[c][1]], [0, 1, 0], 0.5, 0);
    p.forEach(([x0, z0], i) => { const [x1, z1] = p[(i + 1) % p.length], L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L, out = [turn * ez, -turn * ex]; w.q([x0, FOOT, z0], [x1, FOOT, z1], [x1, TOP, z1], [x0, TOP, z0], [out[0], 0, out[1]], 0.5, 0); if (bare.includes(i)) return;
      merlons(w, x0, z0, x1, z1, TOP, [-out[0], -out[1]], { p: 1.4, h: 1.1, cope: 0.2, th: 0.5 }); if (L > 6) for (let j = 0, n = Math.floor((L - 1.5) / 4.6); j < n; j++) { const s = (j + 0.5) * L / n, q = (a, h) => [x0 + ex * (s + a) + out[0] * 0.012, TOP + h, z0 + ez * (s + a) + out[1] * 0.012]; slot.q(q(-0.11, -3.6), q(0.11, -3.6), q(0.11, -2.2), q(-0.11, -2.2), [out[0], 0, out[1]], 0.1, 0); } });
  }
  const put = (b, m, n) => { const o = new Mesh(b.build(), m); o.name = n; o.castShadow = o.receiveShadow = true; site.add(o); return o; }; put(w, gateGroundMaterial('plaster', { foot: 0, top: TOP }), 'trial-stair-fort-wall'); put(slot, gateGroundMaterial('beam', { color: 0x2a221b }), 'trial-stair-fort-loopholes').userData.noCollide = true; return site;
}
export const meta = {
  id: 'persepolis-site/trial-stair-fort', name: { fa: 'آزمایش: باروی گرد پلکان بزرگ', en: 'Trial: the wall round the Great Stairway' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 39, d: 90, h: 11.3 }, sources: ['places/persepolis-site/NOTES.md#trial-the-wall-round-the-great-stairway'], budget: { tris: 20000 },
};
export function build() { return stairFort(); }
