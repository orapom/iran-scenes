// The ground's mesh and its colours: trodden earth and stone in the lanes, tangled green on the banks between houses,
// grass and dry herbs on the open slope with bare earth in the gullies and the road's orange cut, dark litter under the
// trees, gravel by the river; asphalt and gravel roads. And the far ranges, coarse, from the wide elevation grid.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Color, MathUtils } from 'three';
import { rawDem } from './ground.js';

const C = (h) => new Color(h);
const K = { street: C('#b0a385'), stone: C('#a39c8b'), bank: C('#998a68'), scrub: C('#5a7032'), grass: C('#7c8654'), dry: C('#a59a76'), floor: C('#34481f'), rock: C('#8b8577'), bed: C('#918c80'), cut: C('#c29a6c'), gravel: C('#a79c86'), asphalt: C('#6f6d69'), earth: C('#9a7c58'), yard: C('#a49a86') };

export function* terrainMesh(G, T, P, mat) {
  const { xs, zs, NX, NZ, H, flag } = T, { hn, vn, S } = G, N = NX * NZ, pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), nor = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = xs[i], z = zs[j]; pos[k * 3] = x; pos[k * 3 + 1] = H[k]; pos[k * 3 + 2] = z; uv[k * 2] = x / 6; uv[k * 2 + 1] = z / 6;
    const a = i ? k - 1 : k, b = i < NX - 1 ? k + 1 : k, c = j ? k - NX : k, d = j < NZ - 1 ? k + NX : k;
    const nx = -(H[b] - H[a]) / (xs[Math.min(NX - 1, i + 1)] - xs[Math.max(0, i - 1)]), nz = -(H[d] - H[c]) / (zs[Math.min(NZ - 1, j + 1)] - zs[Math.max(0, j - 1)]), l = 1 / Math.hypot(nx, 1, nz);
    nor[k * 3] = nx * l; nor[k * 3 + 1] = l; nor[k * 3 + 2] = nz * l;
  }
  yield; const c = new Color(), wood = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    if (k % 9000 === 8999) yield;
    const x = pos[k * 3], z = pos[k * 3 + 2], n = -z, ny = nor[k * 3 + 1], rim = z < -242 || x > 216, w = wood[k] = rim ? (G.wood(x, n) + G.wood(x + 16, n + 9) + G.wood(x - 11, n - 15)) / 3 : G.wood(x, n), f1 = G.fbm(hn, x * 0.021 + 2, n * 0.03, 3), f2 = G.fbm(vn, x * 0.13, n * 0.13, 2);
    c.copy(K.grass).lerp(K.dry, S(0.38, 0.6, f1)).lerp(K.earth, S(0.55, 0.75, f2) * S(0.93, 0.78, ny) * 0.7);
    c.lerp(K.floor, S(0.2, 0.8, w) * 0.95).multiplyScalar(0.8 + 0.4 * f2);
    c.lerp(K.rock, S(0.68, 0.5, ny) * 0.75);
    const near = Math.abs(x) < 330 && Math.abs(z) < 330;
    if (near) {
      const v = P.nearList(x, z).length ? 1 : 0, fl = flag[k];
      if (v) c.lerp(K.bank, 0.8 * S(0.62, 0.4, f2)).lerp(K.scrub, 0.55 * S(0.45, 0.62, f2));
      if (v && fl !== 2) c.lerp(K.rock, S(0.62, 0.42, ny) * 0.8); if (fl === 4) c.copy(K.stone).multiplyScalar(0.85 + 0.25 * f2); else if (fl === 2) c.lerp(K.street, 0.9); else if (fl === 1) c.copy(K.street).multiplyScalar(0.8); else if (v) c.lerp(K.bank, S(0.9, 0.7, ny) * 0.6);
      const p = G.nearPath(x, n, 4); if (p) c.lerp(p.item.k === 'path' ? K.dry : K.stone, S(p.item.w / 2 + 0.9, p.item.w / 2 - 0.2, p.d) * (0.8 + 0.3 * f2));
      if (G.parking(x, n)) c.lerp(K.yard, 0.9);
    }
    const r = G.nearRoad(x, n, 15);
    if (r) { const hw = r.item.w / 2; if (r.item.cut) c.lerp(K.cut, S(hw + 9, hw + 2, r.d) * S(0.97, 0.8, ny) * (0.5 + 0.6 * f2)); c.lerp(r.item.k === 'asphalt' ? K.asphalt : K.gravel, S(hw + 0.9, hw - 0.4, r.d)); }
    const rv = G.nearRiver(x, n, 14); if (rv && !(r && r.d < r.item.w / 2)) c.lerp(K.bed, S(8.5, 5, rv.d));
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
  }
  const idx = new Uint32Array((NX - 1) * (NZ - 1) * 6); let q = 0;
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, d = a + NX, e = d + 1; idx[q++] = a; idx[q++] = d; idx[q++] = b; idx[q++] = b; idx[q++] = d; idx[q++] = e; }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(new Uint32BufferAttribute(idx, 1)); g.computeBoundingSphere();
  const m = new Mesh(g, mat); m.name = 'terrain'; return m;
}

// the ranges beyond: the wide grid, ridged by noise, forest up to about 1900 m, then pasture, rock and winter snow
export function farMesh(G, T, mat) {
  const X0 = -2950, X1 = 5400, N0 = 300, N1 = 6350, nx = 190, nz = 150, x0 = T.xs[0], x1 = T.xs[T.NX - 1], n1 = -T.zs[0], pos = [], col = [], uv = [], idx = [], { hn, vn, S } = G;
  const y = (x, n) => rawDem(x, n) + (G.fbm(hn, x * 0.0045 + 3, n * 0.0045, 5) - 0.55) * 80 - Math.abs(G.fbm(vn, x * 0.009, n * 0.009 + 4, 3) - 0.5) * 60;
  const ys = new Float32Array((nx + 1) * (nz + 1)), c = new Color(), forest = C('#34452a'), past = C('#7c7650'), rock = C('#837f77'), snow = C('#e6eaee');
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + (X1 - X0) * i / nx, n = N0 + (N1 - N0) * j / nz, inn = Math.min(x - x0, x1 - x, n1 - n); ys[j * (nx + 1) + i] = y(x, n) - S(-20, 120, inn) * 160; pos.push(x, ys[j * (nx + 1) + i], -n); uv.push(x / 40, n / 40); }
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const k = j * (nx + 1) + i, x = pos[k * 3], h = pos[k * 3 + 1] + 950, n = -pos[k * 3 + 2], sl = Math.hypot((ys[k + (i < nx ? 1 : 0)] - ys[k - (i ? 1 : 0)]) / 88, (ys[k + (j < nz ? nx + 1 : 0)] - ys[k - (j ? nx + 1 : 0)]) / 80), f = G.fbm(hn, x * 0.004, n * 0.004, 4), f2 = G.fbm(vn, x * 0.02, n * 0.02, 3);
    c.copy(forest).multiplyScalar(0.75 + 0.5 * f2).lerp(past, S(1750, 2000, h + (f - 0.5) * 500)).lerp(rock, S(0.75, 1.2, sl) * S(1600, 2000, h)); c.lerp(snow, S(2250, 2620, h + (f2 - 0.5) * 500) * S(1.1, 0.55, sl) * 0.75);
    col.push(c.r, c.g, c.b);
    if (i < nx && j < nz) { const a = k, b = k + 1, d = k + nx + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new Mesh(g, mat); m.name = 'far'; return m;
}
