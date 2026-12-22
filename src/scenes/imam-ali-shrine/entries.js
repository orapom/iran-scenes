// The rhythm of the shrine's north and south faces (p01), and so where the riwaqs are entered from the courts: shared
// by the outside (block.js), the inside (riwaq.js) and the map (sitemap.js). No three.js here.
import { BLOCK, COURT } from './plan.js';

export const IWAN_W = 6.6, IWAN_AT = 0.1;            // the great side iwans: the width of their bay, their axis
// where the riwaq is entered from the north and south courts (x): the great iwan and the bay on either side of it
export const ENTRIES = [];
export const facade = () => {                              // bays along a side face from the east corner westward: { x, w, kind }
  const e = BLOCK.x1, a = IWAN_AT + IWAN_W / 2, b = IWAN_AT - IWAN_W / 2, out = [];
  // two bays to the east (p01: a passage 6.5 m from the axis and a wide niche at 12.8 m; a11: the small door and the great striped
  // doorway at the corner), four to the west
  const wW = (b - COURT.x0) / 4, wide = 8.85;
  out.push({ x: e - wide / 2, w: wide, kind: 'entry', great: true }, { x: (e - wide + a) / 2, w: e - wide - a, kind: 'entry' });
  for (let i = 0; i < 4; i++) out.push({ x: b - (i + 0.5) * wW, w: wW, kind: i === 0 ? 'entry' : 'blind' });
  return out;
};
ENTRIES.push(...facade().filter((b) => b.kind === 'entry').map((b) => b.x), IWAN_AT);
