// The lighter levels of a stretch of a large mesh (land, mountains, walls): edges are drawn together one after another as long as neither the place nor the colour nor the light of the surface
// strays by more than can be seen. Joining corners by cubes, the way before, took nothing off a wide grid (land and mountains stood in full however far off, 26 Dec 2026): there a corner in
// the middle of an even slope is as far from its neighbours as any other. The corners that stay are the mesh's own, so only a list of them is added. Stands alone, for the worker (jobs.js).
//   Z: the library (./simplifier.js), P: places, looks: [[numbers, numbers a corner, metres that a stray of 1 is worth (pictures laid on: uv), or 0, else the stray nobody sees (colour, light)]]
// -> level(list, c, held): the list with fewer triangles, nothing straying by more than half of c (metres); held(corner): it must stay (the rim of a cell)
export function lighter(Z, P, looks) {
  const width = looks.reduce((s, l) => s + l[1], 0), of = new Int32Array(P.length / 3).fill(-1);
  return (list, c, held) => {
    const src = [], ix = new Uint32Array(list.length); for (let i = 0; i < list.length; i++) { const v = list[i]; let q = of[v]; if (q < 0) { q = of[v] = src.length; src.push(v); } ix[i] = q; } for (const v of src) of[v] = -1;
    const n = src.length, X = new Float32Array(n * 3), Y = new Float32Array(n * width), K = new Uint8Array(n), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let q = 0; q < n; q++) { const v = src[q]; for (let d = 0; d < 3; d++) { const x = (X[q * 3 + d] = P[v * 3 + d]); if (x < lo[d]) lo[d] = x; if (x > hi[d]) hi[d] = x; } let o = q * width; for (const [a, s] of looks) for (let d = 0; d < s; d++) Y[o++] = a[v * s + d]; K[q] = held(v) ? 1 : 0; }
    const size = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 1, W = []; for (const [, s, fix, soft] of looks) for (let d = 0; d < s; d++) W.push((fix || c * 0.5 / soft) / size);
    // corners at one place with looks of their own may join too (walls of many faces hang on this) as long as no surface is lost by it: thin plates with two sides fell in on themselves
    const area = (I) => { let sum = 0; for (let i = 0; i < I.length; i += 3) { const p = I[i] * 3, q = I[i + 1] * 3, r = I[i + 2] * 3, a = X[q] - X[p], b = X[q + 1] - X[p + 1], e = X[q + 2] - X[p + 2], f = X[r] - X[p], g = X[r + 1] - X[p + 1], h = X[r + 2] - X[p + 2]; const u = b * h - e * g, v = e * f - a * h, w = a * g - b * f; sum += Math.sqrt(u * u + v * v + w * w); } return sum; }, all = area(ix);
    for (const how of [['ErrorAbsolute', 'Permissive'], ['ErrorAbsolute']]) { const [r] = Z.simplifyWithAttributes(ix, X, 3, Y, width, W, K, 0, c * 0.5, how); if (Math.abs(area(r) - all) > all * 0.02) continue; for (let i = 0; i < r.length; i++) r[i] = src[r[i]]; return r; }
    return list;
  };
}
