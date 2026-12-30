// Walking floors made beforehand (tools/cook/floors.mjs, src/cooked/README.md): the grid of a floor (src/explore.js) packed small, and the names of what it was read from.
//   pack(G, per) -> Uint8Array     heights as whole centimetres (per: how many of them make a metre; finer where a step of just half a metre would come out the other way), each told by how far it is from what its neighbours let one expect; what is blocked as runs
//   unpack(b, nx, nz, late, per)      a generator: { H, blk }; it pauses when late() says so
//   keyOf(mesh)                    a number for a mesh by what it hangs under, its corners and where it stands: is it one of those the floor was read from? (Not by its own name, nor by how many copies of it
//                                  are drawn now: writing seen from near takes the place of the plain band, a plant goes from the far mesh to the near one, and the shrine's floor was read again each time, 30 Dec 2026)
// No three.js in here, so the tool can run it in node.
export const CM = 100, NONE = -0x40000000;
const put = (out, v) => { while (v > 127) { out.push((v & 127) | 128); v = Math.floor(v / 128); } out.push(v); };
// what a cell's neighbours let one expect: left, above and above-left (a plane through them, held between left and above); w: the row above
const guess = (l, u, d) => { if (l === NONE) return u; if (u === NONE) return l; if (d === NONE) return l; const m = l < u ? l : u, M = l < u ? u : l; return d >= M ? m : d <= m ? M : l + u - d; };

export function pack({ nx, nz, H, blk }, per = CM) {
  const N = nx * nz, runs = [], far = [], small = new Uint8Array(N); let was = 0, n = 0, last = 0;
  for (let q = 0; q < N; q++) if (blk[q] === was) n++; else { put(runs, n * 4 + was); was = blk[q]; n = 1; } put(runs, n * 4 + was);
  let up = new Int32Array(nx).fill(NONE), row = new Int32Array(nx);
  for (let j = 0, q = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++, q++) {
      const h = H[q], v = h === h ? Math.round(h * per) : NONE; row[i] = v; if (v === NONE) { small[q] = 255; continue; }
      let e = guess(i ? row[i - 1] : NONE, up[i], i ? up[i - 1] : NONE); if (e === NONE) e = last; last = v;
      const d = v - e, z = d < 0 ? -2 * d - 1 : 2 * d; if (z < 254) small[q] = z; else { small[q] = 254; put(far, z); }
    }
    [up, row] = [row, up];
  }
  const head = new Uint32Array([runs.length, far.length]), out = new Uint8Array(8 + runs.length + far.length + N); out.set(new Uint8Array(head.buffer)); out.set(runs, 8); out.set(far, 8 + runs.length); out.set(small, 8 + runs.length + far.length); return out;
}

export function* unpack(b, nx, nz, late = () => false, per = CM) {
  const V = new DataView(b.buffer, b.byteOffset, 8), a = V.getUint32(0, true), f = V.getUint32(4, true), N = nx * nz, H = new Float32Array(N), blk = new Uint8Array(N); if (b.length !== 8 + a + f + N) throw new Error('floor: not whole');
  let p = 8; const get = () => { let v = 0, k = 1, c; do { c = b[p++]; v += (c & 127) * k; k *= 128; } while (c > 127); return v; };
  for (let q = 0; p < 8 + a;) { const r = get(), w = r % 4, n = (r - w) / 4; if (w) blk.fill(w, q, q + n); q += n; }
  p = 8 + a; let up = new Int32Array(nx).fill(NONE), row = new Int32Array(nx), last = 0, s = 8 + a + f;
  for (let j = 0, q = 0; j < nz; j++) {
    let l = NONE, d = NONE; for (let i = 0; i < nx; i++, q++, s++) {
      const u = up[i], c = b[s]; let v = NONE; if (c === 255) H[q] = NaN; else { let e = guess(l, u, d); if (e === NONE) e = last; const z = c === 254 ? get() : c; v = z & 1 ? e - (z + 1) / 2 : e + z / 2; last = v; H[q] = v / per; }
      row[i] = v; l = v; d = u;
    }
    [up, row] = [row, up]; if ((j & 15) === 15 && late()) yield;
  }
  return { H, blk };
}

const F = new Float64Array(1), I = new Uint32Array(F.buffer), KEYS = new WeakMap();
export function keyOf(o) {   // (kept while it stands where it stood)
  const m = o.matrixWorld.elements, was = KEYS.get(o), n = o.geometry.attributes.position.count * 2 + (o.isInstancedMesh ? 1 : 0); if (was && was[1] === n && was[2] === m[12] && was[3] === m[13] && was[4] === m[14] && was[5] === m[0] && was[6] === m[2]) return was[0];
  let h = 2166136261 ^ n; const mix = (v) => { h = Math.imul(h ^ v, 16777619); h ^= h >>> 13; };
  for (const s of [o.parent?.name, o.parent?.parent?.name]) { for (let i = 0; i < (s?.length || 0); i++) mix(s.charCodeAt(i)); mix(7); }
  mix(o.geometry.index?.count || 0); for (let i = 0; i < 16; i++) { F[0] = Math.round(m[i] * 1000) + 0; mix(I[0]); mix(I[1]); }
  h >>>= 0; KEYS.set(o, [h, n, m[12], m[13], m[14], m[0], m[2]]); return h;
}
export const postKey = ([x, z, r]) => { let h = 77; for (const v of [x, z, r]) h = Math.imul(h ^ Math.round(v * 1000), 16777619) ^ (h >>> 11); return h >>> 0; };
export const NOT_YET = 'not-yet';   // the name of a mesh among the solids that shuts the ground of all that is still to come: with it a floor may be the finished one from the start
