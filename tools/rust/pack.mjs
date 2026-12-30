// Writes rust/data/meshes.bin from the scene's carved shapes (sculta/*-mesh.js): the same packed numbers, as bytes instead of base64 text.
//   node tools/rust/pack.mjs
import { writeFileSync } from 'node:fs';
const S = '../../src/scenes/nasir-al-mulk/sculta/', P = { ...(await import(S + 'column-mesh.js')).PARTS, ...(await import(S + 'hall-mesh.js')).PARTS, ...(await import(S + 'column-far-mesh.js')).PARTS }, out = [];
const u32 = (v) => { const b = Buffer.alloc(4); b.writeUInt32LE(v); return b; }, f64 = (v) => { const b = Buffer.alloc(8); b.writeDoubleLE(v); return b; };
for (const [name, p] of Object.entries(P)) {
  const parts = [p.p, p.a, p.i].map((s) => Buffer.from(s, 'base64')), body = Buffer.concat([...p.lo, ...p.sz, p.crease].map(f64).concat(u32(p.n), u32(p.tris), ...parts.flatMap((b) => [u32(b.length), b])));
  out.push(u32(name.length), Buffer.from(name), u32(body.length), body);
}
const b = Buffer.concat(out); writeFileSync(new URL('../../rust/data/meshes.bin', import.meta.url), b); console.log(`rust/data/meshes.bin: ${Object.keys(P).length} shapes, ${b.length} bytes`);
