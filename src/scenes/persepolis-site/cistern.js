// The rock-cut cistern on the slope behind the eastern fortification: a square shaft 4.15 m wide cut straight down in the living rock, some 24 m deep where the excavators stopped, its edge cut to seat three beams; a parapet of rock along its
// eastern edge, behind it a level place 2.60 x 6.15 m under a cut face 2.95 m high (M: the excavation report, pages 212-213; its place: fig. 21, ±2 m; its mouth 21-22 m over the datum; this model's slope lies 2 m lower here). Today an iron grating lies over it. As built: planks
// on beams with an opening to draw water (the report's own thought). Water stands in it 9 m down here (A).
import { BoxGeometry, Mesh, MathUtils } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { SB, vn } from './tachara-geo.js';
import { taPlain } from './tachara-ground.js';
import { FORT } from './edge-light.js';
import { put } from './mudworks.js';

export const CI = { x: 322, z: 233.2, w: 4.15, y: 7.6, r: 7.6 };
const mix = MathUtils.lerp, ss = MathUtils.smoothstep;
// the ground round it, levelled: tomb-land.js lies under this one within r
export const cisternY = (x, z, g) => mix(CI.y, g, ss(Math.max(Math.abs(x - CI.x), Math.abs(z - CI.z)), 4.2, CI.r - 0.6));
export const nearCistern = (x, z) => Math.max(Math.abs(x - CI.x), Math.abs(z - CI.z));
export function cistern(era = 'today', groundAt) {
  const C = era === 'complete', site = terraceGroup('court-cistern'), b = new SB(), h = CI.w / 2, { x: X, z: Z, y: Y, r: R } = CI;
  // the rock round the mouth, in four sheets
  for (const [x0, x1, z0, z1] of [[-R, R, -R, -h], [-R, R, h, R], [-R, -h, -h, h], [h, R, -h, h]]) b.grid((s, t) => { const x = X + x0 + (x1 - x0) * s, z = Z + z0 + (z1 - z0) * t, d = nearCistern(x, z); return [x, cisternY(x, z, groundAt(x, z, C)) + 0.05 + 0.1 * (vn(x * 0.9, z * 0.9, 3) - 0.5) * ss(d, h, h + 1) * (d < R - 0.1 ? 1 : 0), z]; }, Math.ceil((x1 - x0) / 0.8), Math.ceil((z1 - z0) / 0.8), [0, 1, 0], 0.5, 0.9);
  // the shaft, pick-dressed, its ledges for the beams
  for (const [n, f] of [[[1, 0, 0], (s, y) => [X - h, y, Z - h + CI.w * s]], [[-1, 0, 0], (s, y) => [X + h, y, Z - h + CI.w * s]], [[0, 0, 1], (s, y) => [X - h + CI.w * s, y, Z - h]], [[0, 0, -1], (s, y) => [X - h + CI.w * s, y, Z + h]]]) b.grid((s, t) => { const y = Y + 0.05 - 11 * t, p = f(s, y), q = 0.07 * (vn(p[0] * 2.2, y * 2.6, p[2] * 2.2) - 0.5); return [p[0] + n[0] * q, y, p[2] + n[2] * q]; }, 10, 26, n, 0.4, 1);
  // the parapet of rock in the east, the level place's cut face behind it
  b.rock(X + h, X + h + 0.55, Y - 0.2, Y + 0.55, Z - h - 0.4, Z + h + 0.4, { id: 0.4, fin: 1, amp: 0.06, wear: 0.05, step: 0.4, seed: 3 });
  put(site, FORT, b, FORT.stone({ seed: 6.6, tint: [1.02, 0.93, 0.82] }), 'court-cistern-rock');
  const water = new Mesh(new BoxGeometry(CI.w, 0.05, CI.w).translate(X, Y - 9, Z), FORT.lit(taPlain(0x0d1413, 0.12))); FORT.hook(water); site.add(water);
  const L = []; if (C) for (const e of [-h + 0.2, 0, h - 0.2]) L.push(new BoxGeometry(0.45, 0.55, CI.w + 0.9).translate(X + e, Y + 0.12, Z)); else { for (let i = 0; i <= 26; i++) L.push(new BoxGeometry(0.025, 0.05, CI.w + 0.3).translate(X - h + CI.w * i / 26, Y + 0.14, Z)); for (let i = 0; i <= 4; i++) L.push(new BoxGeometry(CI.w + 0.3, 0.06, 0.05).translate(X, Y + 0.1, Z - h + CI.w * i / 4)); }
  if (C) for (let i = 0; i < 17; i++) for (const [z0, z1] of i > 5 && i < 11 ? [[-h - 0.3, -0.7], [0.7, h + 0.3]] : [[-h - 0.3, h + 0.3]]) L.push(new BoxGeometry(0.24, 0.05, z1 - z0).translate(X - h + 0.125 + i * 0.2443, Y + 0.43, Z + (z0 + z1) / 2));
  const g = new Mesh(mergeGeometries(L), C ? FORT.ground('beam', { color: 0xd8cfc6 }) : FORT.lit(taPlain(0x5b5148, 0.7))); g.name = 'court-cistern-cover'; FORT.casts(g); FORT.hook(g); site.add(g); return site;
}
export const meta = {
  id: 'persepolis-site/cistern', name: { fa: 'آب‌انبار کنده در کوه', en: 'The rock-cut cistern' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 15, d: 15, h: 11 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 6000 },
};
export async function build(ctx = {}) { const { groundAt } = await import('./tomb-land.js'); return cistern(ctx.era, groundAt); }
