// Making shapes lean (lean-shapes.js), parting the big ones into tiles (tiles.js) and the ball round each, in a worker beside the page: sums over ten million corners, two seconds of this computer and eight or more of a phone's, during which
// the page stood still by pieces (26 Dec 2026). The numbers come out the same to the last bit: the worker runs the very functions of those two files, from their source text. Where there is no worker the page does it itself.
import { BufferAttribute, Object3D, Sphere, Vector3 } from 'three';
import { twins, take, short, like, off, shapesOf, leanShapes, LOOK, ENOUGH } from './lean-shapes.js';
import { middles, halves, around, sorted, partable, tiledAhead, TILE } from './tiles.js';
import { phone } from './sheet-size.js';

function solve({ L, index, look, enough, narrow, tile }, F) {   // L: [name, numbers, how many a corner], the places first
  const n = L[0][1].length / 3, out = { A: {}, before: 0, after: 0 }, bufs = []; let P = L[0][1], x = index, count = n;
  if (!x) { const it = F.twins(L.map((a) => [a[1], a[2]]), n, look); let r; do r = it.next(); while (!r.done); const { idx, first, k } = r.value;
    if (k < n * enough) { for (const [q, A, s] of L) { const a = F.take(A, s, first, k); out.A[q] = a; bufs.push(a.buffer); out.before += A.byteLength; out.after += a.byteLength; if (q === 'position') P = a; } x = out.x = k > 65535 ? idx : new Uint16Array(idx); bufs.push(x.buffer); out.after += x.byteLength; count = k; } }
  if (narrow) { const N = out.A.normal || L.find((a) => a[0] === 'normal')[1]; delete out.A.normal; out.N = F.short(N, count); bufs.push(out.N.buffer); }
  // the ball, as three.js works it out
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity; for (let i = 0; i < P.length; i += 3) { const a = P[i], b = P[i + 1], c = P[i + 2]; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; if (c < z0) z0 = c; if (c > z1) z1 = c; }
  const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5, cz = (z0 + z1) * 0.5; let m = 0; for (let i = 0; i < P.length; i += 3) { const a = cx - P[i], b = cy - P[i + 1], c = cz - P[i + 2], d = a * a + b * b + c * c; if (d > m) m = d; } out.ball = [cx, cy, cz, Math.sqrt(m)];
  if (tile && out.ball[3] * tile.scale * 2 >= tile.wide) { out.tiled = F.sorted(P, x, Math.floor((x ? x.length : count) / 3), count, { ...F, ...tile }); if (out.tiled) bufs.push(out.tiled.I.buffer); else out.tiled = null; }
  return [out, bufs];
}
let worker = null, views = 0, turn = 0, none = typeof Worker === 'undefined'; const waiting = new Map();
const hire = () => { if (worker || none) return worker; try { worker = new Worker(URL.createObjectURL(new Blob([`const F = { twins: ${twins}, take: ${take}, short: ${short}, middles: ${middles}, halves: ${halves}, around: ${around}, sorted: ${sorted} }, solve = ${solve}; onmessage = (e) => { const [r, b] = solve(e.data.job, F); postMessage({ n: e.data.n, r }, [...new Set(b)]); };`], { type: 'text/javascript' }))); }
  catch { none = true; return null; } worker.onerror = (e) => { console.warn('persepolis-site: no worker for the shapes', e.message); none = true; worker = null; for (const f of waiting.values()) f(null); waiting.clear(); }; worker.onmessage = (e) => { const f = waiting.get(e.data.n); waiting.delete(e.data.n); f?.(e.data.r); }; return worker; };

// roots: parts that nothing cuts or bends any more. Gives { done, sum }: done turns true when all is in place; step() sends some of it and puts what has come in its place: once a picture
export function leanAway(roots) {
  const S = { done: false, sum: { before: 0, after: 0 } }, todo = shapesOf(roots), scale = new Map(), came = []; let out = 0, it = null; views++;
  for (const r of roots) r?.traverse((m) => { if (m.isMesh) { const s = partable(m); if (s) scale.set(m.geometry, Math.max(s, scale.get(m.geometry) || 0)); } });
  const put = (g, r) => { if (!r) { it = leanShapes(roots); todo.length = 0; return; }   // (the worker is gone: the page goes on by itself)
    const N = g.attributes; if (r.x || r.N) off(g); for (const q in N) if (r.A[q]) g.setAttribute(q, like(N[q], r.A[q])); if (r.N) g.setAttribute('normal', new BufferAttribute(r.N, 4, true)); if (r.x) g.setIndex(new BufferAttribute(r.x, 1));
    g.boundingSphere = new Sphere(new Vector3(r.ball[0], r.ball[1], r.ball[2]), r.ball[3]); if (r.tiled !== undefined) tiledAhead(g, r.tiled); S.sum.before += r.before; S.sum.after += r.after; };
  S.step = (hurry) => { const t = performance.now(); if (S.done) return; if (!it && !hire()) { it = leanShapes(roots); todo.length = 0; }
    if (it) { do { if (it.next().done) { S.done = true; views--; return; } } while (performance.now() - t < 12); return; }
    while (came.length && performance.now() - t < 6) put(...came.shift());
    let room = hurry ? 3e7 : 8e6; while (!it && todo.length && out < (hurry ? 40 : 12) && room > 0 && performance.now() - t < (hurry ? 20 : 6)) { const g = todo.pop(), N = g.attributes, P = N.position, W = N.normal, s = scale.get(g), L = [['position', P.array, 3], ...Object.entries(N).filter(([, a]) => a !== P).map(([q, a]) => [q, a.array, a.itemSize])]; for (const a of L) room -= a[1].byteLength;
      const n = ++turn; out++; waiting.set(n, (r) => { out--; came.push([g, r]); }); worker.postMessage({ n, job: { L, index: g.index?.array ?? null, look: LOOK, enough: ENOUGH, narrow: phone && W?.itemSize === 3 && W.array instanceof Float32Array, tile: s ? { ...TILE, scale: s } : null } }); }
    if (!it && !todo.length && !out && !came.length) { S.done = true; if (!--views) setTimeout(() => { if (!views && worker) { worker.terminate(); worker = null; } }, 20000); } };
  return S;
}
export const meta = {
  id: 'persepolis-site/lean-away', name: { fa: 'سبک کردن شکل‌ها در کنار صفحه', en: 'Shapes made lean beside the page' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
export function build() { return new Object3D(); }
