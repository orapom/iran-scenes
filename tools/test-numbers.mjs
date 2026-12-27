// The parts of the measuring pages that need no browser: the grades, the worst place, heat or memory, which of two ways is better, the choice of places, the texts.
//   node tools/test-numbers.mjs
import assert from 'node:assert/strict';
import { ageing, fpsOf, grade, overall, reasons, verdicts, worstPlace } from '../src/numbers/verdict.js';
import { judge } from '../src/numbers/judge.js'; import { pick, stepsOf, lasts } from '../src/numbers/plan.js'; import { fullText } from '../src/numbers/text.js'; import { pairText, pairTold } from '../src/numbers/pair.js'; import { told } from '../src/numbers/tell.js';
const MB = 1048576, b = (fps, s = 5, more = {}) => ({ s, fps, p95: 30, worst: 40, js: 4, gpu: null, draws: 100, tris: 300000, ...more }), mem = (t = 100, h = 300) => ({ tex: t * MB, buf: 50 * MB, heap: h * MB, prog: 60 });
const place = (id, fps, o = {}) => ({ id, fa: id, en: id, kind: 'court', why: '', reached: true, done: true, open: 1500, whole: 2000, off: 0, made: 2, stop: 100, stand: b(fps), turn: b(fps), walk: b(fps, 15, o.walk), up: b(fps), mem: mem(), net: { files: 0, bytes: 0 }, walked: 12, ...o, ...(o.walk ? { walk: b(fps, 15, o.walk) } : {}) });

assert.equal(grade('fps', 45), 0); assert.equal(grade('fps', 30), 1); assert.equal(grade('fps', 10), 2); assert.equal(grade('first', 9000), 0); assert.equal(grade('first', 30000), 2); assert.equal(grade('first', null), null);
assert.equal(Math.round(fpsOf({ stand: b(60, 5), walk: b(30, 15) })), 38);
// the worst place and why
const r = { full: true, done: true, when: 1.8e12, build: 'abc', took: 500, first: 9000, step: 3000, split: { fetch: 1000, script: 5000, shader: 2000, send: 500, wait: 500 }, line: Array(300).fill(50), marks: [[0, 'opening'], [30, 'place 0']], deaths: {}, phases: { fly: b(50) }, of: 20, left: 4,
  places: [place('good', 55), place('heavy', 18, { walk: { tris: 2.4e6 } }), place('gone', 0, { reached: false, say: 'one stays where one was', stand: undefined, turn: undefined, walk: undefined, up: undefined })], memMost: { texMax: 100 * MB, bufMax: 50 * MB, heapMax: 300 * MB, rb: 0, prog: 80, lost: 0 }, calm: { ...b(60), mem: mem() }, again: { ...b(40), mem: mem() }, speed: [{ cpu: 10, gpu: 5 }, { cpu: 14, gpu: 5 }] };
assert.equal(worstPlace(r).id, 'gone'); assert.equal(worstPlace({ places: r.places.slice(0, 2) }).id, 'heavy'); assert.equal(reasons(r.places[1])[0][0], 'triangles'); assert.equal(reasons(place('slow', 15))[0][0], 'card');
assert.equal(ageing(r).why, 'heat'); assert.equal(ageing({ ...r, speed: [{ cpu: 10 }, { cpu: 10 }], again: { ...b(40), mem: mem(400) } }).why, 'memory'); assert.equal(ageing({ ...r, again: r.calm }).why, 'none');
assert.equal(overall(verdicts({ ...r, places: [place('a', 55)], again: r.calm })), 0); assert.ok(overall(verdicts(r)) > 0);
const T = fullText('x, full', r); assert.match(T, /build abc/); assert.match(T, /NOT REACHED, one stays/); assert.ok(T.split('\n').every((l) => l.length < 330), 'a line is too long'); assert.ok(!/undefined|NaN/.test(T), T); const H = told('جا', r); assert.ok(!/undefined|NaN/.test(H), H);
// a run that has only begun must be readable too
for (const q of [{ full: true, when: 1, phases: {}, speed: [] }, { full: true, when: 1, phases: {}, speed: [], places: [{ id: 'a', fa: 'a', en: 'a' }], steps: [], line: [1], marks: [], deaths: {} }]) { assert.ok(!/undefined|NaN/.test(fullText('y', q)), fullText('y', q)); assert.ok(!/undefined|NaN/.test(told('y', q)), told('y', q)); }

