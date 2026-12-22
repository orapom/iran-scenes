// Author-time step (copied from the Imam Reza Shrine's sculta pipeline): turns a sculta .glb (the column, or the hall)
// into <name>-mesh.js, a compact module the scene loads lazily (the build ships no .glb). Per part: an
// ambient-occlusion term baked per vertex by casting rays (length RAY) against all the parts of that file, then
// welded, int16 positions, no normals (recomputed in load.js), varint deltas in base64 (see the pack step).
//   sculta eval --scene -o /tmp/nasir-column.glb column.sculta && node convert.mjs /tmp/nasir-column.glb column 0.3 14
// (the numbers: the rays' length in metres, then how many, 24 if left out)
//   sculta eval --scene -o /tmp/nasir-hall.glb hall.sculta && node convert.mjs /tmp/nasir-hall.glb hall 2.5
import { readFileSync, writeFileSync } from 'node:fs';

const b = readFileSync(process.argv[2]);
const jl = b.readUInt32LE(12), J = JSON.parse(b.subarray(20, 20 + jl).toString());
const bin = b.subarray(20 + jl + 8);
const acc = (i) => {
  const a = J.accessors[i], v = J.bufferViews[a.bufferView], n = { SCALAR: 1, VEC3: 3 }[a.type];
  const off = (v.byteOffset || 0) + (a.byteOffset || 0);
  const C = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType];
  return new C(bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + a.count * n * C.BYTES_PER_ELEMENT));
};
const parts = J.nodes.map((nd) => {
  const p = J.meshes[nd.mesh].primitives[0];
  return { name: nd.name, pos: acc(p.attributes.POSITION), nrm: acc(p.attributes.NORMAL), idx: acc(p.indices) };
});

// the columns' shaft comes straight from sculta: turn it into its spiral (gen-column.mjs)
if (process.argv[3].startsWith('column')) {
  const { turnAt } = await import('./gen-column.mjs');
  for (const P of parts) if (/shaft/.test(P.name)) for (let i = 0; i < P.pos.length; i += 3) {
    const a = turnAt(P.pos[i + 1]) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);   // the glTF is y-up: (x, height, -y)
    for (const v of [P.pos, P.nrm]) { const x = v[i], y = -v[i + 2]; v[i] = x * c - y * s; v[i + 2] = -(x * s + y * c); }
  }
}

