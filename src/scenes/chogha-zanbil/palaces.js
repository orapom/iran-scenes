// The royal quarter in the city's east corner: the palace of the tombs with the five vaulted royal graves under its western
// halls, the second palace of which parts were found, the third with its two square courts (palace-plans.js).
// Tombs: brick stair down a narrow well, a brick vault with a steep, almost parabolic arch about 4 m wide and 4 m high,
// a low platform for the dead at its end (what lay on it is not shown) (NOTES.md#tombs).
import { Group } from 'three';
import { Mason, M } from './mason.js';
import { raise, blockPlan } from './blocks.js';
import { levelOf } from './temples.js';
import { SITES } from './plan.js';
import { PALACE1, PALACE1N, PALACE2, PALACE3, PIERS } from './palace-plans.js';
import { solo } from './solo.js';
import { lamp } from './lamps.js';
import { courtLife, roofLife } from './household.js';
import { furnishRooms, leaves, stoops } from './furnish.js';

export const meta = {
  id: 'chogha-zanbil/palaces', name: { fa: 'کاخ‌ها و آرامگاه‌های شاهی', en: 'The palaces and royal tombs' }, kind: 'building', place: 'chogha-zanbil', made: 'code',
  size: { w: 64, d: 61, h: 7 }, sources: ['NOTES.md#plan', 'NOTES.md#tombs'], budget: { tris: 90000 },
};
export const PALACES = [['palace1', PALACE1, 6.4, 0.9, 'کاخ گورها', 'Palace of the tombs'], ['palace1n', PALACE1N, 5.2, 0.5, 'اتاق‌های شمال کاخ گورها', 'Rooms north of the palace of the tombs'], ['palace2', PALACE2, 6.2, 0.7, 'کاخ دوم', 'Second palace'], ['palace3', PALACE3, 6.4, 0.8, 'کاخ سوم', 'Third palace'], ['piers', PIERS, 4.2, 0.8, 'سازهٔ دیوارهای ستبر (کاربرد ناشناخته)', 'Building of thick walls (use unknown)']];
// each grave: the middle of its vault and its length, in the first palace's frame; x0 is where the stair ends
export const TOMBS = [{ x: 1.5, z0: 29 }, { x: 11.3, z0: 28.5 }, { x: 6.1, z0: 33, short: true }, { x: 22.8, z0: 41.5 }, { x: 17.4, z0: 50.2, short: true }];
const DEEP = -5.6;

function tomb(m, t, now) {
  // stair well along +z from the hall's floor: 14 steps down, then a doorway and the vault
  const { x } = t, s0 = t.z0 - 5, s1 = t.z0, w = 0.62, L = t.short ? 6.4 : 11;
  m.on(['g', 'tomb'], () => { m.each((g, f) => { g.hole(f, x - w, x + w, s0, s1); g.fn(f, x - w, x + w, s0, s1, (lx, lz) => Math.ceil((s1 - lz) / (s1 - s0) * 20 - 1) / 20 * -DEEP + DEEP); }); });
  const q = m.quiet; m.quiet = true;
  for (let i = 0; i < 20; i++) { const a = s0 + (s1 - s0) * i / 20, b = a + (s1 - s0) / 20, y = DEEP * i / 20; m.box(x - w, x + w, y - 0.32, y, a, b + 0.03, { faces: 'tS', mat: M.brick, ao: 1 - i * 0.03 }); }
  m.box(x - w - 0.3, x - w, DEEP, 0.02, s0, s1, { faces: 'E', mat: M.brick, ao: 0.6 }); m.box(x + w, x + w + 0.3, DEEP, 0.02, s0, s1, { faces: 'W', mat: M.brick, ao: 0.6 });
  // the wall of the doorway, 1.8 m high
  m.box(x - 2.1, x - 0.5, DEEP, DEEP + 4.1, s1, s1 + 0.5, { faces: 'SN', mat: M.gypsum, ao: 0.5 }); m.box(x + 0.5, x + 2.1, DEEP, DEEP + 4.1, s1, s1 + 0.5, { faces: 'SN', mat: M.gypsum, ao: 0.5 });
  m.box(x - 0.5, x + 0.5, DEEP + 1.8, DEEP + 5.6, s1, s1 + 0.5, { faces: 'SNu', mat: M.gypsum, ao: 0.5 }); for (const g of [-1, 1]) m.box(g < 0 ? x - 0.52 : x + 0.5, g < 0 ? x - 0.5 : x + 0.52, DEEP, DEEP + 1.8, s1, s1 + 0.5, { faces: g < 0 ? 'E' : 'W', mat: M.gypsum, ao: 0.45 });
  m.at(x, s1 + 0.5, 90); m.vault(0, L, DEEP, 2.1, { kind: 'point', rise: 4.0, k: 16, mat: M.brick, ao: 0.42, n: 3 }); m.box(L, L + 0.2, DEEP, DEEP + 4.2, -2.1, 2.1, { faces: 'W', mat: M.brick, ao: 0.4 }); m.box(-0.5, L + 0.3, DEEP - 0.3, DEEP + 4.4, -2.3, 2.3, { faces: 'EWSNt', mat: M.brick, ao: 0.4 }); m.box(0, L, DEEP - 0.2, DEEP, -2.1, 2.1, { faces: 't', mat: M.pave, ao: 0.45 });
  m.quiet = q; m.back();
  m.on('tomb', () => m.each((g, f) => { g.box(f, x - 0.5, x + 0.5, s1, s1 + 0.55, DEEP); g.box(f, x - 1.75, x + 1.75, s1 + 0.5, s1 + 0.5 + L, DEEP); g.over(f, x - 0.5, x + 0.5, s1, s1 + 0.5, DEEP + 1.95, DEEP + 5); }));
  if (!now) { m.dy += DEEP; lamp(m, x - 2.0, s1 + 2.6, -90, 1.5, 7); if (!t.short) lamp(m, x + 2.0, s1 + 8, 90, 1.5, 7); m.dy -= DEEP; }
  // the platforms: one had two couches of brick under gypsum
  const e = s1 + 0.5 + L; m.on('tomb', () => { m.box(x - 1.7, x + 1.7, DEEP, DEEP + 0.34, e - 2.3, e - 0.2, { mat: M.gypsum, ao: 0.5 }); });
}

