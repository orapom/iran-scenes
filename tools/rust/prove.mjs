// Proves the Rust side's shapes against three.js: every corner, normal, coordinate, shade and index of every mesh.
//   node tools/rust/lab.mjs meshes js .work/dump/meshes ; node tools/rust/prove.mjs .work/dump/meshes
import { readFileSync } from 'node:fs';
const dir = process.argv[2], J = JSON.parse(readFileSync(`${dir}/meshes.json`)), mod = await WebAssembly.compile(readFileSync('site/rust/hall.wasm')), env = {}; for (const i of WebAssembly.Module.imports(mod)) (env[i.module] ||= {})[i.name] = () => 0;
const { exports: E } = await WebAssembly.instantiate(mod, env), t0 = performance.now(), n = E.prove_make(), ms = performance.now() - t0, K = ['position', 'normal', 'uv', 'color', 'color', 'aEdge', 'aTile', 'aRho'], bytes = (i, k, w) => new Uint8Array(E.memory.buffer, E.prove_ptr(i, k), E.prove_len(i, k) * w).slice();
const mine = new Map(), theirs = new Map(); let bad = 0, corners = 0; const most = {};
for (let i = 0; i < n; i++) { const name = Buffer.from(bytes(i, 9, 1)).toString(); if (!mine.has(name)) mine.set(name, []); mine.get(name).push(i); }
const alias = (s) => (/^rug-\d/.test(s) ? 'rug' : /^runner-/.test(s) ? 'runner' : s === '' ? 'furnishing' : s), F = [...(mine.get('wood') || []), ...(mine.get('cloth') || [])]; mine.delete('wood'); mine.delete('cloth'); mine.set('furnishing', F);
for (const m of J.meshes) { const k = alias(m.name); if (!theirs.has(k)) theirs.set(k, []); theirs.get(k).push(m); }
for (const [name, list] of theirs) list.forEach((m, j) => {
  const i = mine.get(name)?.[j]; if (i === undefined) { console.log(`missing: ${name}`); bad++; return; } const line = [];
  for (const [k, id] of Object.entries(m.attrs)) {
    if (k === 'wide') continue; const u8 = readFileSync(`${dir}/mesh-${id}.bin`), a = k === 'index' ? (m.attrs.wide === 2 ? new Uint16Array(u8.buffer, u8.byteOffset, u8.length / 2) : new Uint32Array(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.length))) : new Float32Array(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.length));
    const q = k === 'index' ? 8 : k === 'color' && E.prove_len(i, 4) ? 4 : K.indexOf(k), r = bytes(i, q, 4), b = k === 'index' ? new Uint32Array(r.buffer) : new Float32Array(r.buffer);
    if (a.length !== b.length) { bad++; line.push(`${k}: ${a.length} there, ${b.length} here`); continue; } let d = 0, w = 0, off = 0; for (let x = 0; x < a.length; x++) { const e = Math.abs(a[x] - b[x]); if (!(e <= d)) { d = e; w = x; } if (e > 1e-5) off++; } if (k === 'position') corners += a.length / 3; most[k] = Math.max(most[k] || 0, d); if (!(d < 2e-4)) { bad++; line.push(`${k}: ${off} of ${a.length} differ, most ${d} at ${w} (${a[w]} there, ${b[w]} here)`); }
  }
  if (line.length) console.log(name, j, line.join('; '));
});
console.log(`${J.meshes.length} meshes there, ${n} here, ${corners} corners; largest differences: ${Object.entries(most).map(([k, v]) => `${k} ${v.toExponential(1)}`).join(', ')}; ${bad ? bad + ' FAULTS' : 'all the same'}; made in ${ms.toFixed(0)} ms (node, first run)`); process.exit(bad ? 1 : 0);
