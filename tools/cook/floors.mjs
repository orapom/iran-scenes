// Makes a scene's walking floors beforehand (src/cooked/README.md, "Walking floors"): opens the built scene as a phone does, waits until all its parts are there, lets explore mode read every
// floor whole, in each state of the place, packs them (src/explore-ready.js) and compares what comes out with what went in: the same cells blocked, the same steps possible.
//   OUT=dist-x node tools/build.mjs <id>;  node tools/cook/floors.mjs <id> dist-x [out folder: cooked/floors]     -> <out>/<id>-<hash>.bin, noted in src/cooked/floors.json
//   ... --check     the scene's code changed: are its floors still those on the branch `cooked` (or in FLOORS=<folder>)? Yes: noted. No (code 1): make them again
//   ... --fresh     both: checked, and made again if they are others (tools/work/publish-part.sh)
// Then: zsh tools/cook/push-floors.sh <file>, and publish src/cooked/floors.json after it said PUSHED. Never to main.
import { chromium } from 'playwright'; import { createServer } from 'node:http'; import { createHash } from 'node:crypto'; import { deflateSync, inflateSync } from 'node:zlib'; import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { extname, join } from 'node:path'; import { floorCodeOf } from './code.mjs'; import { pack, unpack } from '../../src/explore-ready.js';
const A = process.argv.slice(2), take = (o) => A.includes(o) && !!A.splice(A.indexOf(o), 1), fresh = take('--fresh'), check = take('--check') || fresh, [id, dist, dest = 'cooked/floors'] = A; if (!dist) { console.log('node tools/cook/floors.mjs <id> <dist folder> [out folder] [--check | --fresh]'); process.exit(2); }
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' }, got = new Map();
const server = createServer((q, r) => { const u = new URL(q.url, 'http://x'); if (q.method === 'POST') { const B = []; q.on('data', (b) => B.push(b)); q.on('end', () => { got.set(u.pathname.slice(1), Buffer.concat(B)); r.end('ok'); }); return; }
  let f = join(dist, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html'; try { const b = readFileSync(f); r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); const base = `http://localhost:${server.address().port}`;
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), floors = [], starts = new Map(); let why = '';
try {
  const c = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  for (let eras = [null], n = 0; n < eras.length; n++) {
    const p = await c.newPage(); p.on('pageerror', (e) => console.log('page:', String(e).slice(0, 200)));
    await p.goto(`${base}/${id}/?debug=1&floors=0&behind=0&explore=1&date=2026-12-22&time=12:00${eras[n] ? `&era=${eras[n]}` : ''}`); await p.waitForFunction(() => window.__view?.explore?.state === 'on', null, { timeout: 300000, polling: 500 });
    if (!n) eras = await p.evaluate(() => { const { eras: E, era } = window.__view; return E ? [era, ...E.filter((e) => e !== era)] : null; }) || [null];   // (the state the page opens in first)
    // all there: nothing on its way, and what the floors list stays the same for 8 s
    const now = () => p.evaluate(() => { const v = window.__view; window.__alaeddin?.finish?.(); return JSON.stringify([v.pending?.() || [], v.explore.levels.map((L) => L.ver)]); });
    let was = '', same = 0; for (let k = 0; k < 90 && same < 4; k++) { await p.waitForTimeout(2000); const q = await now(); same = q === was && q.startsWith('[[]') ? same + 1 : 0; was = q; } if (same < 4) why = `still changing after 3 minutes: ${was.slice(0, 200)}`;
    const L = await p.evaluate(async () => { const X = window.__view.explore, out = []; for (const L of X.levels) { if (!L.here) { out.push({ id: L.id, away: 1 }); continue; } const a = X.whole(L); if (!a) { out.push({ id: L.id, land: 1 }); continue; } const b = X.whole(L); let odd = 0; const both = (k) => [...new Set([...a[k], ...b[k]])]; for (let i = 0; i < a.H.length; i++) if (a.blk[i] !== b.blk[i] || Math.abs(a.H[i] - b.H[i]) > 0.02) odd++; const k = out.length; await fetch(`/H${k}`, { method: 'POST', body: a.H }); await fetch(`/B${k}`, { method: 'POST', body: a.blk }); const { H, blk, names, ...r } = a; out.push({ ...r, k, odd, ground: both('ground'), solids: both('solids'), posts: both('posts') }); /* (what was hidden at one of the two readings and changed no cell belongs to it too) */ } return { out, at: ((i) => { const c = Math.cos(X.turn), s = Math.sin(X.turn); return [i.pos[0] * c - i.pos[2] * s, i.floor, i.pos[0] * s + i.pos[2] * c]; })(X.info()) }; }); starts.set(eras[n], L.at);
    for (const q of L.out) { if (q.away || q.land) { console.log(`${id} ${eras[n] || ''} ${q.id}: ${q.away ? 'not there from the start, read when it comes' : 'a land of its own function, no grid'}`); continue; }
      const f = got.get(`H${q.k}`); q.H = new Float32Array(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)); q.blk = new Uint8Array(got.get(`B${q.k}`)); if (q.odd) { console.log(`${id} ${q.id}: read twice, not the same (${q.odd} cells), left out`); continue; } floors.push(q); }
    await p.close();
  }
} finally { await b.close(); server.close(); }
if (why) { console.log(`${id}: ${why}`); process.exit(1); } if (!floors.length) { console.log(`${id}: no floor to make`); process.exit(3); }

// may a body stand in each cell, coming from its own height (explore.js, free())? What differs between two grids of the same cells
const STEP = 0.5, R = 0.35;
function differ(a, b) {
  const { nx, nz, cell } = a, ring = [[0, 0], ...Array.from({ length: 8 }, (_, k) => [Math.round(Math.cos(k * Math.PI / 4) * R / cell), Math.round(Math.sin(k * Math.PI / 4) * R / cell)])], stands = (g, i, j, q) => { const h = g.H[q]; if (h !== h) return false; for (const [x, z] of ring) { const c = (j + z) * nx + i + x; if (i + x < 0 || i + x >= nx || j + z < 0 || j + z >= nz || g.blk[c]) return false; const y = g.H[c]; if (y !== y || Math.abs(y - h) > STEP + (x || z ? R * 0.6 : 0)) return false; } return true; };
  let blocked = 0, height = 0, most = 0, stand = 0, step = 0, free = 0; for (let j = 0, q = 0; j < nz; j++) for (let i = 0; i < nx; i++, q++) {
    if (a.blk[q] !== b.blk[q]) blocked++; const d = Math.abs(a.H[q] - b.H[q]); if ((a.H[q] !== a.H[q]) !== (b.H[q] !== b.H[q]) || d > 0.02) height++; if (d > most) most = d; if (a.blk[q] && b.blk[q]) continue;
    const s = stands(a, i, j, q); free += s; if (s !== stands(b, i, j, q)) stand++; for (const n of [q + 1, q + nx]) if (n < a.H.length && (Math.abs(a.H[n] - a.H[q]) <= STEP) !== (Math.abs(b.H[n] - b.H[q]) <= STEP)) step++; }
  return { blocked, height, most, stand, step, free };
}
// where can one get to on foot from `at`, over all floors of one state (doors, stairs, kerbs)? The cells reached, floor by floor
function reach(G, at) {
  const seen = G.map((g) => new Uint8Array(g.H.length)), free = (g, x, z, from) => { for (let k = -1; k < 8; k++) { const i = Math.floor((x + (k < 0 ? 0 : Math.cos(k * Math.PI / 4) * R) - g.gx0) / g.cell), j = Math.floor((z + (k < 0 ? 0 : Math.sin(k * Math.PI / 4) * R) - g.gz0) / g.cell), q = j * g.nx + i; if (i < 0 || j < 0 || i >= g.nx || j >= g.nz || g.blk[q]) return -1; const h = g.H[q]; if (h !== h || Math.abs(h - from) > STEP + (k < 0 ? 0 : R * 0.6)) return -1; } return Math.floor((z - g.gz0) / g.cell) * g.nx + Math.floor((x - g.gx0) / g.cell); };
  const todo = [], go = (n, x, z, from) => { const q = free(G[n], x, z, from); if (q < 0) return false; if (!seen[n][q]) { seen[n][q] = 1; todo.push(n, q); } return true; };
  G.forEach((g, n) => { const i = Math.floor((at[0] - g.gx0) / g.cell), j = Math.floor((at[2] - g.gz0) / g.cell), h = g.H[j * g.nx + i]; if (Math.abs(h - at[1]) < 0.6) go(n, g.gx0 + (i + 0.5) * g.cell, g.gz0 + (j + 0.5) * g.cell, h); });
  while (todo.length) { const q = todo.pop(), n = todo.pop(), g = G[n], i = q % g.nx, x = g.gx0 + (i + 0.5) * g.cell, z = g.gz0 + ((q - i) / g.nx + 0.5) * g.cell; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!go(n, x + a * g.cell, z + b * g.cell, g.H[q])) for (let m = 0; m < G.length; m++) if (m !== n) go(m, x + a * g.cell, z + b * g.cell, g.H[q]); }
  return seen;
}
const back = (z, f) => { const it = unpack(new Uint8Array(inflateSync(z)), f.nx, f.nz, undefined, f.per); for (;;) { const q = it.next(); if (q.done) return { ...f, ...q.value }; } };
const NOTED = new URL('../../src/cooked/floors.json', import.meta.url), N = JSON.parse(readFileSync(NOTED, 'utf8')), note = async (file, eras) => { N[id] = { code: await floorCodeOf(id), file, eras }; writeFileSync(NOTED, `{\n${Object.entries(N).sort().map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`); };
const ways = (now, was, where, only) => { for (const [era, at] of starts) { if (only !== undefined && era !== only) continue; const F = now.filter((q) => q.era === era), a = reach(F, at), b = reach(F.map((q) => was.find((t) => t.id === q.id && t.era === era)), at); let n = 0, odd = 0; a.forEach((s, k) => { for (let i = 0; i < s.length; i++) { n += s[i]; odd += s[i] !== b[k][i]; } }); where.quiet || console.log(`${id} ${era || ''}: on foot from where one begins ${n} cells are reached on ${a.filter((s) => s.includes(1)).length} floors, ${odd} not alike`); where.odd += odd > n * 1e-4; } };
const uniq = (l) => [...new Set(l)].sort((x, y) => x - y);
if (check && (!fresh || N[id])) {
  if (!N[id]) { console.log(`${id}: never made`); process.exit(1); } const f = N[id].file, B = (() => { try { return process.env.FLOORS ? readFileSync(join(process.env.FLOORS, f)) : execFileSync('git', ['show', `origin/cooked:floors/${f}`], { maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { console.log(`${id}: ${f} is not on the branch cooked`); return null; } })(), T = { floors: [] }, cut = ([a, l]) => B.subarray(a, a + l); for (const [o] of B ? Object.values(N[id].eras).filter(Boolean) : []) { const n = B.readUInt32LE(o), on = ([a, ...r]) => [a + o + 4 + n, ...r]; T.floors.push(...JSON.parse(B.subarray(o + 4, o + 4 + n).toString()).floors.map((t) => ({ ...t, at: on(t.at), keys: on(t.keys) }))); } let bad = !B;   // (a floor left out as not worth it is not looked at)
  for (const t of T.floors) { const q = floors.find((x) => x.id === t.id && x.era === t.era); if (!q) { bad = true; console.log(`${id} ${t.id}: not there any more`); continue; } if ( t.nx !== q.nx || t.nz !== q.nz || Math.abs(t.gx0 - q.gx0) + Math.abs(t.gz0 - q.gz0) > 1e-3) { bad = true; console.log(`${id} ${q.id}: laid otherwise`); continue; }
    const k = inflateSync(cut(t.keys)), K = new Uint32Array(k.buffer.slice(k.byteOffset, k.byteOffset + k.length)), now = [...uniq(q.ground), ...uniq(q.solids), ...uniq(q.posts)], d = differ(q, back(cut(t.at), t)); if (d.blocked || d.height || K.length !== now.length || now.some((v, i) => v !== K[i])) { bad = true; console.log(`${id} ${q.id}: ${d.blocked} cells blocked otherwise, ${d.height} at another height, or read from other things`); } }
  if (bad && !fresh) { console.log(`${id}: its floors are not those made beforehand, make them again`); process.exit(1); } if (!bad) { await note(f, N[id].eras); console.log(`${id}: the floors are those made beforehand, noted`); process.exit(0); }
}
const PHONE = 16;   // a real phone reads a floor in so many times this computer's time (the shrine of Sayyid Ala al-Din Husayn, 30 Dec 2026: 4.4 s of patches there, about 1.1 on one slowed four times here); what a slow line (1.5 Mbit/s) brings later than that stays read
const SIDE = 100;   // KB: a floor beside the main one (a quarry, a plaza) that few go to is fetched by all; larger ones stay read
const parts = [], table = [], came = []; let at = 0, bad = 0; const add = (z) => { parts.push(z); at += z.length; return [at - z.length, z.length]; };
// each floor in centimetres, or finer where they let one step where one cannot, or the other way round; and the ground reached from where one begins has to be the same but for 1 cell in 10,000
const PER = [100, 400, 1000];
for (const e of starts.keys()) for (let least = 0; least < 3; least++) {
  const F = floors.filter((q) => q.era === e), B = F.map((q) => { for (let k = least; ; k++) { q.per = PER[k]; q.z = deflateSync(pack(q, q.per), { level: 9 }); const r = back(q.z, q), d = differ(q, r); if (k === 2 || d.stand <= Math.max(20, d.free * 1e-5)) return r; } }), w = { odd: 0, quiet: 1 };
  ways(F, B, w, e); if (!w.odd) break;
}
for (const q of floors) {
  const z = q.z, g = uniq(q.ground), s = uniq(q.solids), o = uniq(q.posts), t = performance.now(), r = back(z, q), took = performance.now() - t, d = differ(q, r); q.kb = z.length / 1024; const worth = q.ms >= 10 && q.kb < (q.main ? 500 : SIDE) && q.ms * PHONE > q.kb * 8.192 / 1.5; came.push(worth ? r : q); if (worth && (d.blocked || d.height || d.stand > Math.max(20, d.free * 1e-5))) bad++; if (worth) table.push({ era: q.era, id: q.id, nx: q.nx, nz: q.nz, cell: q.cell, per: q.per, gx0: q.gx0, gz0: q.gz0, box: q.box, low: Number.isFinite(q.low) ? q.low : null, at: add(z), keys: [...add(deflateSync(Buffer.from(new Uint32Array([...g, ...s, ...o]).buffer), { level: 9 })), g.length, s.length, o.length] });
  console.log(`${id} ${q.era || ''} ${q.id}: ${q.nx} x ${q.nz} cells of ${q.cell.toFixed(3)} m, heights to 1/${q.per} m, read in ${q.ms} ms, ${(z.length / 1024).toFixed(0)} KB, unpacked in ${took.toFixed(0)} ms; ${g.length} grounds, ${s.length} solids, ${o.length} posts; of ${d.free} cells to stand on ${d.stand} differ, ${d.step} steps from cell to cell, blocked otherwise ${d.blocked}, height ${(d.most * 100).toFixed(2)} cm at most${worth ? '' : ': quicker read than fetched (or too large), left out'}`);
}
{ const w = { odd: 0 }; ways(floors, came, w); bad += w.odd; }
if (bad) { console.log(`${id}: what came out is not what went in, nothing written`); process.exit(1); }
if (!table.length || floors.reduce((s, q) => s + q.ms, 0) < 40) { console.log(`${id}: hardly any work to read, nothing written`); if (N[id]) { delete N[id]; writeFileSync(NOTED, `{\n${Object.entries(N).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`); } process.exit(3); }
// one stretch of the file for each state of the place, whole in itself: a phone fetches only the one it opens
const all = Buffer.concat(parts), B = [], eras = Object.fromEntries([...starts.keys()].map((e) => [e ?? '', null])); let from = 0;
for (const e of new Set(table.map((t) => t.era))) { const P = []; let o = 0; const move = (a) => { P.push(all.subarray(a[0], a[0] + a[1])); o += a[1]; return [o - a[1], ...a.slice(1)]; }, T = Buffer.from(JSON.stringify({ floors: table.filter((t) => t.era === e).map((t) => ({ ...t, at: move(t.at), keys: move(t.keys) })) })), head = Buffer.alloc(4); head.writeUInt32LE(T.length); const s = Buffer.concat([head, T, ...P]); B.push(s); eras[e ?? ''] = [from, s.length]; from += s.length; }
const Z = Buffer.concat(B), file = `${id}-${createHash('sha256').update(Z).digest('hex').slice(0, 10)}.bin`; mkdirSync(dest, { recursive: true }); writeFileSync(join(dest, file), Z); await note(file, eras);
console.log(`${id}: ${file}, ${Object.entries(eras).map(([k, v]) => `${k} ${v ? (v[1] / 1024).toFixed(0) : 0} KB`).join(', ')}`);
