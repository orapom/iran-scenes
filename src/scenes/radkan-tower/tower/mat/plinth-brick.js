// The plinth's bond: pairs of stretchers with a small upright bow-tie brick between them, each row half a step along
// (photos c25, o10). Counted on photo c48: 12 steps to a
// face and 23 rows, so one step is 0.275 m and one row 0.107 m; the mortar set back about 1.3 cm.
import { brickMaps, wallMaterial, once, stainsOut } from './shared.js';
export const meta = {
  id: 'radkan-tower/plinth-brick', name: { fa: 'آجرچینی پاپیونی ازاره', en: 'Bow-tie plinth brickwork' }, kind: 'material', place: 'radkan-tower', made: 'code',
  sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos c25, o10'],
};
export const TILE = { w: 1.0985, h: 0.852 };
export function build(ctx) {
  return once(ctx, 'plinthBrick', () => wallMaterial(brickMaps({ ...TILE, px: 1024, seed: 11, mortar: [204, 172, 134], relief: 0.013, jit: 0.0028, bevel: 0.0035, cav: 0.22, worn: 0.16, grain: 0.07, fill: 0.15 }, (brick, r, shape) => {
    const S = TILE.w / 4, R = TILE.h / 8;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
      const x = (i + (j % 2) / 2) * S, y = j * R, tone = () => { const v = 0.95 + r() * 0.1, k = r(); return k < 0.12 ? [204 * v, 154 * v, 112 * v] : k < 0.3 ? [222 * v, 184 * v, 142 * v] : [214 * v, 172 * v, 130 * v]; };
      for (const k of [0, 1]) brick(x + 0.042 + r() * 0.003, y + 0.006 + k * 0.0515, 0.226 - r() * 0.006, 0.0425, tone(), 0.92 + r() * 0.08);
      // the bow-tie: two lozenges run together, pinched at the middle
      const cx = x + 0.02, cy = y + 0.054, a = 0.0155, b = 0.046, t = (r() - 0.5) * 0.1, c = [0, -b, a, -b * 0.62, a * 0.95, -b * 0.3, a * 0.5, 0, a, b * 0.35, a * 0.9, b * 0.66, 0, b, -a, b * 0.62, -a * 0.95, b * 0.3, -a * 0.5, 0, -a, -b * 0.35, -a * 0.9, -b * 0.66];
      const p = []; for (let q = 0; q < c.length; q += 2) p.push(cx + c[q] - c[q + 1] * t, cy + c[q + 1] + c[q] * t); const v = 0.86 + r() * 0.2; shape(p, [212 * v, 166 * v, 124 * v], 1);
    }
  }), stainsOut(ctx), { bump: 1.15 }));
}
