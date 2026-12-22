// The two brick stairs from the galleries down to the corridor under the deck, one on either side, in the 16th pier from the
// south (their place from the plan; their steepness and doors are estimated: 17 risers of 26 cm).
import { Mesh } from 'three';
import { FLOOR, PLATFORM, PIER_LEDGE, MID, STAIR_PIER, BACK_D, archH, layout, Fabric } from './kit.js';
import { HALF, RISE, DOOR_TOP } from './corridor.js';
import { shared } from './context.js';
export const meta = {
  id: 'si-o-se-pol/stairs', name: { fa: 'پله‌های راهروی زیر پل', en: 'Stairs to the lower corridor' }, kind: 'building-part', place: 'si-o-se-pol', made: 'code',
  size: { w: 1.4, d: 11.6, h: 5 }, sources: ['places/si-o-se-pol/NOTES.md#the-corridor'], budget: { tris: 3000 },
};
export const STAIR = { half: 0.55, z0: -1.1, z1: MID + HALF, n: 17 };
export function stairsGeometry(L = layout(), plain = false) {
  const F = new Fabric(), c = L.piers[STAIR_PIER].c, { half, z0, z1, n } = STAIR, x0 = c - half, x1 = c + half, rise = (FLOOR - PLATFORM) / n, run = (z0 - z1) / (n - 1);
  const o = { mat: 1, glow: 0.3, ao: 0.45 }, zc = (y) => { if (y <= PIER_LEDGE) return HALF; let a = 0, b = HALF; for (let k = 0; k < 20; k++) { const m = (a + b) / 2; if (PIER_LEDGE + archH(m, 2 * HALF, RISE) > y) a = m; else b = m; } return a; };
  for (const g of [1, -1]) {
    const Z = (z) => MID + g * (z - MID);
    for (let k = 0; k < n; k++) {
      const y = FLOOR - rise * (k + 1), a = Z(z0 - run * k), b = Z(z0 - run * (k + 1)), last = k === n - 1;
      if (!last) F.quad([x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b], [x0, a], [x1, a], [x1, b], [x0, b], { mat: 0, glow: 0.2, ao: 0.5 });
      if (!plain) F.quad([x0, y, a], [x1, y, a], [x1, y + rise, a], [x0, y + rise, a], [x0, y], [x1, y], [x1, y + rise], [x0, y + rise], o);
    }
    if (plain) { F.quad([x0, PLATFORM, Z(z1)], [x1, PLATFORM, Z(z1)], [x1, PLATFORM, Z(z1 - 0.6)], [x0, PLATFORM, Z(z1 - 0.6)], [0, 0], [0, 0], [0, 0], [0, 0]); continue; }
    // the shaft's side walls, down to the passage and round its vault; the sloping ceiling and the bench over it on the deck
    for (const x of [x0, x1]) {
      F.quad([x, -0.3, Z(z0)], [x, -0.3, Z(z1)], [x, FLOOR, Z(z1)], [x, FLOOR, Z(z0)], [z0, -0.3], [z1, -0.3], [z1, FLOOR], [z0, FLOOR], o);
      for (let k = 0; k < 6; k++) { const ya = PIER_LEDGE + (DOOR_TOP - PIER_LEDGE) * k / 6, yb = PIER_LEDGE + (DOOR_TOP - PIER_LEDGE) * (k + 1) / 6; F.quad([x, ya, Z(z1)], [x, ya, Z(MID + zc(ya))], [x, yb, Z(MID + zc(yb))], [x, yb, Z(z1)], [z1, ya], [MID + zc(ya), ya], [MID + zc(yb), yb], [z1, yb], o); }
    }
    F.quad([x0, DOOR_TOP, Z(MID + zc(DOOR_TOP) - 0.02)], [x1, DOOR_TOP, Z(MID + zc(DOOR_TOP) - 0.02)], [x1, DOOR_TOP, Z(z1 + 0.35)], [x0, DOOR_TOP, Z(z1 + 0.35)], [x0, 0], [x1, 0], [x1, 0.6], [x0, 0.6], o);
    F.quad([x0, DOOR_TOP, Z(z1 + 0.35)], [x1, DOOR_TOP, Z(z1 + 0.35)], [x1, FLOOR + 0.3, Z(-BACK_D + 0.38)], [x0, FLOOR + 0.3, Z(-BACK_D + 0.38)], [x0, 0], [x1, 0], [x1, 3], [x0, 3], o);
    F.box(x0 - 0.35, x1 + 0.35, FLOOR - 0.1, FLOOR + 0.45, Z(-BACK_D), Z(-3.45), { mat: 0, glow: 0.05, ao: 0.9 }, 'y0');
  }
  return F.geometry();
}
export function build(ctx) { const S = shared(ctx), m = new Mesh(stairsGeometry(S.L), S.fabric); m.receiveShadow = true; return m; }
