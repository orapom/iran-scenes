// One animal's surface while it is being put together (coat.js): the sculpted body, then wool or hair, horns, ears, eyes, each adding points
// of the same make, so that all of it is one draw. Per point:
//   aRoot  the place on the body it belongs to (its own for the body): the legs, the neck and the colours go by it
//   aSide  half the width of a lock, as a vector (the shader widens fewer locks from afar)
//   aLock  a, b, rank 0..1 among the locks, KIND: body 0, lock 1 (a: root 0 .. tip 1, b: -1 .. 1 across), eye 2 (a, b: on its face), horn 3 (a: along),
//          bare skin 4, ear 5 (a: along, b: 1 inside), shell 6 (a: its height in the coat 0..1, b: wool 1 or hair 0)
//   aSkin  occlusion 0..1, how far it goes with the leg 0..1, how far down the leg 0 (body) .. 1 (toe), (free)
import { BufferGeometry, BufferAttribute } from 'three';
export const KIND = { body: 0, lock: 1, eye: 2, horn: 3, skin: 4, ear: 5, shell: 6 };
export class Skin {
  constructor() { this.P = []; this.N = []; this.R = []; this.S = []; this.L = []; this.K = []; this.I = []; }
  get n() { return this.P.length / 3; }
  point(p, n, root, lock, skin, side = [0, 0, 0]) { this.P.push(...p); this.N.push(...n); this.R.push(...root); this.S.push(...side); this.L.push(...lock); this.K.push(...skin); return this.P.length / 3 - 1; }
  tri(a, b, c) { this.I.push(a, b, c); }
  // a closed or open net of rows of points: row(i, j) → [p, a, b]; normals from its own shape
  net(rows, cols, at, { root, kind, rank = 0, skin = [1, 0, 0, 0], closed = true, flip = false }) {
    const b0 = this.n, m = cols + (closed ? 0 : 1), G = []; for (let i = 0; i <= rows; i++) for (let j = 0; j < m; j++) G.push(at(i / rows, j / cols, i, j));
    const id = (i, j) => i * m + (closed ? j % m : j), N = G.map(() => [0, 0, 0]), T = [], add = (a, b, c) => { const A = G[a][0], B = G[b][0], C = G[c][0], e = B.map((v, k) => v - A[k]), f = C.map((v, k) => v - A[k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const v of [a, b, c]) n.forEach((x, k) => { N[v][k] += x; }); T.push(a, b, c); };
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const [a, b, c, d] = [id(i, j), id(i, j + 1), id(i + 1, j + 1), id(i + 1, j)]; if (flip) { add(a, c, b); add(a, d, c); } else { add(a, b, c); add(a, c, d); } }
    G.forEach(([p, a = 0, b = 0, dark = 1, c = rank], i) => { const l = Math.hypot(...N[i]) || 1; this.point(p, N[i].map((v) => v / l), root || p, [a, b, c, kind], [skin[0] * dark, ...skin.slice(1)]); }); for (const v of T) this.I.push(b0 + v);
  }
  geometry() {
    const g = new BufferGeometry(), F = (a, n) => new BufferAttribute(new Float32Array(a), n), b = (a, n) => new BufferAttribute(Int8Array.from(a, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 127)), n, true), u = (a, n) => new BufferAttribute(Uint8Array.from(a, (v) => Math.round(Math.max(0, Math.min(1, v)) * 255)), n, true);
    g.setAttribute('position', F(this.P, 3)); g.setAttribute('normal', b(this.N, 3)); g.setAttribute('aRoot', F(this.R, 3)); g.setAttribute('aSide', F(this.S, 3)); g.setAttribute('aLock', F(this.L, 4)); g.setAttribute('aSkin', u(this.K, 4));
    g.setIndex(new BufferAttribute(this.n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1)); return g;
  }
}
