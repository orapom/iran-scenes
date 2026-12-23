// The harem's column: a bell base with its torus and a slim round wooden shaft. Measured (the report, fig. 107 G and H and p. 260): the base 0.78-0.80 m wide at the foot and 0.50-0.53 m high over the floor, the seat for the
// shaft 0.475-0.52 m across, the shaft as thick at its foot: 0.49 m taken here. The bell's carving is the Hadish's (hadish-columns.js) brought to this size; the shaft's slight taper: photograph treasury/cm/38 (A).
import { SB } from './tachara-geo.js';
export const BELL = { k: 0.785, top: 0.53, r: 0.243 };
// a round, smooth shaft from y0 to y1
export function turned(b, x, y0, y1, z, id = 0.5, n = 40) {
  const R = (t) => BELL.r * (1 - 0.13 * t), P = (i, t) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * R(t), y0 + (y1 - y0) * t, z + Math.sin(a) * R(t)]; }, N = (i) => { const a = i / n * Math.PI * 2; return [Math.cos(a), 0, Math.sin(a)]; };
  for (let i = 0; i < n; i++) { const a = P(i, 0), c = P(i + 1, 0), d = P(i + 1, 1), e = P(i, 1), p = N(i), q = N(i + 1); b.tri(a, d, c, p, q, q, id, 0); b.tri(a, e, d, p, p, q, id, 0); }
}
export const meta = {
  id: 'persepolis-site/harem-column', name: { fa: 'ستون چوبی حرم‌سرا', en: 'The harem\'s wooden column' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 0.8, d: 0.8, h: 5.4 }, sources: ['src/scenes/persepolis-site/PLAN.md#the-harem-again-23-december-2026'], budget: { tris: 12000 },
};
export async function build(ctx = {}) {
  const [{ Group, Mesh }, { columnGeo }, { stone, painted, ground }, { bracket }] = await Promise.all([import('three'), import('./hadish-columns.js'), import('./treasury-stone.js'), import('./treasury-timber.js')]), g = new Group(), b = new SB(), C = ctx.era === 'complete';
  turned(b, 0, BELL.top - 0.02, 5.37, 0); bracket(b, 0, 5.37, 0); g.add(new Mesh(columnGeo({ h: 0.68, whole: true }).scale(BELL.k, BELL.k, BELL.k), stone({ fresh: C })), new Mesh(b.build(), C ? ground('beam', { color: 0xe6dcd2, upright: true }) : painted([0.36, 0.055, 0.056]))); return g;
}
