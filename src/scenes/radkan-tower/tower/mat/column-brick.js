// The half-columns' brickwork: herringbone in one-brick steps, turned back at the column's middle line and at every eighth
// course, so that it closes into nested stepped lozenges (photos c45, a04, l01). The texture is one column wide.
import { brickMaps, wallMaterial, once, stainsOut } from './shared.js';
export const meta = {
  id: 'radkan-tower/column-brick', name: { fa: 'آجرکاری جناغی نیم‌ستون', en: 'Herringbone column brickwork' }, kind: 'material', place: 'radkan-tower', made: 'code',
  sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos c45, a04, l01'],
};
export const TILE = { w: 1.32, h: 2.64 };   // pi x 0.42 round the column; three lozenges high
const N = 4, NX = 24, NY = 48, C = TILE.w / NX;
export function build(ctx) {
  return once(ctx, 'columnBrick', () => wallMaterial(brickMaps({ ...TILE, px: 1024, py: 2048, seed: 21, mortar: [222, 196, 160], relief: 0.02, jit: 0.0045, bevel: 0.006, worn: 0.3, grain: 0.1, fill: 0.2, cav: 0.28, stain: 0.3 }, (brick, r) => {
    // which brick is cell (i, j) of? Cells are one brick's thickness; i from the middle line out, j from a turning course up
    const own = (gx, gy) => {
      const i = gx < NX / 2 ? NX / 2 - 1 - gx : gx - NX / 2, side = gx < NX / 2 ? 0 : 1, J = gy % 16, j = J < 8 ? J : 15 - J, d = (((i - j) % (2 * N)) + 2 * N) % (2 * N);
      const half = Math.floor(gy / 8); return d < N ? `h${side}|${half}|${j}|${i - d}` : `v${side}|${half}|${i}|${j + (d - N)}`;
    };
    const B = new Map();
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const k = own(x, y), b = B.get(k); if (b) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } else B.set(k, [x, y, x, y]); }
    for (const [x0, y0, x1, y1] of B.values()) {
      const v = 0.94 + r() * 0.11, k = r(), col = k < 0.14 ? [204 * v, 156 * v, 114 * v] : k < 0.36 ? [220 * v, 184 * v, 142 * v] : [213 * v, 172 * v, 130 * v], g = 0.0055;
      brick(x0 * C + g, y0 * C + g, (x1 - x0 + 1) * C - 2 * g, (y1 - y0 + 1) * C - 2 * g, col, r() < 0.05 ? 0.45 : 0.82 + r() * 0.18);
    }
  }), stainsOut(ctx), { bump: 1.2 }));
}
