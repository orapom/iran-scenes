// The same shapes in half the room. Nearly every shape of the place is made face by face, three corners of its own to each triangle: 20 million corners, 641 MB of numbers. A corner that repeats one of the last eight in every number, to the last
// bit, is kept once and named by an index: 9.4 million corners, 357 MB (25 Dec 2026), and the picture is the same to the point. Called once all parts stand and nothing cuts or bends their shapes any more, before anything has been sent to the card (of a shape that has been drawn already the old numbers there are let go: dispose()).
// On a phone the normals are kept in 16 bits as well (a step of a five hundredth of a degree).
import { BufferAttribute, Object3D } from 'three';
import { phone } from './sheet-size.js';

const LEAST = 300, NEAR = 8;   // corners from which it is worth it; how far back a twin is looked for (faces are written one after the other: farther back there are few)
export function* twins(L, n, NEAR) {   // L: [[numbers, how many a corner]], the places first. (It stands alone, as take() and short() do: it runs in a worker too, from its own source text, lean-away.js)
    // the number of the corner that each corner is, and how many are left; first: which old corner each kept one was
  const P = L[0][0], idx = new Uint32Array(n), first = new Uint32Array(n), last = new Int32Array(NEAR).fill(-1), rest = L.slice(1), R = rest.length; let k = 0, w = 0;
  for (let i = 0; i < n; i++) { if ((i & 16383) === 16383) yield; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let hit = -1;
    for (let q = 0; q < NEAR; q++) { const s = last[q]; if (s < 0) break; const j = first[s]; if (P[j * 3] !== x || P[j * 3 + 1] !== y || P[j * 3 + 2] !== z) continue; let same = true; for (let r = 0; r < R && same; r++) { const A = rest[r][0], m = rest[r][1]; for (let c = 0; c < m; c++) if (A[i * m + c] !== A[j * m + c]) { same = false; break; } } if (same) { hit = s; break; } }
    if (hit < 0) { hit = k; first[k] = i; last[w] = k++; w = (w + 1) % NEAR; } idx[i] = hit; }
  return { idx, first, k };
}
export const take = (A, s, first, k) => { const out = new A.constructor(k * s); for (let i = 0; i < k; i++) { const j = first[i] * s; for (let c = 0; c < s; c++) out[i * s + c] = A[j + c]; } return out; };
export const like = (a, out) => { const b = new BufferAttribute(out, a.itemSize, a.normalized); b.usage = a.usage; b.name = a.name; return b; };
export const short = (A, n) => { const out = new Int16Array(n * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round(Math.max(-1, Math.min(1, A[i * 3 + c])) * 32767); return out; };
const plain = (a) => a && !a.isInterleavedBufferAttribute && !a.isInstancedBufferAttribute && !a.isGLBufferAttribute && a.usage === 35044;

// (the numbers the page has let go are fetched from the card first: src/fit/arrays.js)
export const off = (g) => { for (const a of Object.values(g.attributes)) if (!a.array) return; g.dispose(); };
// a shape that is still to be cut keeps its numbers in the page, drawn or not
export const holdShapes = (roots, on = true) => { for (const o of roots) o?.traverse?.((m) => { for (const a of Object.values(m.geometry?.attributes || {})) a.__back = on ? 2 : 0; }); };

// the shapes under these that may be made lean
export function shapesOf(roots) {
  const seen = new Set(), times = new Map(); for (const o of roots) o?.traverse((m) => { const g = m.geometry; if (!g || seen.has(g)) return; seen.add(g); for (const a of Object.values(g.attributes)) times.set(a, (times.get(a) || 0) + 1); });   // (numbers that several shapes share stay shared)
  return [...seen].filter((g) => { const N = g.attributes, P = N.position; return P && !g.isInstancedBufferGeometry && !Object.keys(g.morphAttributes).length && P.count >= LEAST && P.itemSize === 3 && Object.values(N).every((a) => plain(a) && times.get(a) === 1 && a.count === P.count); });
}
export const LOOK = NEAR, ENOUGH = 0.8;   // (kept as it was when more than this share of the corners is left)
export function* leanShapes(roots, ms = 12) {
  let t = performance.now(); const sum = { before: 0, after: 0, shapes: 0 };
  for (const g of shapesOf(roots)) {
    const N = g.attributes, P = N.position, L = [P, ...Object.values(N).filter((a) => a !== P)];
    if (!g.index) { const n = P.count, { idx, first, k } = yield* twins(L.map((a) => [a.array, a.itemSize]), n, NEAR); if (k < n * ENOUGH) { off(g); for (const q in N) { sum.before += N[q].array.byteLength; const b = like(N[q], take(N[q].array, N[q].itemSize, first, k)); g.setAttribute(q, b); sum.after += b.array.byteLength; } g.setIndex(new BufferAttribute(k > 65535 ? idx : new Uint16Array(idx), 1)); sum.after += g.index.array.byteLength; sum.shapes++; } }
    const W = g.attributes.normal; if (phone && W?.itemSize === 3 && W.array instanceof Float32Array) { const w = new BufferAttribute(short(W.array, W.count), 4, true); off(g); g.setAttribute('normal', w); }
    if (performance.now() - t > ms) { yield; t = performance.now(); }
  }
  return sum;
}
export const meta = {
  id: 'persepolis-site/lean-shapes', name: { fa: 'همان شکل‌ها در نیمی از جا', en: 'The same shapes in half the room' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
export function build() { return new Object3D(); }
