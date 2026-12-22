// The gatehouse in the castle's east wall: a squat block with a vaulted passage right through it, two leaves of studded
// timber standing open, and a guard room on either side. Known: the main entrance through the eastern wall, a gatehouse
// inside it covered with white plaster (the survey). Invented: the passage's exact form, the guard rooms and their things.
import { alone, KIND } from './chamber.js';
import { GATEHOUSE as B } from './plan.js';

export const meta = {
  id: 'alamut-castle/gatehouse', name: { fa: 'دروازه‌خانه', en: 'Gatehouse' }, kind: 'building', place: 'alamut-castle', made: 'code',
  size: { w: 10.2, d: 11.2, h: 8.5 }, sources: ['places/alamut-castle/NOTES.md#plan'], budget: { tris: 20000 },
};
export function buildGatehouse({ K, H }) {
  const y = B.y, zc = (B.z0 + B.z1) / 2, W = 2.6, ht = 4.2, white = [0.86, 0.83, 0.76], wood = [0.2, 0.125, 0.07], iron = [0.07, 0.065, 0.06];
  const gate = { u: zc, w: W, h: ht, y: 0 };
  H.shell(B, { open: [{ ...gate, side: 'e' }, { ...gate, side: 'w' }, { side: 'n', u: 19.5, w: 0.5, h: 1, y: 1.5, flat: true }], tone: [1.1, 0.96, 0.84], leg: 16 });
  // a brick band round the outer arch, stepped out a little from the stone
  for (let i = 0; i < 26; i++) {
    const t = -1 + 2 * (i + 0.5) / 26, u = t * (W / 2 + 0.22), yy = y + ht * 0.62 + Math.sqrt(Math.max(0, 1 - t * t)) * ht * 0.45;
    if (Math.abs(t) < 0.98) K.box(K.M, B.x1 + 0.05, zc + u, yy, yy + 0.42, [0, 1], [1, 0], 0.11, 0.06, [0.86, 0.68, 0.5], 1);
  }
  const x0 = B.x0, x1 = B.x1, side = (s) => (s > 0 ? [zc + W / 2 + 0.8, B.z1 - B.th] : [B.z0 + B.th, zc - W / 2 - 0.8]);
  const dx = 18.4, dw = 1.3, dh = 2.6;
  // the passage: open at both ends, a door to each guard room
  const lamps = [[17, y + 2.5, zc + W / 2 - 0.3, 1.6], [22, y + 2.5, zc - W / 2 + 0.3, 1.6]];
  const pas = H.room({ x0, x1, z0: zc - W / 2, z1: zc + W / 2, y, h: ht, wall: white, floor: [0.44, 0.39, 0.33], vault: { along: 'x', spring: ht - 1.6 }, lamps,
    open: [{ side: 'e', u: zc, w: W, h: ht, cut: false, s: 0.8 }, { side: 'w', u: zc, w: W, h: ht, cut: false, s: 0.8 },
      { side: 'n', u: dx, w: dw, h: dh, to: zc - W / 2 - 0.8, s: 0.05 }, { side: 's', u: dx, w: dw, h: dh, to: zc + W / 2 + 0.8, s: 0.05 }] });
  for (const L of lamps) { H.box(pas, L[0] - 0.12, L[0] + 0.12, L[1] - 0.34, L[1] - 0.28, Math.min(L[2], zc + Math.sign(L[2] - zc) * W / 2), Math.max(L[2], zc + Math.sign(L[2] - zc) * W / 2), wood, KIND.wood, { under: true }); H.lampAt(pas, L[0], L[1] - 0.28, L[2]); }
  // the two leaves, folded back against the passage walls just inside the arch: planks, iron straps and studs
  for (const s of [-1, 1]) {
    const zf = zc + s * (W / 2 - 0.02), zi = zf - s * 0.12, a = Math.min(zf, zi), b = Math.max(zf, zi);
    for (let i = 0; i < 5; i++) H.box(pas, x1 - 1.62 + i * 0.25, x1 - 1.62 + i * 0.25 + 0.24, y + 0.04, y + 2.95, a, b, wood.map((v) => v * (0.85 + 0.08 * ((i * 3) % 5))), KIND.wood);
    for (const h of [0.5, 1.5, 2.5]) {
      H.box(pas, x1 - 1.62, x1 - 0.38, y + h, y + h + 0.09, zi - s * 0.015 - 0.012, zi - s * 0.015 + 0.012, iron, KIND.metal);
      for (let i = 0; i < 9; i++) { const xx = x1 - 1.55 + i * 0.14; H.box(pas, xx - 0.022, xx + 0.022, y + h + 0.022, y + h + 0.066, zi - s * 0.045 - 0.02, zi - s * 0.045 + 0.02, iron, KIND.metal); }
    }
  }
  // the guard rooms: a bench of brick with a felt, spears and a shield, a water jar, a brazier's lamp
  for (const s of [-1, 1]) {
    const [z0, z1] = side(s), xa = x0 + B.th, xb = x1 - B.th, zw = s > 0 ? z1 : z0, L = [16.6, y + 1.6, zw - s * 0.25, 1.5];
    const open = [{ side: s > 0 ? 'n' : 's', u: dx, w: dw, h: dh, cut: false, s: 0.4 }]; if (s < 0) open.push({ side: 'n', u: 19.5, w: 0.5, h: 1, y: 1.5, flat: true, to: B.z0, s: 1 });
    const g = H.room({ x0: xa, x1: xb, z0, z1, y, h: 3, wall: white.map((v) => v * 0.92), lamps: [L], open, beams: 'z', floor: [0.4, 0.33, 0.26], floorKind: KIND.earth });
    H.box(g, 20.4, xb, y, y + 0.45, Math.min(zw, zw - s * 0.75), Math.max(zw, zw - s * 0.75), [0.66, 0.5, 0.36], KIND.brick);
    H.carpet(g, 20.5, xb - 0.1, Math.min(zw, zw - s * 0.72), Math.max(zw, zw - s * 0.72), y + 0.45, [0.3, 0.1, 0.07]);
    H.box(g, L[0] - 0.15, L[0] + 0.15, L[1] - 0.12, L[1] - 0.06, Math.min(zw, zw - s * 0.36), Math.max(zw, zw - s * 0.36), wood, KIND.wood, { under: true }); H.lampAt(g, L[0], L[1] - 0.06, L[2]);
    H.jar(g, xa + 0.45, zw - s * 0.45, y, 0.95);
    for (let i = 0; i < 5; i++) { const x = 17.4 + i * 0.22; H.lathe(g, x, zw - s * 0.07, y, [[0.016, 0], [0.016, 2.05], [0.04, 2.1], [0.004, 2.42]], i % 5 ? wood : iron, KIND.wood, 6); }
  }
}
export function build(ctx) { return alone(ctx, B.y, (o) => buildGatehouse(o)); }
