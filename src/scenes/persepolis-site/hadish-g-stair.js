// The small stair in Palace G's north-western corner as built: five steps, 2.00 m wide, going up from the Apadana's southern court to two mud-brick rooms that lay between it and the main building (the 1953 report, p. 274 and fig. 47; Yazdani 2012,
// pp. 159 and 171: M; its place off the report's plan, fig. 21, +-0.5 m). On either side of its foot stood a bull of stone, free, a pillar under its belly: a torso lay 3.80 m north of the steps, a piece of the second by the palace of Darius (T).
// Ours: that the two faced north, the rooms' height, that they opened on one another. The stair's parapet is a reused piece, so its date is open. Today: the five steps at the hill's foot, as they lay bare in the 1930s (P 59156).
import { yC, PG, HD } from './hadish-plan.js';
import { stone, casts, hook } from './hadish-stone.js';
import { statue } from './beast-statues.js';

const L = 0.34, R = 0.14;
export const NW = { u0: -24.3, u1: -22.3, foot: -87.6, door: 6 * R + 2.35 };   // in the Hadish's frame; door: its head over the court
export function smallStair(g, b, mud, n) {
  const id = (s, y, d) => [s, y, d]; b.at(id); mud.at(id); const fl = yC + 6 * R, top = PG.y - 0.3, { u0, u1 } = NW;
  for (let i = 0; i < 5; i++) b.box(u0, u1, yC - 0.2, yC + (i + 1) * R, n - (5 - i) * L, n - (4 - i) * L, { id: 0.2 + i * 0.13, skip: '-y' }); b.box(u0, u1, yC - 0.2, fl, n, n + 1.35, { id: 0.6, skip: '-y' });
  for (const [a, c] of [[u0 - 0.42, u0], [u1, u1 + 0.42]]) { b.box(a, c, yC - 0.2, fl + 0.55, n - 5 * L - 0.1, n - 0.002, { id: 0.35, skip: '-y' }); }
  // the two rooms under the platform's level: floors, walls, the doorway between them
  const X0 = -24.55, X1 = -19.4, V = [n + 1.3, n + 4.4, n + 5.7, n + 11.2]; mud.box(X0, X1, yC, fl, V[0], V[3], { skip: '-y' }); mud.box(X1, X1 + 1.2, yC, top, V[0], V[3] + 1.2, { skip: '-y' }); mud.box(X0, X1, yC, top, V[3], V[3] + 1.2, { skip: '-y' });
  mud.box(X0, -23.1, fl, top, V[1], V[2], { skip: '-y' }); mud.box(-21.9, X1, fl, top, V[1], V[2], { skip: '-y' }); mud.box(-23.1, -21.9, fl + 2.1, top, V[1], V[2], {});
  mud.box(X0 + 0.02, X0 + 0.7, fl, fl + 0.45, V[2], V[3], { skip: '-y' });   // a bench along the inner room's wall
  const m = stone({ fresh: true, coat: true, seed: 5.2 }); return Promise.all([[u0 - 1.35, 0.42], [u1 + 1.35, 0.55]].map(([u, tone]) => statue('bull', m, { at: [u, yC, NW.foot - 1.6], turn: Math.PI / 2, tone }).then((o) => { casts(o); hook(o); g.add(o); })));
}
export function stepsToday(b, n) { for (let i = 0; i < 5; i++) b.rock(NW.u0 + 0.01 * i, NW.u1 - 0.02 * i, yC - 0.2, yC + (i + 1) * R - 0.01, n - (5 - i) * L, n - (4 - i) * L + 0.02, { id: 0.3 + i * 0.1, fin: 0.35, amp: 0.012, wear: 0.03, step: 0.35, seed: i * 2.7 }); }
export const meta = {
  id: 'persepolis-site/hadish-g-stair', name: { fa: 'پلکان کوچک کاخ G با دو گاو', en: 'Palace G\'s small stair with its two bulls' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 7, d: 16, h: 4.6 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 90000 },
};
export async function build() { const { Group, Mesh } = await import('three'), { SB } = await import('./tachara-geo.js'), { ground } = await import('./hadish-stone.js'), g = new Group(), b = new SB(), w = new SB(); await smallStair(g, b, w, HD.gN); g.add(new Mesh(b.build(), stone({ fresh: true })), new Mesh(w.build(), ground('plaster', { foot: yC, top: PG.y }))); return g; }
