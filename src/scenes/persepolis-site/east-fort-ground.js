// The ground of the eastern fortification: the floor of the garrison's houses a little over the Treasury's street, and the flat tops of the towers and curtains as the restorers left them, running out into the slope behind.
// topY(x, z) is used by tomb-land.js, which lies under it.
import { MathUtils } from 'three';
import { terraceGroup } from './frame.js';
import { SB, vn } from './tachara-geo.js';
import { FORT } from './edge-light.js';
import { dryEarth, put } from './mudworks.js';
import { FE, faceAt } from './east-fort-plan.js';

const ss = MathUtils.smoothstep, mix = MathUtils.lerp;
export const inFort = (x, z) => x < 287 && ((z > 160 && z < 199.4) || (z > 205.4 && z < 320));
// the towers' level tops, meeting the slope's own ground (g) behind
export const topY = (x, z, g) => mix(mix(g, FE.top, z < 200 ? ss(z, 160, 167) : 1 - ss(z, 316, 321)), g, ss(x, 275.5, 286.5));
// the houses' floor from the street up to the fortification's foot; in the south it climbs as the old slope does, today through the houses, as built behind them
export const houseY = (x, z, g, C = false) => mix(mix(FE.street, FE.house, ss(x, 258.4, 262)), Math.max(FE.house, mix(FE.house, g, C ? ss(x, 271.2, 275.4) : ss(x, 262, 273))), ss(z, 317, 326));
export function eastFortGround(era = 'today', groundAt) {
  const C = era === 'complete', site = terraceGroup('east-fort-ground'), lo = new SB(), hi = new SB(), b = (x, z) => (C ? 0.02 : 0.1 * (vn(x * 0.4, z * 0.4, 3) - 0.5) + 0.03 * (vn(x * 1.5, z * 1.5, 6) - 0.5));
  const A = C ? [[205.6, 216.6, 275.8], [216.6, 236.2, 268.3], [236.2, 256, 275.8], [256, 275.6, 268.3], [275.6, 295.6, 275.8], [295.6, 315.2, 268.3], [315.2, 341, 275.8]] : [[205.6, 237.2, 269], [237.2, 245, 272], [245, 256, 275], [256, 275.5, 268.3], [275.5, 295.5, 275.8], [295.5, 315.3, 268.3], [315.3, 341, 273]];
  for (const [z0, z1, x1] of A) lo.grid((s, t) => { const x = 258.2 + (x1 + 0.3 - 258.2) * s, z = z0 - 0.1 + (z1 - z0 + 0.2) * t; return [x, houseY(x, z, groundAt(Math.max(x, 271), z, C), C) + b(x, z), z]; }, 12, Math.ceil((z1 - z0) / 1.6), [0, 1, 0], 0.5, 0);
  for (const [z0, z1] of [[160.2, 199.3], [205.5, C ? 316.8 : 320.5]]) hi.grid((s, t) => { const z = z0 + (z1 - z0) * t, f = z < 163.4 || z > 318 ? 271 : faceAt(z, C), x = f + 0.5 + (287 - f - 0.5) * s, g = groundAt(x, z, C); return [x, topY(x, z, g) + 0.03 + b(x, z) * 0.8, z]; }, 14, Math.ceil((z1 - z0) / 1.4), [0, 1, 0], 0.5, 0);
  const T = (q, n, o) => put(site, FORT, q, C ? FORT.ground('plaster', { foot: -50, top: 90, color: 0xcdbd9f }) : dryEarth(FORT, o), n, { casts: false });
  T(lo, 'east-fort-floor', { grass: 0.45, red: 0.7 }); T(hi, 'east-fort-top', { grass: 0.4, red: 0.75 }); return site;
}
export const meta = {
  id: 'persepolis-site/east-fort-ground', name: { fa: 'زمین استحکامات شرقی', en: 'The ground of the eastern fortification' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 30, d: 180, h: 7 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 12000 },
};
export async function build(ctx = {}) { const { groundAt } = await import('./tomb-land.js'); return eastFortGround(ctx.era, groundAt); }
