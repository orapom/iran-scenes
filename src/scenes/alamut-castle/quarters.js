// Two rooms of the lower castle's living quarters: a dwelling room with its bedding, chest and niches, and a kitchen with a
// clay bread oven, a hand mill and pots. Known: living quarters and workshops were found in the dig, and small rooms of
// about 7 x 4.5 m stand in rows on the survey plan. Invented: these two rooms' place and all their things.
import { alone, KIND } from './chamber.js';
import { QUARTERS as B } from './plan.js';

export const meta = {
  id: 'alamut-castle/quarters', name: { fa: 'خانه‌ها و آشپزخانه', en: 'Living quarters and kitchen' }, kind: 'building', place: 'alamut-castle', made: 'code',
  size: { w: 11.2, d: 7.6, h: 4.5 }, sources: ['places/alamut-castle/NOTES.md#plan'], budget: { tris: 20000 },
};
export function buildQuarters({ H, R }) {
  const y = B.y, x0 = B.x0 + B.th, x1 = B.x1 - B.th, xm = (x0 + x1) / 2, z0 = B.z0 + B.th, z1 = B.z1 - B.th, wood = [0.21, 0.13, 0.075], mud = [0.62, 0.52, 0.4];
  const da = x0 + 1.3, db = x1 - 1.3, door = (u) => ({ side: 's', u, w: 1.3, h: 2.5, y: 0 }), win = (u) => ({ side: 's', u, w: 0.6, h: 0.9, y: 1.4 });
  H.shell(B, { open: [door(da), door(db), win(da + 1.8), win(db - 1.8)], tone: [1.08, 0.95, 0.84], leg: 14, wear: 0.4 });
  const mk = (a, b, d, w, wall, L) => { const rm = H.room({ x0: a, x1: b, z0, z1, y, h: 3, wall, beams: 'x', floor: [0.42, 0.33, 0.24], floorKind: KIND.earth, lamps: [L], open: [{ ...door(d), to: B.z1, s: 1.8 }, { ...win(w), to: B.z1, s: 3 }] }); return rm; };
  const shelfLamp = (rm, L, xw) => { H.box(rm, Math.min(L[0] - 0.14, xw), Math.max(L[0] + 0.14, xw), L[1] - 0.12, L[1] - 0.06, L[2] - 0.12, L[2] + 0.12, wood, KIND.wood, { under: true }); H.lampAt(rm, L[0], L[1] - 0.06, L[2]); };
  // the dwelling room (west)
  { const L = [x0 + 0.25, y + 1.5, z0 + 2, 2.2], b = xm - 0.35, rm = mk(x0, b, da, da + 1.8, [0.8, 0.76, 0.67], L); shelfLamp(rm, L, x0);
    H.carpet(rm, x0 + 0.5, b - 0.3, z0 + 0.9, z0 + 3.6, y, [0.34, 0.09, 0.06]);
    H.box(rm, x0 + 0.2, b - 1.3, y, y + 0.3, z0, z0 + 0.75, mud, KIND.earth); for (let k = 0; k < 4; k++) H.box(rm, x0 + 0.3, x0 + 1.9, y + 0.3 + k * 0.14, y + 0.43 + k * 0.14, z0 + 0.05, z0 + 0.65, [[0.34, 0.1, 0.07], [0.55, 0.48, 0.36], [0.1, 0.15, 0.2], [0.42, 0.26, 0.1]][k], KIND.earth);
    H.box(rm, b - 1.15, b - 0.1, y, y + 0.55, z0 + 0.1, z0 + 0.65, wood, KIND.wood); for (const x of [b - 1.0, b - 0.3]) H.box(rm, x, x + 0.05, y, y + 0.57, z0 + 0.09, z0 + 0.66, [0.08, 0.07, 0.06], KIND.metal);
    H.jar(rm, b - 0.4, z1 - 0.6, y, 0.8, [0.4, 0.3, 0.2]); H.lathe(rm, x0 + 1.9, z0 + 2.3, y + 0.03, [[0.1, 0], [0.2, 0.06], [0.21, 0.09], [0.001, 0.03]], [0.12, 0.4, 0.42], KIND.metal, 14); }
  // the kitchen (east)
  { const a = xm + 0.35, L = [x1 - 0.25, y + 1.5, z0 + 3.4, 2], rm = mk(a, x1, db, db - 1.8, [0.56, 0.49, 0.4], L); shelfLamp(rm, L, x1);
    const ox = x1 - 1.0, oz = z0 + 1.0; rm.lamps.push([ox, y + 1.2, oz, 1.6]);
    H.box(rm, ox - 0.95, x1, y, y + 0.55, z0, oz + 0.95, mud, KIND.earth); H.lathe(rm, ox, oz, y + 0.55, [[0.55, 0], [0.5, 0.2], [0.4, 0.42], [0.34, 0.44], [0.3, 0.42], [0.34, 0.1], [0.001, 0.05]], [0.5, 0.33, 0.21], KIND.earth, 18);
    H.lathe(rm, ox, oz, y + 0.66, [[0.3, 0], [0.12, 0.05], [0.001, 0.07]], [1.7, 0.5, 0.12], KIND.flame, 12);
    H.lathe(rm, a + 0.8, z0 + 2.7, y, [[0.36, 0], [0.36, 0.14], [0.3, 0.15], [0.3, 0.27], [0.05, 0.29], [0.04, 0.24], [0.001, 0.24]], [0.42, 0.4, 0.37], KIND.plaster, 18); H.lathe(rm, a + 1.02, z0 + 2.7, y + 0.27, [[0.02, 0], [0.02, 0.2]], wood, KIND.wood, 6);
    H.box(rm, a, a + 0.4, y + 1.2, y + 1.25, z0 + 0.2, z0 + 2.2, wood, KIND.wood, { under: true }); for (let k = 0; k < 6; k++) H.lathe(rm, a + 0.2, z0 + 0.4 + k * 0.32, y + 1.25, [[0.05, 0], [0.12, 0.06], [0.13, 0.1], [0.001, 0.04]], k % 2 ? [0.42, 0.27, 0.16] : [0.14, 0.38, 0.4], KIND.metal, 12);
    for (let k = 0; k < 3; k++) H.jar(rm, a + 0.4 + k * 0.62, z0 + 0.4, y, R(0.6, 0.85)); }
}
export function build(ctx) { return alone(ctx, B.y, (o) => buildQuarters(o)); }
