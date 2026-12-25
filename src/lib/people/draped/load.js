// Figures sculpted and draped beforehand (tools/people/): read, unpacked and given their hair. Each file is a module of its own, fetched only when somebody dressed so comes near.
// A file holds corners in an order that packs well: differences from corner to corner, small numbers, zipped.
import { BufferGeometry, BufferAttribute } from 'three';
import { strands } from './hair.js';

const FILES = {
  'm-walk': { close: () => import('./data/m-walk-close.js'), near: () => import('./data/m-walk-near.js') },
  'm-hang': { close: () => import('./data/m-hang-close.js'), near: () => import('./data/m-hang-near.js') },
  'm-clasp': { close: () => import('./data/m-clasp-close.js'), near: () => import('./data/m-clasp-near.js') },
  'f-walk': { close: () => import('./data/f-walk-close.js'), near: () => import('./data/f-walk-near.js') },
  'f-hang': { close: () => import('./data/f-hang-close.js'), near: () => import('./data/f-hang-near.js') },
  'f-clasp': { close: () => import('./data/f-clasp-close.js'), near: () => import('./data/f-clasp-near.js') },
  'f-chador': { close: () => import('./data/f-chador-close.js'), near: () => import('./data/f-chador-near.js') },
};
const unzig = (v) => (v >>> 1) ^ -(v & 1);