export function makePalaces(c) { const it = makePalaces.steps(c); for (;;) { const r = it.next(); if (r.done) return r.value; } }
makePalaces.steps = function* (c) {   // the same, stopping between its pieces
  const { feet, L, brick, era } = c, now = era === 'today', G = new Group(); G.name = 'palaces';
  for (const [id, plan, h, low] of PALACES) {
    const m = new Mason(feet, 500), s = SITES[id]; m.dy = levelOf(L, id, plan) + (now ? 0.27 : 0.2); m.at(s.at[0], s.at[1], s.rot);
    // the floors over the graves are cut where their stairs go down
    const P = blockPlan(plan); if (id === 'palace1') P.rooms = P.rooms.flatMap((r) => { let l = [r]; for (const t of TOMBS) l = l.flatMap((q) => split(q, t.x - 0.62, t.x + 0.62, t.z0 - 5, t.z0)); return l; });
    raise(m, P, { era, h, low, base: -1.6, inner: M.gypsum, lamp: 0.3, inLamp: 0.45, pitch: 1.4, bays: 4.4, dado: true, frames: true });
    if (!now) { if (id !== 'piers') roofLife(m, plan, h, id.length + id.charCodeAt(6)); plan.rooms.forEach((r, i) => { if (r.open && r.name) courtLife(m, r.r, plan.doors, i + id.charCodeAt(6)); }); }
    if (id === 'palace1') for (const t of TOMBS) tomb(m, t, now);
    if (!now && id !== 'piers') { furnishRooms(m, { ...plan, rooms: plan.rooms.filter(({ r }) => (r[2] - r[0]) * (r[3] - r[1]) > 11) }, { kind: 'palace', seed: id.charCodeAt(6), avoid: id === 'palace1' ? [...TOMBS.map((t) => [t.x - 1, t.z0 - 6, t.x + 1, t.z0 + 0.4]), [38.6, 8, 41, 10.3]] : [] }); leaves(m, plan, P.solid); stoops(m, P, feet.g); }
    if (!now && id === 'piers') stoops(m, P, feet.g);
    for (const r of plan.rooms) if (r.open && r.name) { const [a, b, d, e] = r.r; m.turned((a + d) / 2, (b + e) / 2, [[1.5, 0.02], [1.5, now ? 0.2 : 0.4], [0, now ? 0.2 : 0.4]], { mat: M.brick, hard: true }); }
    m.back(); m.dy = 0; c.lamps?.push(...(m.lamps || [])); G.add(m.mesh(brick, id)); yield;
  }
  return G;
};
function split(r, a, b, c, d) {   // a room's floor and roof round a hole: the pieces keep the room's openness
  const [x0, z0, x1, z1] = r.r; if (r.cut || a >= x1 || b <= x0 || c >= z1 || d <= z0) return [r];
  const p = (q) => ({ ...r, r: q, cut: true, noroof: true, name: undefined }), A = Math.max(a, x0), B = Math.min(b, x1), C = Math.max(c, z0), D = Math.min(d, z1);
  return [{ ...r, cut: true, nofloor: true }, p([x0, z0, x1, C]), p([x0, D, x1, z1]), p([x0, C, A, D]), p([B, C, x1, D])].filter((q) => q.r[2] - q.r[0] > 0.02 && q.r[3] - q.r[1] > 0.02);
}
export function build() { return makePalaces(solo('complete')); }
