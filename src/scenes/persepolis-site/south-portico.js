// The two porticoes of Building A on the southern plain: 28 columns in the north (2 x 14), 16 in the south (2 x 8), one more in the south-eastern room. Known (the dig of 2018, newsletter 19, pp. 4-9: M): grey foundation blocks level with the
// floor, on them bases of BLACK limestone in two steps, 79 x 79 x 16 and 62 x 62 x 13 cm, under a cushion 6 cm thick; no shaft or capital found, so they were very probably of wood (the diggers' opinion). Today 28 foundations and five bases stand in the
// north, ten and seven in the south; which of them carry a base is ours. The row of engaged half-columns on the wall of the eastern street stands out 20 cm, each a metre along its curve; it was painted once, the colours are not known.
import { SB, rnd } from './tachara-geo.js';
import { SOUTH } from './edge-light.js';
import { cushion } from './garrison-columns.js';
import { shaft, bracket, CAP } from './treasury-timber.js';
import { put } from './mudworks.js';

export function portico(site, C, Y, P, top) {
  const grey = new SB(), black = new SB(), wood = new SB(), r = rnd(28.1), out = [], sq = (b, x, z, a, y0, y1, o) => b.box(x - a, x + a, y0, y1, z - a, z + a, { id: r(), skip: '-y', ...o });
  const one = (x, z, base) => { const y = Y(x, z); C ? sq(grey, x, z, 0.52, y - 0.2, y + 0.062) : grey.rock(x - 0.5, x + 0.5, y - 0.2, y + 0.09, z - 0.5, z + 0.5, { id: r(), fin: 0.7, amp: 0.03, wear: 0.04, step: 0.4, seed: x + z }); const f = y + (C ? 0.062 : 0.08); if (!base) return;
    sq(black, x, z, 0.395, f, f + 0.16, { fin: C ? 0.05 : 0.4 }); sq(black, x, z, 0.31, f + 0.16, f + 0.29, { fin: C ? 0.05 : 0.4 }); cushion(black, x, f + 0.29, z, { r: 0.29, h: 0.06, seat: 0.22, id: r(), worn: C ? 0 : 0.8, seed: x }); out.push([x, z, C ? top - f : 0.36]);
    if (C) { const yb = top - 1.42; shaft(wood, x, f + 0.35, yb - CAP.h, z, 0.21, 14, r()); bracket(wood, x, yb - CAP.h, z, 'u', { id: r(), far: true, k: 1 }); } };
  P.n.forEach(([x, z], i) => one(x, z, C || [2, 5, 11, 17, 24].includes(i))); P.s.forEach(([x, z], i) => { if (C || i < 8 || i === 8 || i === 13) one(x, z, C || [0, 1, 2, 4, 5, 6, 8].includes(i)); }); P.room.forEach(([x, z]) => one(x, z, true));
  put(site, SOUTH, grey, SOUTH.stone({ fresh: C, seed: 4.6, tint: [1.08, 1.04, 0.98] }), 'south-portico-foundations', { noCollide: true }); { const m = SOUTH.stone({ fresh: C, seed: 7.7 }); m.color.multiplyScalar(C ? 0.2 : 0.36); if (!C) m.color.b *= 1.22; put(site, SOUTH, black, m, 'south-portico-bases', { noCollide: true }); } if (C) put(site, SOUTH, wood, SOUTH.beam ??= SOUTH.ground('beam', { color: 0xd8cfc6 }), 'south-portico-shafts', { noCollide: true });
  return out;
}
// the half-columns along the eastern street: [x of the wall's face, z from, z to]
export function engaged(b, [x, z0, z1], y0, y1) { const n = Math.round((z1 - z0) / 0.98), p = (z1 - z0) / n; for (let i = 0; i < n; i++) { const c = z0 + (i + 0.5) * p; b.grid((s, t) => { const a = (s - 0.5) * 2; return [x - 0.02 + 0.22 * Math.sqrt(Math.max(0, 1 - a * a)), y0 + (y1 - y0) * t, c + a * p * 0.49]; }, 10, 1, [1, 0, 0], 0.5, 0); b.grid((s, t) => { const a = (s - 0.5) * 2; return [x - 0.02 + 0.22 * Math.sqrt(Math.max(0, 1 - a * a)) * t, y1, c + a * p * 0.49]; }, 10, 1, [0, 1, 0], 0.5, 0); } }
export const meta = {
  id: 'persepolis-site/south-portico', name: { fa: 'ایوان‌های ستون‌دار بنای A', en: 'The porticoes of Building A' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 50, d: 53, h: 4.6 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 90000 },
};
export async function build(ctx = {}) { const { Group } = await import('three'), { PORTICO } = await import('./south-houses-plan.js'), g = new Group(); portico(g, ctx.era !== 'today', () => 0, PORTICO, 4.6); return g; }