export async function unpack(b64) {
  const zipped = await (await fetch('data:application/octet-stream;base64,' + b64)).blob(), b = new Uint8Array(await new Response(zipped.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const head = new DataView(b.buffer), n = head.getUint32(0, true), ni = head.getUint32(4, true), jn = head.getUint32(8, true), meta = JSON.parse(new TextDecoder().decode(b.subarray(12, 12 + jn))); let o = 12 + jn;
  const index = new Uint16Array(ni); for (let i = 0, top = 0; i < ni; i++) { const v = top - unzig(b[o + i] | (b[o + ni + i] << 8)); index[i] = v; if (v >= top) top = v + 1; } o += 2 * ni;
  const wide = (out, k, w, s = 1, add = 0) => { let v = 0; for (let i = 0; i < n; i++) { v = ((v + unzig(b[o + i] | (b[o + n + i] << 8))) << 16) >> 16; out[i * w + k] = v * s + add; } o += 2 * n; };
  const small = (out, k, w, s = 1) => { let v = 0; for (let i = 0; i < n; i++) { v = (v + unzig(b[o + i])) & 255; out[i * w + k] = s === 0 ? v : ((v << 24) >> 24) * s; } o += n; };
  const P = new Float32Array(n * 3), N = new Int8Array(n * 4), A = new Uint8Array(n * 4), B = new Int8Array(n * 4), U = new Int16Array(n * 4), L = [0, 1, 2].map(() => new Int8Array(n * 4));
  for (let k = 0; k < 3; k++) wide(P, k, 3, 1 / 8000, k === 1 ? 0.9 : 0);
  for (let k = 0; k < 3; k++) small(N, k, 4);
  for (let k = 0; k < 4; k++) small(A, k, 4, 0);
  for (let k = 0; k < 4; k++) small(B, k, 4);
  for (let k = 0; k < 4; k++) wide(U, k, 4);
  for (let k = 0; k < 10; k++) small(L[k >> 2], k & 3, 4, 3);
  return { n, index, P, N, A, B, U, L, meta };
}
// the same figure seen in a mirror
function mirrored(d) {
  const f = (a, w, k, when = () => true) => { const c = a.slice(); for (let i = 0; i < d.n; i++) if (when(i)) c[i * w + k] = -c[i * w + k]; return c; }, onFace = (i) => { const k = d.A[i * 4] >> 4; return k === 1 || k === 2; }, L = d.L.map((l) => l.slice());
  for (let i = 0; i < d.n; i++) { L[1][i * 4] *= -1; L[1][i * 4 + 1] *= -1; L[2][i * 4] *= -1; }   // light from the left: x, xy, xz
  const index = d.index.slice(); for (let i = 0; i < index.length; i += 3) { const t = index[i + 1]; index[i + 1] = index[i + 2]; index[i + 2] = t; }
  const U = f(d.U, 4, 0, onFace); for (let i = 0; i < d.n; i++) if (d.A[i * 4] >> 4 === 2) U[i * 4 + 3] *= -1;
  const h = d.meta.head.slice(); for (const k of [1, 2, 3, 6]) h[k] = -h[k];
  return { ...d, index, P: f(d.P, 3, 0), N: f(d.N, 4, 0), U, L, B: f(d.B, 4, 1, (i) => d.B[i * 4] < 3.5), meta: { ...d.meta, head: h, at: [-d.meta.at[0], d.meta.at[1], d.meta.at[2]], yaw: -d.meta.yaw } };
}
const join = (a, b) => { const c = new a.constructor(a.length + b.length); c.set(a); c.set(b, a.length); return c; };
function geometryOf(d, hair) {
  if (hair) { const s = strands(d, hair), I = new Uint32Array(d.index.length + s.index.length); I.set(d.index); for (let i = 0; i < s.index.length; i++) I[d.index.length + i] = s.index[i] + d.n; d = { ...d, index: d.n + s.n < 65536 ? new Uint16Array(I) : I, P: join(d.P, s.P), N: join(d.N, s.N), A: join(d.A, s.A), B: join(d.B, s.B), U: join(d.U, s.U), L: d.L.map((l, k) => join(l, s.L[k])) }; }
  const g = new BufferGeometry(); g.setIndex(new BufferAttribute(d.index, 1)); g.setAttribute('position', new BufferAttribute(d.P, 3)); g.setAttribute('normal', new BufferAttribute(d.N, 4, true));
  g.setAttribute('aA', new BufferAttribute(d.A, 4)); g.setAttribute('aB', new BufferAttribute(d.B, 4)); g.setAttribute('aPat', new BufferAttribute(d.U, 4)); g.setAttribute('aL0', new BufferAttribute(d.L[0], 4, true));
  const two = new Int16Array(d.P.length / 3 * 4); for (let i = 0; i < two.length; i += 4) { two[i] = d.L[1][i] * 256 + d.L[1][i + 1]; two[i + 1] = d.L[1][i + 2] * 256 + d.L[1][i + 3]; two[i + 2] = d.L[2][i] * 256 + d.L[2][i + 1]; } g.setAttribute('aL1', new BufferAttribute(two, 4));   // (two numbers in one: a card reads no more than 16 attributes)
  g.userData = { meta: d.meta, draped: true }; return g;
}
const READY = new Map(), WAIT = new Map(); export const news = { count: 0 };   // counts up whenever a file has come (or failed)
// 'm-hang', 'close' | 'near', mirrored: the geometry if it is here; null while it is on its way; false if it will not come
export function draped(name, lod, mirror = false) {
  const key = `${name}|${lod}|${mirror ? 1 : 0}`, g = READY.get(key); if (g !== undefined) return g;
  const file = `${name}|${lod}`;
  if (!WAIT.has(file)) WAIT.set(file, FILES[name][lod]().then((m) => unpack(m.default)).then((d) => { const hair = lod === 'close' ? (typeof innerWidth !== 'undefined' && Math.min(innerWidth, innerHeight) < 500 ? 0.5 : 1) : 0; for (const k of [0, 1]) READY.set(`${file}|${k}`, geometryOf(k ? mirrored(d) : d, hair)); news.count++; return true; }).catch((e) => { for (const k of [0, 1]) READY.set(`${file}|${k}`, false); news.count++; globalThis.__drapedError = e; return false; }));   // (not here, or an old browser: the figures made in the page stay)
  return null;
}
export const arrived = () => Promise.all(WAIT.values());
