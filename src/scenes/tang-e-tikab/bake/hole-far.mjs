// The Halal-Haram Hole's fine mesh for eyes further off: the same points, a tenth of the triangles. Run after "bake-rock.mjs hole":
//   MESHOPT=<folder with node_modules/meshoptimizer> node hole-far.mjs
import { writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { DATA, TABLE, Q, OFF } from '../hole-data.js';
const req = createRequire(process.env.MESHOPT + '/x.js'), { MeshoptSimplifier: S, MeshoptEncoder: E, MeshoptDecoder: D } = await import(pathToFileURL(req.resolve('meshoptimizer')).href); await S.ready; await E.ready; await D.ready;
const B = Buffer.from(DATA, 'base64'), [, , nv, ni, bv, bi] = TABLE[0], V = new Uint8Array(nv * 12), I = new Uint8Array(ni * 4); D.decodeVertexBuffer(V, nv, 12, B.subarray(0, bv)); D.decodeIndexBuffer(I, ni, 4, B.subarray(bv, bv + bi));
const s = new Int16Array(V.buffer), P = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = (s[i * 6 + k] + 32768) / Q + OFF[k];
const [J, e] = S.simplify(new Uint32Array(I.buffer), P, 3, 18000, 0.035 / S.getScale(P, 3), ['LockBorder']), z = E.encodeIndexBuffer(new Uint8Array(J.buffer, J.byteOffset, J.byteLength), J.length, 4);
writeFileSync(new URL('../hole-far.js', import.meta.url), `// The hole's mesh for eyes further off, made by bake/hole-far.mjs: triangles over the points of hole-data.js. Do not edit.\nexport const N = ${J.length};\nexport const DATA = "${Buffer.from(z).toString('base64')}";\n`);
console.log('triangles', ni / 3, '->', J.length / 3, 'error', (e * S.getScale(P, 3)).toFixed(3), 'm', z.length, 'bytes');
