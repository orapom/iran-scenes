// The rest of the shrine is built after the first picture, while one looks: a part's sheets of tile, cloth and wood first, each
// a step of its own, then the part itself, so that no single frame has to carry a whole room. Which sheets a part draws stands in
// warm-table.js (made by make-lean.mjs from the scene itself); one missing there is drawn with its part, as before.
import { LATE } from './kit.js';
import { SHEETS } from './warm-table.js';
export const LOG = [], USED = {};   // [part or sheet, ms], and which sheets each part asks for, for make-lean.mjs (?lean=log)
const log = typeof location !== 'undefined' && location.search.includes('lean=log'); let part = 'first';
export const timed = (set, name, make) => { if (!log) return make(); const i = LOG.push([part, set, name, 0]) - 1, t = performance.now(), v = make(); LOG[i][3] = Math.round((performance.now() - t) * 10) / 10; return v; };
// a sheet once made stands in M as a plain value (while logging behind a getter that notes who asks)
export const settle = (M, set, name, v) => Object.defineProperty(M, name, log ? { get() { (USED[part] ||= {})[`${set} ${name}`] = 1; return v; }, configurable: true, enumerable: true } : { value: v });
// steps(ids, { S: M of the outside, I: () => M of the inside }, build): one step each time it is asked
export function* steps(ids, sets, build) {
  for (const id of ids) {
    for (const q of SHEETS[id] || []) { part = id; const [set, name] = q.split(' '); void (set === 'I' ? sets.I() : sets.S)[name]; yield; }
    part = id; const t = performance.now(); LATE.on = true; try { build(id); } finally { LATE.on = false; } if (log) LOG.push([id, 'part', id, Math.round(performance.now() - t)]);
    const L = LATE.list.splice(0); for (const m of L) { yield; part = id; const t1 = performance.now(); void m.geometry; if (log) LOG.push([id, 'part', `${id}: shape ${m.material.name}`, Math.round(performance.now() - t1)]); } yield;
  }
}
