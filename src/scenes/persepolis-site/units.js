// The place in units, for a phone: while its opening view is shown the rest is made one unit (a palace with its halls, stairs and floors) after the other, the nearest to the visitor first, and each is finished by itself: made, cut, kept lean, parted into
// tiles, hung in with its shaders ready. Before (26 Dec 2026) nothing of it stood before all of it was made, and a jump on the map waited for the whole site (44 s on a slowed computer, a phone's measure); now it waits for what stands round the place it goes to.
import { Object3D } from 'three';
import { whenReady } from './ahead.js';

// what the others are cut and laid to: the floors, the land, the terrace, the mountain's things on the skyline. Made and fitted before all else
const BASE = /^(hundred-ground|hadish-south|tripylon-ground|treasury-ground|tomb-land|tomb-rocks|mount-.*|fort-north|fort-east|fort-east-ground|court-drain|court-drain-mouth|south-today|south-court)$/;
const WIDE = 400;   // metres: a part wider than this says nothing about where its unit stands
export const NEAR = 45;   // metres round a place one goes to in which everything stands before one is there
const LEVEL = { tombs: ['tomb', 'fort', 'court', 'treasury'], fort: ['mount', 'fort'], crypts: ['tomb'], drains: ['court'], west: ['west'], south: ['south', 'treasury', 'tomb'], quarry: ['south', 'tomb'] };   // the walk's other floors, and the units they are read from

// ids: the parts still to be made, in the registry's order
export function unitsOf(registry, ids) {
  const base = ids.filter((id) => BASE.test(id)), by = new Map(); for (const id of ids) { if (base.includes(id)) continue; const k = id.split('-')[0]; let u = by.get(k); if (!u) by.set(k, u = { id: k, ids: [], next: 0, done: false, boxes: [] }); u.ids.push(id); }
  for (const p of registry) { const { centre: c, size: s } = p.meta.place, u = by.get(p.meta.id.split('-')[0]); if (u && Math.max(s[0], s[2]) < WIDE) u.boxes.push([c[0], c[2], s[0] / 2, s[2] / 2]); }
  const L = [...by.values()], away = (u, x, z) => u.boxes.reduce((d, [cx, cz, w, h]) => Math.min(d, Math.hypot(Math.max(0, Math.abs(x - cx) - w), Math.max(0, Math.abs(z - cz) - h))), 1e6);
  return { base, list: L, away,
    // the unit to go on with: first what somebody waits for, then the nearest
    next: (aim, waits) => { let best = null, d = Infinity; for (const u of L) { if (u.next >= u.ids.length) continue; const q = (u.id === 'asbuilt' ? 1e6 : away(u, aim.x, aim.z)) - (waits.some((w) => w.need.includes(u)) ? 1e7 : 0); if (q < d) { d = q; best = u; } } return best; },
    need: (at, level) => L.filter((u) => !u.done && (away(u, at[0], at[2]) < NEAR || LEVEL[level]?.includes(u.id))),
    stands: (level) => L.every((u) => u.done || !LEVEL[level]?.includes(u.id)) };
}

// parts are hung in hidden and each is shown once its shaders are there (or after three seconds), one a picture; tick() once a picture; then: when all of a lot are shown
export function hanger(scene, room = 6) {
  const lots = [], on = [];
  return { get busy() { return lots.length > 0 || on.length > 0; },
    hang(parts, then, first = false) { const lot = { left: parts.filter(Boolean), n: 0, then }; lot.n = lot.left.length; first ? lots.unshift(lot) : lots.push(lot); },
    tick(soon) { const now = performance.now(); while (on.length < room && lots.length) { const lot = lots[0], o = lot.left.shift(); if (!o) { lots.shift(); if (!lot.n) lot.then(); continue; } const e = { o, lot, was: o.visible, ok: false, t: now }; o.visible = false; scene.add(o); on.push(e); whenReady(o, () => { e.ok = true; }, soon); }
      const i = on.findIndex((e) => e.ok || now - e.t > 3000); if (i < 0) return; const [e] = on.splice(i, 1); e.o.visible = e.was; if (!--e.lot.n && !e.lot.left.length) { const k = lots.indexOf(e.lot); if (k >= 0) lots.splice(k, 1); e.lot.then(); } } };
}
export const meta = {
  id: 'persepolis-site/units', name: { fa: 'ساختن بخش‌به‌بخش', en: 'The place in units' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
export function build() { return new Object3D(); }
