// The shapes that the shared libraries make for a scene (figures, birds, cars, blowing cloth), made by workers on the device's other cores before the scene asks for them.
// A library makes a shape in the middle of a call (makePeople, makeBirds, makeCars ...) and cannot wait there. But what a scene will ask for is known beforehand: src/shapes-ahead/<id>.js holds it, as
// `node tools/shapes-ahead.mjs` saw it. So view.js calls ahead(id) before the scene's own files have even arrived, and by the time the scene builds its people their shapes lie ready. The same numbers to the last bit.
//
//   // in a library, where it keeps its shapes:
//   const raw = take('car', [kind, grade, land]); const g = raw ? dressed(raw) : timed('car', [kind, grade, land], () => ...made here...);
//   // in a builder in steps (yield*): wait for those on their way, and ask for the others
//   yield* coming('figure', listOfArgs);
//
// Nothing can break: what is not there (not in the list, a worker late, none at all) the page makes itself as it always did; a list that is out of date costs a little work on another core, no more.
// ?shapes=0: all on the page, to compare; ?shapes=now: no scene waits. window.__shapes: what was asked for, how long the page took over it, and what came ready.
import { beside } from './beside.js';

// The worker's side of each library: a file that is only ever imported by name (beside.js says why). run([args, args, ...]) -> for each its plain values and typed arrays, or { none: true } for what it does not know
const JOBS = {
  figure: () => import('./lib/people/shapes.job.js'),
  bird: () => import('./lib/birds/shapes.job.js'),
  car: () => import('./lib/cars/shapes.job.js'),
  cloth: () => import('./lib/cloth/loops.job.js'),
};
const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('shapes') : null, HANDS = {}, GOT = new Map(), OPEN = new Map(), KEEP = 60000;   // KEEP: ms after the scene stands until what nobody took is let go
export const stat = { asked: [], took: {}, came: 0, late: 0 };   // asked: [kind, args, ms of the page, 1 if it came ready]; late: was on its way when the page needed it
if (typeof window !== 'undefined') window.__shapes = stat;
// scenes that ask for their people and birds as soon as they begin to build, before any worker can have them: their build waits for the workers, at most so many ms (each measured: src/lib/README.md, "Made ahead")
const WAIT = { 'prophets-mosque': 2500, 'hormuz-island': 2500 };
let on = false, listed = null; const keyOf = (kind, args) => `${kind} ${JSON.stringify(args)}`;

// Many to a message: the page hands work out only when it comes to rest, and a scene that builds comes to rest seldom (one by one, two in three of the shrine's 340 shapes came too late)
const LOT = { bird: 1, cloth: 1, car: 2, figure: 24 };   // (in this order: the few dear ones first)
function ask(kind, list, low) {
  const B = HANDS[kind] ??= beside({ soon: true }, JOBS[kind], () => null), all = []; if (!B.on) return all;
  const L = []; for (const a of list) { const key = keyOf(kind, a), o = OPEN.get(key); if (GOT.has(key)) continue; if (o) all.push(o.p); else L.push([key, a]); }
  for (let i = 0; i < L.length; i += LOT[kind]) {
    const lot = L.slice(i, i + LOT[kind]).map(([key, a]) => ({ key, a, gone: false, p: null })); for (const o of lot) OPEN.set(o.key, o);
    const p = B.get([lot.map((o) => o.a)], (r) => lot.forEach((o, k) => { OPEN.delete(o.key); if (r?.[k] && !r[k].none && !o.gone) GOT.set(o.key, r[k]); }), { low, off: () => lot.every((o) => o.gone) }); for (const o of lot) o.p = p; all.push(p);
  }
  return all;
}
// before a scene is fetched and built in slices (view.js): its list is given to the workers, behind whatever the scene itself will ask of them
export function ahead(id, era) {
  on = q !== '0'; if (!on) return;
  listed = (async () => import(`./shapes-ahead/${id}.js`))().then(({ default: L }) => { const now = (L[era] ?? L.opening) || {}; for (const kind in LOT) if (now[kind]) ask(kind, now[kind], true); }).catch(() => {});   // (a scene without a list: nothing; the bundler's import() throws at once there, hence the async)
}
// just before the build begins (view.js)
export async function aheadWait(id) { if (!on || !WAIT[id] || q === 'now') return; await listed; await Promise.race([Promise.all([...OPEN.values()].map((o) => o.p)), new Promise((f) => setTimeout(f, WAIT[id]))]); }
// it stands: what nobody has taken is let go after a while
export function aheadDone() { setTimeout(() => { GOT.clear(); for (const o of OPEN.values()) o.gone = true; on = false; }, KEEP); }

// the answer if it is there, once (whoever takes it keeps it); null: make it yourself
export function take(kind, args) {
  const key = keyOf(kind, args), r = GOT.get(key), o = OPEN.get(key); if (r) { GOT.delete(key); stat.came++; stat.asked.push([kind, args, 0, 1]); return r; }
  if (o && !o.gone) { o.gone = true; stat.late++; } return null;
}
// what the page makes itself, with the time it takes
export function timed(kind, args, make) { const t = performance.now(), r = make(), ms = performance.now() - t; stat.took[kind] = (stat.took[kind] || 0) + ms; stat.asked.push([kind, args, ms, 0]); return r; }
// for a builder in steps: waits for these. Run through in one go (through(), makePeople) it does not wait, and the page makes them
export function* coming(kind, list) { if (!on) return; const P = ask(kind, list, false); if (P.length) yield Promise.all(P); }
