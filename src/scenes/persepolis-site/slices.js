// Long builders with pauses in them. On a phone one part of the place takes up to three seconds to make, and the page stood still for as long. A builder written as a generator pauses between its pieces;
// whole(steps) makes of it a function that runs through at once, for whoever just calls it (the part viewer, a test), and pieces(build) runs a part's build with its pauses, where it has any.
import { Object3D } from 'three';
import { whenReady } from './ahead.js';

// the parts whose build is one of these builders and nothing more
const LONG = new Set(['treasury-ground', 'tomb-land', 'gate', 'ground', 'apadana-east-stair', 'apadana-north-stair', 'apadana-columns', 'treasury-museum', 'treasury-walls', 'treasury-stores', 'treasury-inside', 'garrison-inside', 'apadana-stores-inside', 'apadana-inside', 'tomb-platform', 'trees', 'front', 'treasury-hall', 'treasury-columns', 'hundred-frames', 'hadish-frames', 'tomb-face']);
// what the opening view of an upright phone sees (found by hiding each part in turn, 25 Dec 2026: every other one leaves the picture as it is), and small things that belong to it
export const FIRST = { today: ['ground', 'front', 'stair', 'trees', 'furniture', 'town', 'gate', 'people'], complete: ['ground', 'front', 'stair', 'trees', 'furniture', 'town', 'gate', 'people', 'fort-stair', 'west-ditches'] };
// parts made later are hung in hidden, some at a time, and each is shown once its shaders are there (or after three seconds), one a picture
export function* hangIn(scene, parts, room = 6) {
  const on = [], left = parts.filter(Boolean); while (left.length || on.length) { while (left.length && on.length < room) { const o = left.shift(), e = { o, was: o.visible, ok: false, t: performance.now() }; o.visible = false; scene.add(o); on.push(e); whenReady(o, () => { e.ok = true; }); }
    const i = on.findIndex((e) => e.ok || performance.now() - e.t > 3000); if (i >= 0) { const [e] = on.splice(i, 1); e.o.visible = e.was; } yield 'picture'; }
}
export const now = { at: '' };   // what is being made (for ?debug=1)
let asked = false;
export const whole = (steps) => Object.assign((...a) => { const it = steps(...a); if (asked) { asked = false; return it; } for (;;) { const r = it.next(); if (r.done) return r.value; } }, { steps });
// only for a build that hands on what its builder returns, as it is: (env) => gate(env.M, ...)
export function* pieces(build, env) { asked = true; let r; try { r = build(env); } finally { asked = false; } return r && typeof r.next === 'function' ? yield* r : r; }
// the registry's parts, in its order, as partSteps() of src/parts.js, with the pauses inside them
export function* partPieces(registry, env, only) {
  const out = {}, times = {}; for (const p of registry) { const id = p.meta.id; if (!only.includes(id)) continue; now.at = id; const it = LONG.has(id) ? pieces(p.build, env) : (function* () { return p.build(env); })(); let ms = 0;
    for (;;) { const t = performance.now(), r = it.next(); ms += performance.now() - t; if (r.done) { out[id] = r.value; break; } yield; } times[id] = Math.round(ms); yield; }
  return { out, times };
}
export const meta = {
  id: 'persepolis-site/slices', name: { fa: 'ساختن تکه‌تکه', en: 'Building in pieces' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
export function build() { return new Object3D(); }
