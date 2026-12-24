// Packs a piece made by rockgen.py: the full grid simplified to its levels (their borders the same, so that neighbours and levels meet), meshopt-coded, in a
// module of its own per level; the two maps as WebP in the near module, small ones in the far module.
//   MESHOPT=<folder with node_modules/meshoptimizer> node pack.mjs <work dir> <name> <out dir>
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const [, , W, name, out] = process.argv, req = createRequire(process.env.MESHOPT + '/x.js'), { MeshoptSimplifier: S, MeshoptEncoder: E } = await import(pathToFileURL(req.resolve('meshoptimizer')).href); await S.ready; await E.ready; S.useExperimentalFeatures = true;
const M = JSON.parse(readFileSync(`${W}/${name}.json`)), f32 = (k) => { const b = readFileSync(`${W}/${name}-${k}.bin`); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); }, P = f32('p'), N = f32('m'), UV = f32('uv'), { rows, cols } = M;
const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); } const Q = Math.max(...hi.map((h, i) => h - lo[i])) / 65535;
const I = new Uint32Array((rows - 1) * (cols - 1) * 6); let q = 0; for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) { const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1, p = (x, y) => (P[x * 3] - P[y * 3]) ** 2 + (P[x * 3 + 1] - P[y * 3 + 1]) ** 2 + (P[x * 3 + 2] - P[y * 3 + 2]) ** 2; I.set(p(a, d) < p(b, c) ? [a, b, d, a, d, c] : [a, b, c, b, d, c], q); q += 6; }
const b64 = (u) => Buffer.from(u.buffer, u.byteOffset, u.byteLength).toString('base64'), img = (k) => `data:image/webp;base64,${readFileSync(`${W}/${name}-${k}.webp`).toString('base64')}`;
M.tris.forEach((t, l) => {
  let [J, err] = S.simplifyWithAttributes(I, P, 3, N, 3, l ? [0.15, 0.15, 0.15] : [0.35, 0.35, 0.35], null, t * 3, 1, ['LockBorder']); if (l === 0 && !J.length) J = I;
  J = new Uint32Array(J); const [map, n] = E.reorderMesh(J, true, true), V = new Uint8Array(n * 16), v = new DataView(V.buffer); for (let i = 0; i < map.length; i++) { const o = map[i]; if (o === 0xffffffff) continue; for (let k = 0; k < 3; k++) { v.setUint16(o * 16 + k * 2, Math.round((P[i * 3 + k] - lo[k]) / Q), true); v.setInt8(o * 16 + 8 + k, Math.round(N[i * 3 + k] * 127)); } v.setUint16(o * 16 + 12, Math.round(UV[i * 2] * 65535), true); v.setUint16(o * 16 + 14, Math.round(UV[i * 2 + 1] * 65535), true); }
  const vb = E.encodeVertexBuffer(V, n, 16), ib = E.encodeIndexBuffer(new Uint8Array(J.buffer), J.length, 4), { rows: _r, cols: _c, tris: _t, ...rest } = M;
  const far = l === M.tris.length - 1, body = { ...rest, n, i: J.length, lo, q: Q, v: b64(vb), x: b64(ib), normal: img(far && l ? 'nf' : 'n'), colour: img(far && l ? 'cf' : 'c') };
  const s = `// made by src/lib/rock/gen (rockgen.py, pack.mjs): ${name}, level ${l}, ${J.length / 3} triangles\nexport default ${JSON.stringify(body)};\n`; writeFileSync(`${out}/${name}-${l}.js`, s); console.log(name, 'level', l, J.length / 3, 'tris', n, 'points', 'off by', (err * Math.max(...hi.map((h, i) => h - lo[i]))).toFixed(3), 'm,', (s.length / 1024).toFixed(0), 'KB');
});