// two ways
const run = (v, first, walk, o = {}) => ({ v, first, walk, tex: 100, stop: 300, step: 3, jump: 2, after: 40, heap: 300, cpu: 10, cooked: v === 'b', waits: true, ...o }), J = (what, ...l) => judge(what, l);
assert.equal(J('cook', run('a', 20, 40), run('b', 14, 40), run('b', 15, 41), run('a', 21, 41)).best, 'b'); assert.equal(J('cook', run('a', 20, 40), run('b', 18, 40), run('b', 23, 41), run('a', 21, 41)).best, 'same');
assert.equal(J('cook', run('a', 20, 50), run('b', 14, 30), run('b', 15, 31), run('a', 21, 51)).best, 'mixed'); assert.equal(J('cook', run('a', 20, 40), run('b', 14, 40, { cooked: false }), run('b', 15, 40, { cooked: false }), run('a', 21, 41)).best, 'none');
assert.equal(J('pace', run('a', 20, 50), run('b', 20, 38), run('b', 20, 39), run('a', 20, 51)).best, 'a'); assert.equal(J('pace', run('a', 20, 50, { waits: false }), run('b', 20, 38, { waits: false })).best, 'none');
assert.equal(J('cook', run('a', 20, 40), run('b', 20, 40), run('b', 20, 40), { v: 'a', died: true }).best, 'b'); assert.ok(J('cook', run('a', 20, 40), run('b', 14, 40)).few);
{ const j = J('pace', run('a', 20, 40, { jump: 9 }), run('b', 20, 40, { jump: 6.4 }), run('b', 20, 40, { jump: 7.4 }), run('a', 20, 40, { jump: 13.3 })); assert.equal(j.best, 'same'); assert.equal(j.lean, 'b'); }
const P = { what: 'cook', place: 'x', when: 1, at: 6, build: 'abc', runs: [{ ...run('a', 25, 1), trial: true }, { ...run('b', 24, 1), trial: true }, run('a', 20, 40), run('b', 14, 40), run('b', 15, 41), run('a', 21, 41)] };
assert.match(pairText(P), /verdict: B better/); assert.ok(!/undefined|NaN/.test(pairText(P) + pairTold(P, 'جا'))); assert.match(pairText({ ...P, at: 2, runs: P.runs.slice(0, 2) }), /NOT FINISHED/);

// the places
const box = (x, z, s) => [[x - s, z - s], [x + s, z - s], [x + s, z + s], [x - s, z + s]], A = (id, kind, x, z, s = 5, o = {}) => ({ id, name: { fa: id, en: id }, kind, floor: 'g', built: true, poly: box(x, z, s), goto: { pos: [x, null, z] }, ...o });
const map = { floors: [{ id: 'g', name: {}, z: 0 }], areas: [A('street', 'street', 0, 50, 20), A('yard', 'court', 0, 0, 12), A('small-yard', 'court', 30, 0, 4), A('hall', 'hall', 0, -20), A('mirror hall', 'room', 5, -30), A('far', 'building', 200, 0), A('full', 'building', -40, 0), A('not', 'hall', 9, 9, 5, { built: false }), A('old', 'hall', 60, 60, 5, { era: 'complete' })] };
const got = pick(map, 'today', [0, 2, 60], (p) => (p[0] === -40 ? 1e6 : 1)); assert.deepEqual(got.places.slice(0, 6).map((p) => [p.id, p.why]), [['street', 'outside, wide'], ['yard', 'court'], ['hall', 'inside'], ['mirror hall', 'mirrors or water'], ['far', 'the farthest'], ['full', 'the fullest']]);
assert.ok(!got.places.some((p) => ['not', 'old'].includes(p.id))); assert.equal(got.left, 1); assert.ok(lasts(stepsOf(got.places, { clock: 1 })) > 60);
assert.deepEqual(stepsOf(got.places, { clock: 1 }, 'high'), ['opening', 'in', 'high']); { const h = { ...r, high: [{ at: 'at 40', ...b(55), most: 2e6 }, { at: 'down', ...b(18), worst: 700, most: 3e5 }] }; assert.match(fullText('z', h), /from high above.*at 40 55 fps/); assert.ok(verdicts(h).some((q) => q[2] === 'from high above' && q[0] === 2)); }
console.log('test-numbers: all right');
