// The storerooms in the lower castle: a row of four small brick-vaulted cells opening on the court, as the survey plan
// shows rows of small equal rooms along the wall. The chronicle that describes the castle after 1256 tells of stores
// of wine, vinegar and honey kept in galleries and tanks: here in great jars, with grain in sacks and bins, oil and firewood.
// Known: rows of small rooms, the stores. Invented: which room held what, the shelves and the sacks.
import { alone, KIND } from './chamber.js';
import { STORES as B } from './plan.js';

export const meta = {
  id: 'alamut-castle/storerooms', name: { fa: 'انبارها', en: 'Storerooms' }, kind: 'building', place: 'alamut-castle', made: 'code',
  size: { w: 21.2, d: 9, h: 6 }, sources: ['places/alamut-castle/NOTES.md#plan', 'places/alamut-castle/NOTES.md#stores'], budget: { tris: 45000 },
};
export function buildStorerooms({ H, R }) {
  const y = B.y, pw = 0.8, x0 = B.x0 + B.th, x1 = B.x1 - B.th, w = (x1 - x0 - pw * (B.n - 1)) / B.n, z0 = B.z0 + B.th, z1 = B.z1 - B.th, wood = [0.2, 0.125, 0.07];
  const cells = Array.from({ length: B.n }, (_, i) => { const a = x0 + i * (w + pw); return { a, b: a + w, c: a + w / 2 }; });
  H.shell(B, { open: cells.map((c) => ({ side: 's', u: c.c, w: 1.4, h: 2.7, y: 0 })), tone: [1.04, 0.95, 0.86], leg: 12 });
  cells.forEach((c, i) => {
    const L = [c.b - 0.3, y + 1.75, z0 + 2.4, 2.2];
    const rm = H.room({ x0: c.a, x1: c.b, z0, z1, y, h: 4, wall: [0.62, 0.46, 0.33], wallKind: KIND.brick, floor: [0.36, 0.28, 0.2], floorKind: KIND.earth, jamb: [0.62, 0.46, 0.33], jambKind: KIND.brick,
      vault: { along: 'z', spring: 2 }, dado: { h: 1.1, col: [0.66, 0.6, 0.51], kind: KIND.plaster }, lamps: [L], open: [{ side: 's', u: c.c, w: 1.4, h: 2.7, to: B.z1, s: 1.6 }] });
    H.box(rm, L[0] - 0.14, c.b, L[1] - 0.12, L[1] - 0.06, L[2] - 0.12, L[2] + 0.12, wood, KIND.wood, { under: true }); H.lampAt(rm, L[0], L[1] - 0.06, L[2]);
    // a door leaf standing open inside
    H.box(rm, c.c + 0.72, c.c + 0.8, y + 0.02, y + 1.95, z1 - 1.3, z1 - 0.02, wood, KIND.wood);
    if (i === 0 || i === 2) {   // great jars bedded in a bench of clay along both sides and the back
      for (const [bx0, bx1] of [[c.a, c.a + 1.05], [c.b - 1.05, c.b]]) H.box(rm, bx0, bx1, y, y + 0.35, z0, z1 - 1.8, [0.45, 0.36, 0.27], KIND.earth);
      for (let k = 0; k < 5; k++) for (const xx of [c.a + 0.53, c.b - 0.53]) { if (xx > c.c && k === 2) continue; const h = R(1.05, 1.35), z = z0 + 0.6 + k * 0.98; H.jar(rm, xx, z, y + 0.12, h, [R(0.36, 0.5), R(0.24, 0.3), R(0.14, 0.2)]); H.lathe(rm, xx, z, y + 0.12 + h, [[h * 0.22, -0.02], [h * 0.23, 0.03], [0.03, 0.06], [0.03, 0.11], [0.001, 0.12]], wood, KIND.wood, 12); }
    } else if (i === 1) {        // grain: sacks piled two and three high, a bin of clay
      for (let k = 0; k < 6; k++) for (let j = 0; j < (k % 3 === 1 ? 3 : 2); j++) { const z = z0 + 0.55 + k * 0.82, h = 0.42; H.lathe(rm, c.a + 0.62 + R(-0.06, 0.06), z, y + j * h, [[0.3, 0], [0.42, 0.08], [0.44, 0.22], [0.38, 0.38], [0.1, 0.44], [0.07, 0.5]], [R(0.46, 0.56), R(0.38, 0.45), R(0.26, 0.31)], KIND.earth, 12); }
      H.box(rm, c.b - 1.15, c.b, y, y + 0.95, z0, z0 + 1.7, [0.5, 0.41, 0.31], KIND.earth); H.box(rm, c.b - 1.05, c.b - 0.1, y + 0.95, y + 0.99, z0 + 0.1, z0 + 1.6, [0.6, 0.45, 0.22], KIND.earth);
    } else {                     // firewood in stacked logs, oil jars on a shelf
      for (let j = 0; j < 7; j++) for (let k = 0; k < 14 - (j % 2); k++) { const z = z0 + 0.12 + k * 0.2 + (j % 2) * 0.1, yy = y + j * 0.175, q = R(0.07, 0.1), cc = [R(0.2, 0.32), R(0.14, 0.2), R(0.09, 0.12)]; H.box(rm, c.a + R(0, 0.08), c.a + 1.1 + R(-0.1, 0.1), yy, yy + q * 1.8, z - q, z + q, cc, KIND.wood); }
      H.box(rm, c.b - 0.5, c.b, y + 1.1, y + 1.16, z0 + 0.2, z0 + 2, wood, KIND.wood, { under: true }); for (let k = 0; k < 4; k++) H.jar(rm, c.b - 0.26, z0 + 0.45 + k * 0.42, y + 1.16, R(0.32, 0.4), [0.3, 0.22, 0.14]);
      for (let k = 0; k < 3; k++) H.jar(rm, c.b - 0.45, z0 + 0.5 + k * 0.85, y, R(0.7, 0.85));
    }
  });
}
export function build(ctx) { return alone(ctx, B.y, (o) => buildStorerooms(o)); }