// ---- ambient occlusion: a uniform grid over every triangle, short rays over the normal's hemisphere
const tris = [];
for (const P of parts) for (let i = 0; i < P.idx.length; i += 3) {
  const t = [0, 1, 2].map((k) => [P.pos[P.idx[i + k] * 3], P.pos[P.idx[i + k] * 3 + 1], P.pos[P.idx[i + k] * 3 + 2]]);
  tris.push(t);
}
// (a dense carving gets finer cells, or each would hold thousands of triangles)
const CS = Math.min(0.5, (Number(process.argv[4]) || 1.6) / (tris.length > 40000 ? 24 : 6)), grid = new Map(), key = (i, j, k) => (i + 512) * 1048576 + (j + 512) * 1024 + k + 512;
tris.forEach((t, n) => {
  const lo = [0, 1, 2].map((a) => Math.floor(Math.min(t[0][a], t[1][a], t[2][a]) / CS)), hi = [0, 1, 2].map((a) => Math.floor(Math.max(t[0][a], t[1][a], t[2][a]) / CS));
  for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) for (let k = lo[2]; k <= hi[2]; k++) {
    const K = key(i, j, k); if (!grid.has(K)) grid.set(K, []); grid.get(K).push(n);
  }
});
const RAY = Number(process.argv[4]) || 1.6, NR = Number(process.argv[5]) || 24;
const dirs = [];   // a fixed cosine-weighted set round +z, turned onto each normal
for (let i = 0; i < NR; i++) { const u = (i + 0.5) / NR, ph = i * 2.39996; const r = Math.sqrt(u); dirs.push([r * Math.cos(ph), r * Math.sin(ph), Math.sqrt(1 - u)]); }
function hit(o, d) {
  // march the grid cells along the ray (step half a cell) and test each triangle once
  const seen = new Set();
  for (let s = 0; s <= RAY + CS; s += CS * 0.5) {
    const c = [0, 1, 2].map((a) => Math.floor((o[a] + d[a] * Math.min(s, RAY)) / CS));
    const L = grid.get(key(c[0], c[1], c[2])); if (!L) continue;
    for (const n of L) {
      if (seen.has(n)) continue; seen.add(n);
      const [A, B, C] = tris[n];
      const e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]];
      const det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2]; if (Math.abs(det) < 1e-9) continue;
      const tv = [o[0] - A[0], o[1] - A[1], o[2] - A[2]], u = (tv[0] * p[0] + tv[1] * p[1] + tv[2] * p[2]) / det; if (u < 0 || u > 1) continue;
      const q = [tv[1] * e1[2] - tv[2] * e1[1], tv[2] * e1[0] - tv[0] * e1[2], tv[0] * e1[1] - tv[1] * e1[0]];
      const v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (v < 0 || u + v > 1) continue;
      const t = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det; if (t > 1e-3 && t < RAY) return t;
    }
  }
  return 0;
}
const t0 = Date.now();
for (const P of parts) {
  const n = P.pos.length / 3; P.ao = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const N = [P.nrm[i * 3], P.nrm[i * 3 + 1], P.nrm[i * 3 + 2]];
    const o = [P.pos[i * 3] + N[0] * 0.01, P.pos[i * 3 + 1] + N[1] * 0.01, P.pos[i * 3 + 2] + N[2] * 0.01];
    const T = Math.abs(N[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const X = [N[1] * T[2] - N[2] * T[1], N[2] * T[0] - N[0] * T[2], N[0] * T[1] - N[1] * T[0]], xl = Math.hypot(...X); X.forEach((_, a) => (X[a] /= xl));
    const Y = [N[1] * X[2] - N[2] * X[1], N[2] * X[0] - N[0] * X[2], N[0] * X[1] - N[1] * X[0]];
    let occ = 0;
    for (const [a, c, z] of dirs) {
      const d = [X[0] * a + Y[0] * c + N[0] * z, X[1] * a + Y[1] * c + N[1] * z, X[2] * a + Y[2] * c + N[2] * z];
      const t = hit(o, d); if (t) occ += 1 - t / RAY * 0.6;   // near hits count most
    }
    P.ao[i] = Math.round(255 * Math.max(0, 1 - occ / NR));
  }
}
console.log(`ao baked in ${Date.now() - t0} ms`);

// ---- pack (small: the scene pays for these bytes): weld the vertices (same quantised position), keep positions as
// int16 over the part's box and the baked AO as a byte, drop the normals (the loader recomputes them with a crease
// angle, so cells' edges stay sharp and the vault stays smooth), and code every stream as zigzag varints of the
// difference to the previous value, vertices in first-use order, so the deltas are small and gzip packs them well
const b64 = (u8) => Buffer.from(u8).toString('base64');
function varints(vals) { const o = []; for (const v of vals) { let z = v < 0 ? -2 * v - 1 : 2 * v; while (z >= 128) { o.push((z & 127) | 128); z = Math.floor(z / 128); } o.push(z); } return Uint8Array.from(o); }
let out = `// GENERATED by convert.mjs from ${process.argv[3]}.sculta (sculta 0.4.7): edit those, not this. CC0. Loaded lazily (load.js).
// Per part: box min/size, crease angle, then base64 zigzag-varint deltas of: welded positions (int16 over the box,
// x y z interleaved), baked ambient occlusion (byte), indices (first-use order, as the gap below the high-water mark).
export const PARTS = {\n`;
let bytes = 0;
const CREASE = { shaft: 50, foot: 50, neck: 35, bell: 36, leaves: 44, impost: 1, relief: 30, walls: 1, vault: 40 };
for (const P of parts) {
  const n0 = P.pos.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n0; i++) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], P.pos[i * 3 + a]); hi[a] = Math.max(hi[a], P.pos[i * 3 + a]); }
  const sz = hi.map((h, a) => Math.max(1e-6, h - lo[a]));
  const qv = (i, a) => Math.round((P.pos[i * 3 + a] - lo[a]) / sz[a] * 32767);
  // weld: first-use order through the index buffer; AO averaged over the merged copies
  const map = new Map(), remap = new Int32Array(n0).fill(-1), q = [], aoS = [], aoN = [], idx = [];
  for (let t = 0; t < P.idx.length; t++) {
    const i = P.idx[t];
    if (remap[i] < 0) {
      const k = qv(i, 0) + ',' + qv(i, 1) + ',' + qv(i, 2);
      if (!map.has(k)) { map.set(k, q.length / 3); q.push(qv(i, 0), qv(i, 1), qv(i, 2)); aoS.push(0); aoN.push(0); }
      remap[i] = map.get(k);
      aoS[remap[i]] += P.ao[i]; aoN[remap[i]]++;
    }
    idx.push(remap[i]);
  }
  // drop triangles that welding collapsed
  const tri = [];
  for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]]; if (a !== b && b !== c && a !== c) tri.push(a, b, c); }
  const n = q.length / 3, ao = aoS.map((s, i) => Math.round(s / aoN[i]));
  const dq = []; for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) dq.push(q[i * 3 + a] - (i ? q[(i - 1) * 3 + a] : 0));
  const da = ao.map((v, i) => v - (i ? ao[i - 1] : 0));
  let hw = 0; const di = tri.map((v) => { const d = hw - v; if (v === hw) hw++; return d; });
  const s = { p: b64(varints(dq)), a: b64(varints(da)), i: b64(varints(di)) };
  bytes += s.p.length + s.a.length + s.i.length;
  out += `  ${P.name}: { lo: [${lo.map((v) => +v.toFixed(5))}], sz: [${sz.map((v) => +v.toFixed(5))}], crease: ${CREASE[P.name] ?? 40}, n: ${n}, tris: ${tri.length / 3},\n    p: '${s.p}',\n    a: '${s.a}',\n    i: '${s.i}' },\n`;
  console.log(`${P.name}: ${n0} -> ${n} verts, ${tri.length / 3} tris`);
}
out += '};\n';
writeFileSync(new URL(`./${process.argv[3]}-mesh.js`, import.meta.url), out);
console.log(`${process.argv[3]}-mesh.js: ${out.length} bytes (${bytes} of base64)`);
