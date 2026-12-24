// The timber walk of the Army Road, today only: planks laid across the way from the Gate of All Nations to the road's end, 4.9 m wide, 3.2 m for the last ten metres, where it passes a fallen drum; a branch goes off
// south-east to the court of the Hall of a Hundred Columns. Along the walls stand the lamps' small boxes, and two drums and three worked blocks lie by the way. Plan: the satellite (±0.4 m) and the base's
// pictures (refs official/tour-air/06-down, base-gallery/khiaban-sepahian--dji-0393).
import { Mesh } from 'three';
import { terraceGroup, topH } from './frame.js';
import { SB, rnd } from './tachara-geo.js';
import { taPlain } from './tachara-ground.js';
import { ROAD } from './hundred-stone.js';
import { Pipes } from './pipework.js';

export function roadWalk(era = 'today') {
  const site = terraceGroup('court-road-walk'); if (era === 'complete') return site;
  const deck = ROAD.ground('deck'), H = (x, z) => Math.max(0.03, topH(x, z)) + 0.17, put = (b, m, n, free) => { const e = new Mesh(b.build(), m); e.name = n; ROAD.hook(e); ROAD.casts(e); if (free) e.userData.noCollide = true; site.add(e); return e; };
  const strip = (b, x0, x1, z0, z1, f) => { const n = Math.ceil((x1 - x0) / 2.4), y = (x) => f(x, (z0 + z1) / 2); b.grid((s, t) => { const x = x0 + (x1 - x0) * s; return [x, y(x), z0 + (z1 - z0) * t]; }, n, 1, [0, 1, 0]); for (const [z, o] of [[z0, -1], [z1, 1]]) b.grid((s, t) => { const x = x0 + (x1 - x0) * s; return [x, y(x) - 0.16 * t, z]; }, n, 1, [0, 0, o]); for (const [x, o] of [[x0, -1], [x1, 1]]) b.q([x, y(x) - 0.16, z0], [x, y(x), z0], [x, y(x), z1], [x, y(x) - 0.16, z1], [o, 0, 0]); };
  { const b = new SB(); strip(b, 56.4, 146.2, -2.6, 2.3, H); strip(b, 146.2, 157.3, -0.9, 2.3, H); put(b, deck, 'court-road-walk-deck', true); }
  { const a = 0.81, c = Math.cos(a), s = Math.sin(a), O = [156.0, 1.0], g = (u, v) => [O[0] + u * c - v * s, O[1] + u * s + v * c], b = new SB(); strip(b, 0.4, 12.6, -1.6, 1.6, (u, v) => H(...g(u, v)) - 0.004); const e = put(b, deck, 'court-road-walk-branch', true); e.position.set(O[0], 0, O[1]); e.rotation.y = -a; }
  // drums and blocks by the way (kinds and places of the photographs; their shapes ours)
  const st = new SB(), r = rnd(2.2), drum = (x, z, a, R, L) => { const y = topH(x, z) + R * 0.93, C = Math.cos(a), S = Math.sin(a), m = (s, h, d) => [x + s * C - d * S, y + h, z + s * S + d * C]; st.at(m); const w = (s, q) => R * (1 - 0.05 * Math.sin(q * 3 + s * 2) * Math.sin(s * 3.1 + 1) - 0.03 * r() * 0); st.grid((s, t) => { const q = t * 6.2832, x9 = (s - 0.5) * L, k = w(x9, q); return [x9, Math.sin(q) * k, Math.cos(q) * k]; }, 6, 26, [0, 1, 0], r(), 0.7); for (const e of [-1, 1]) st.grid((s, t) => { const q = t * 6.2832, k = w(e * L / 2, q) * s; return [e * (L / 2 + 0.012 * Math.sin(s * 9 + q)), Math.sin(q) * k, Math.cos(q) * k]; }, 3, 26, [e, 0, 0], r(), 0.9); st.at((s, h, d) => [s, h, d]); };
  drum(148.6, -2.3, 0.12, 0.72, 2.0); drum(159.0, 0.35, -0.75, 0.78, 1.9);
  for (const [x, z, w, d, h] of [[157.2, 12.4, 2.0, 1.5, 1.35], [165.9, 6.6, 1.5, 1.9, 1.15], [153.9, 14.6, 1.7, 1.1, 1.05]]) st.rock(x - w / 2, x + w / 2, topH(x, z) - 0.1, topH(x, z) + h, z - d / 2, z + d / 2, { id: r(), fin: 1, amp: 0.13, wear: 0.12, step: 0.3, seed: x + z });
  put(st, ROAD.stone({ seed: 4.4, tint: [1.08, 1.0, 0.9] }), 'court-road-walk-stones');
  // the lamps' boxes at the walls' feet, the sign on its plinth by the seats' stair
  const g = new Pipes(); for (let x = 63; x < 146; x += 7) for (const z of [-3.6, 3.6]) g.box(x + (z > 0 ? 3.5 : 0), H(x, z) - 0.02, z, 0.42, 0.26, 0.3, 0.05); const e = g.mesh(ROAD.lit(taPlain(0x6f7d62, 0.6)), 'court-road-walk-lamps', { solid: false }); ROAD.hook(e); ROAD.casts(e); site.add(e);
  const w = new Pipes(); w.box(154.5, topH(154.5, -2.1) + 0.28, -2.1, 0.62, 0.56, 0.5, 0.2); const q = w.mesh(ROAD.lit(taPlain(0xb9b5a8, 0.85)), 'court-road-walk-plinth'); ROAD.hook(q); ROAD.casts(q); site.add(q);
  const s = new Pipes(); s.box(154.5, topH(154.5, -2.1) + 1.5, -2.1, 0.4, 2.0, 0.07, 0.2); const p = s.mesh(ROAD.lit(taPlain(0x5d7a72, 0.55)), 'court-road-walk-sign'); ROAD.hook(p); ROAD.casts(p); site.add(p);
  return site;
}
export const meta = {
  id: 'persepolis-site/road-walk', name: { fa: 'راه چوبی خیابان سپاهیان', en: 'The Army Road\'s timber walk' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 108, d: 14, h: 2.6 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 9000 },
};
export function build(ctx = {}) { return roadWalk(ctx.era); }
