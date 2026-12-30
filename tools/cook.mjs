// Cooks a scene's drawn sheets (src/cooked/README.md): opens the scene as a phone does, lets its own code draw every sheet, takes the finished drawings, packs them as ASTC 4x4
// and writes what a phone fetches. Needs macOS (its own encoder; nothing to install) and the scene's build.
//   OUT=dist-x node tools/build.mjs <id>;  node tools/cook.mjs <id> dist-x [out folder: cooked]      -> <out>/<id>/low.bin, rest-<hash>.bin
//                                                                               and notes it in src/cooked/checked.json: publish that with the scene, after push.sh
//                                                               --rule: only the sheets the rule names (tools/cook/rule.mjs: dear to draw, most ms saved for each KB, 30 MB in all); without it all of them, until the rule was checked on a phone
//   node tools/cook.mjs <id> dist-x --check       the drawing code changed (tools/cook/code.mjs): does it still draw what was cooked, to the point? Yes: noted, phones go on getting the
//                                                 cooked sheets. No (code 1): cook again; until then phones draw for themselves. Reads the table from the branch `cooked`, or COOKED=<folder>
// Only the site's own generated drawings go in. The files never go to main: tools/cook/push.sh puts them on the branch `cooked`.
import { chromium } from 'playwright'; import { createServer } from 'node:http'; import { createHash } from 'node:crypto'; import { deflateSync } from 'node:zlib'; import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { extname, join } from 'node:path';
import { inflateSync } from 'node:zlib'; import { codeOf } from './cook/code.mjs'; import { rule } from './cook/rule.mjs';
const A = process.argv.slice(2), every = !(A.includes('--rule') && A.splice(A.indexOf('--rule'), 1)), check = A.includes('--check') && !!A.splice(A.indexOf('--check'), 1), [id, dist, dest = 'cooked'] = A; if (!dist) { console.log('node tools/cook.mjs <id> <dist folder> [out folder]'); process.exit(2); }
const FAIR = 36, FEW = +process.env.FEW || 600000, PART = (+process.env.PART || 20) * 1048576;   // PART: MB in one file (one file in the repo may have 100, one at Cloudflare 25; 90 until 31 Dec 2026)
   // decibels: a level whose blocks come less near than that is also packed plain, when it has at most so many points (blocks tint fine lines on tile and gave beaten gold green fringes: judges, 26 Dec); the phone takes it when its 64 MB allow
const LOW = 64, SLOW = 2, WIDE = 256 * 256;   // points in the little pack; a sheet is worth cooking when it took so many ms (here) or has so many points
const tmp = mkdtempSync(join(tmpdir(), 'cook-')), types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer((q, r) => { const u = new URL(q.url, 'http://x'); if (q.method === 'POST') { const B = []; q.on('data', (b) => B.push(b)); q.on('end', () => { writeFileSync(join(tmp, u.pathname.slice(1).replace(/[^\w.-]/g, '_')), Buffer.concat(B)); r.end('ok'); }); return; }
  let f = join(dist, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html'; try { const b = readFileSync(f); r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); const base = `http://localhost:${server.address().port}`;
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); let L;
try {
  const p = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }); p.on('pageerror', (e) => console.log('page:', String(e).slice(0, 200)));
  await p.goto(`${base}/${id}/?cook=dump&fit=0&explore=1&date=2026-12-22&time=12:00`); await p.waitForFunction(() => window.__cookDump?.length, null, { timeout: 300000, polling: 500 });
  for (let n = -1, m = 0; n !== m;) { n = m; await p.waitForTimeout(10000); m = await p.evaluate(() => window.__cookDump.length); }
  L = await p.evaluate(async ({ id, SLOW, WIDE, check }) => {
    const D = window.__cookDump, by = new Map(), src = new Map(), out = []; let N = 0;
    for (const e of D) { const { t } = e, c = t.image, w = c?.width, h = c?.height; e.first = by.get(t); if (!e.first) by.set(t, e); const o = src.get(t.source); if (!o) src.set(t.source, e);
      if (e.first && e.first !== e) { out.push({ name: e.name, key: e.key, as: e.first.name, asKey: e.first.key }); continue; } if (o) { out.push({ name: e.name, key: e.key, of: o.name, ofKey: o.key, same: t.wrapS === o.t.wrapS && t.wrapT === o.t.wrapT && t.colorSpace === o.t.colorSpace && t.minFilter === o.t.minFilter && t.magFilter === o.t.magFilter, repeat: t.repeat.toArray(), offset: t.offset.toArray() }); continue; }
      const q = { name: e.name, key: e.key, ms: e.ms, w, h, s: t.colorSpace === 'srgb' ? 1 : 0, wrap: [t.wrapS, t.wrapT], repeat: t.repeat.toArray(), offset: t.offset.toArray(), filter: [t.magFilter, t.minFilter], an: t.anisotropy, extra: Object.keys(t.userData), later: window.__cookMark(t) !== e.mark, type: t.type, format: t.format, tag: t.isDataTexture ? 'data' : c?.getContext ? 'canvas' : 'other' }; out.push(q); if (q.tag === 'other') continue;
      let d; if (q.tag === 'canvas') { d = c.getContext('2d').getImageData(0, 0, w, h).data; if (t.flipY) { const r = w * 4, f = new Uint8ClampedArray(d.length); for (let y = 0; y < h; y++) f.set(d.subarray((h - 1 - y) * r, (h - y) * r), y * r); d = f; } } else d = c.data; q.n = N++; e.raw = d; { const N = 32, W = Math.ceil(w / N), H = Math.ceil(h / N), m = new Uint32Array(W * H * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = ((y >> 5) * W + (x >> 5)) * 4; m[o] += d[i]; m[o + 1] += d[i + 1]; m[o + 2] += d[i + 2]; m[o + 3] += d[i + 3]; }
        const M = new Uint16Array(m.length); for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) for (let c = 0; c < 4; c++) M[(v * W + u) * 4 + c] = Math.round(m[(v * W + u) * 4 + c] / (Math.min(N, w - u * N) * Math.min(N, h - v * N)) * 256); await fetch(`/mark-${q.n}`, { method: 'POST', body: M }); }   // (the mean colour of every 32 x 32 points: what --check compares) 
      if (check) continue; if (q.tag === 'data') for (let i = 3; i < d.length && !q.sheer; i += 4) q.sheer = d[i] < 128;   // (numbers in the fourth channel, a roughness say: a canvas or the encoder would spoil the colours under it, so these stay plain at any size)
      q.i = D.indexOf(e); if (d.length !== w * h * 4 || d.BYTES_PER_ELEMENT !== 1) { q.tag = 'other'; continue; }
      // with every smaller level as the graphics card itself makes them (its rule for odd sizes is its own)
      const K = (globalThis.__cookGl ??= document.createElement('canvas').getContext('webgl2')), X = K.createTexture(), B = K.createFramebuffer(), all = [d], n = Math.floor(Math.log2(Math.max(w, h))) + 1; K.bindTexture(K.TEXTURE_2D, X); K.texStorage2D(K.TEXTURE_2D, n, q.s ? K.SRGB8_ALPHA8 : K.RGBA8, w, h);
      K.texSubImage2D(K.TEXTURE_2D, 0, 0, 0, w, h, K.RGBA, K.UNSIGNED_BYTE, new Uint8Array(d.buffer, d.byteOffset, d.byteLength)); K.generateMipmap(K.TEXTURE_2D); K.bindFramebuffer(K.FRAMEBUFFER, B);
      for (let l = 1; l < n; l++) { const W = Math.max(1, w >> l), H = Math.max(1, h >> l), a = new Uint8Array(W * H * 4); K.framebufferTexture2D(K.FRAMEBUFFER, K.COLOR_ATTACHMENT0, K.TEXTURE_2D, X, l); K.readPixels(0, 0, W, H, K.RGBA, K.UNSIGNED_BYTE, a); all.push(a); }
      const wrong = K.getError(); K.deleteTexture(X); K.deleteFramebuffer(B); if (wrong) throw new Error(`the card: ${wrong} at ${q.name}`);
      await fetch(`/raw-${q.n}`, { method: 'POST', body: new Blob(all) });
    }
    if (check) return out;
    // does the worker draw the same? (letters whose font is missing there, sheets finished later: those are never taken from it)
    const W = new Worker('/assets/cooked-worker.js', { type: 'module' }), G = document.createElement('canvas').getContext('webgl2'), T = G.createTexture(), F = G.createFramebuffer(), names = [...new Set(out.filter((q) => q.i !== undefined && q.tag !== 'other').map((q) => q.name))];
    for (const name of names) {
      const r = await new Promise((ok) => { W.onmessage = (e) => ok(e.data); W.onerror = (e) => ok({ error: e.message }); W.postMessage({ id, name, size: [innerWidth, innerHeight] }); });
      for (const q of out) if (q.name === name && q.i !== undefined && q.tag !== 'other') { const m = r.out?.[q.key]; if (!m) { q.worker = r.error?.slice(0, 300) || 'nothing'; continue; } if (m.width !== q.w || m.height !== q.h) { q.worker = `size ${m.width}x${m.height}`; continue; }
        // (as the card gets it)
        G.bindTexture(G.TEXTURE_2D, T); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA8, G.RGBA, G.UNSIGNED_BYTE, m); G.bindFramebuffer(G.FRAMEBUFFER, F); G.framebufferTexture2D(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.TEXTURE_2D, T, 0); const a = new Uint8Array(q.w * q.h * 4); G.readPixels(0, 0, q.w, q.h, G.RGBA, G.UNSIGNED_BYTE, a); const d = D[q.i].raw; let s = 0; for (let i = 0; i < a.length; i++) { const k = a[i] - d[i]; s += k * k; } q.worker = Math.round(10 * Math.log10(65025 / Math.max(1e-6, s / a.length)) * 10) / 10; }
    }
    return out;
  }, { id, SLOW, WIDE, check });
} finally { await b.close(); server.close(); }
const NOTED = new URL('../src/cooked/checked.json', import.meta.url), note = async (rest) => { let N = {}; try { N = JSON.parse(readFileSync(NOTED, 'utf8')); } catch { /* the first */ } N[id] = { code: await codeOf(id), rest }; writeFileSync(NOTED, `${JSON.stringify(N, null, 1)}\n`); };
if (check) {
  const b = inflateSync(process.env.COOKED ? readFileSync(join(process.env.COOKED, id, 'low.bin')) : execFileSync('git', ['show', `origin/cooked:${id}/low.bin`], { maxBuffer: 1e8 })), table = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()), bad = [], now = new Map(L.map((q) => [`${q.name}|${q.key}`, q])); let worst = 0;
  const kept = inflateSync(process.env.COOKED ? readFileSync(join(process.env.COOKED, id, 'marks.bin')) : execFileSync('git', ['show', `origin/cooked:${id}/marks.bin`], { maxBuffer: 1e8 })), K = JSON.parse(kept.subarray(4, 4 + kept.readUInt32LE(0)).toString()), from = 4 + kept.readUInt32LE(0);
  // the same picture is not drawn alike to the last bit each time (the edges of paths): a square of 32 x 32 points may differ by LEAST of 255 on the mean (0.02 seen); a dot of 8 points moves its square by several
  const LEAST = 0.3, far = (q, at) => { const a = readFileSync(join(tmp, `mark-${q.n}`)); if (!at || a.length !== at[1]) return 255; let d = 0; for (let i = 0; i < a.length; i += 2) d = Math.max(d, Math.abs(a.readUInt16LE(i) - kept.readUInt16LE(from + at[0] + i)) / 256); return d; };
  for (const [n, s] of Object.entries(table.sheets)) for (const [k, t] of Object.entries(s.t || {})) { const q = now.get(`${n}|${k}`); if (!q) bad.push(`${n} ${k}: not drawn now`); else if (q.w !== t.w || q.h !== t.h || `${q.repeat}|${q.offset}|${q.wrap}` !== `${t.repeat}|${t.offset}|${t.wrap}`) bad.push(`${n} ${k}: laid otherwise`); else { const d = far(q, K[`${n}|${k}`]); worst = Math.max(worst, d); if (d > LEAST) bad.push(`${n} ${k}: another picture (${d.toFixed(1)})`); } }
  if (bad.length) console.log(`${id}: ${bad.length} of the cooked sheets are not what the code draws now, cook again:\n  ${bad.slice(0, 20).join('\n  ')}`); else { await note(table.rest); console.log(`${id}: the code draws what was cooked (largest difference of a square ${worst.toFixed(2)} of 255), noted`); }
  rmSync(tmp, { recursive: true, force: true }); process.exit(bad.length ? 1 : 0);
}
execFileSync('swiftc', ['-O', new URL('./cook/astc.swift', import.meta.url).pathname, '-o', join(tmp, 'astc')], { stdio: 'inherit' });
{ // is the first row of what goes in the first row of what comes out? (white over black, 8 x 6 points)
  const f = join(tmp, 'way'), px = Buffer.alloc((8 * 6 + 4 * 3 + 2 + 1) * 4, 255); for (let i = 8 * 4 * 4; i < 8 * 6 * 4; i++) if (i % 4 !== 3) px[i] = 0; writeFileSync(f, px); execFileSync(join(tmp, 'astc'), { input: `${f}\t8\t6\tsrgb\t${f}.out\n` });
  const o = readFileSync(`${f}.out`); if (o.readUInt16LE(8) !== 0xffff || o.readUInt16LE(2 * 16 + 8) !== 0) { console.error('the encoder writes the picture the other way up: tools/cook/astc.swift'); process.exit(1); } }
const good = L.filter((q) => q.tag && q.tag !== 'other'), names = new Set(good.map((q) => q.name)), sheets = {}, low = [], rest = [], cuts = [], keep = (z) => { if (restAt + z.length - (cuts.at(-1) || 0) > PART) cuts.push(restAt); rest.push(z); restAt += z.length; }; let lowAt = 0, restAt = 0, near = 0, plainN = 0, plainB = 0;
for (const n of names) { const G = good.filter((q) => q.name === n); if (L.some((q) => q.name === n && q.tag !== 'canvas' && q.tag !== 'data') || G.some((q) => q.extra.length) || !G.some((q) => q.ms >= SLOW || q.w * q.h >= WIDE)) names.delete(n); }
const todo = good.filter((q) => names.has(q.name)); const said = execFileSync(join(tmp, 'astc'), { maxBuffer: 1e8, input: todo.map((q) => [join(tmp, `raw-${q.n}`), q.w, q.h, q.s ? 'srgb' : 'linear', join(tmp, `out-${q.n}`)].join('\t')).join('\n') + '\n', stdio: ['pipe', 'pipe', 'inherit'] }).toString().trim().split('\n'); todo.forEach((q, i) => { q.loss = said[i].split('\t')[1].split(' ').map(Number); });
if (!every) {   // the rule, sheet by sheet (all pictures of one name together)
  const R = rule([...names].map((n) => { const Q = todo.filter((q) => q.name === n); return { name: n, ms: Math.max(...Q.map((q) => q.ms || 0)), w: Q[0].w, h: Q[0].h, kb: Q.reduce((s, q) => s + deflateSync(readFileSync(join(tmp, `out-${q.n}`)), { level: 6 }).length / 1024, 0) }; })), of = (s) => R.filter((q) => q.say === s), S = (L, k) => Math.round(L.reduce((s, q) => s + q[k], 0));
  for (const q of R) if (q.say !== 'ready') names.delete(q.name); for (let i = todo.length - 1; i >= 0; i--) if (!names.has(todo[i].name)) todo.splice(i, 1);
  console.log(`the rule: ${of('ready').length} ready made (${S(of('ready'), 'phone')} ms on a phone, ${S(of('ready'), 'kb')} KB), ${of('cheap').length} cheap to draw (${S(of('cheap'), 'phone')} ms, ${S(of('cheap'), 'kb')} KB), ${of('full').length} over the budget (${S(of('full'), 'phone')} ms, ${S(of('full'), 'kb')} KB)`);
}
const at = (n, l) => Math.max(1, n >> l), size = (q, l) => Math.ceil(at(q.w, l) / 4) * Math.ceil(at(q.h, l) / 4) * 16;
for (const q of todo) {
  const d = readFileSync(join(tmp, `out-${q.n}`)), base = Math.max(0, Math.ceil(Math.log2(Math.max(q.w, q.h) / LOW))), hi = []; let o = 0;
  for (let l = 0; l < base; l++) { const z = deflateSync(d.subarray(o, o += size(q, l)), { level: 9 }); keep(z); hi.push([restAt - z.length, z.length]); }
  const tail = d.subarray(o); low.push(tail); const S = (sheets[q.name] ??= { t: {} }); S.t[q.key] = { w: q.w, h: q.h, s: q.s, wrap: q.wrap, repeat: q.repeat, offset: q.offset, filter: q.filter, an: q.an, poor: q.sheer ? 2 : q.loss[0] < FAIR ? 1 : undefined, base, low: [lowAt, tail.length], hi }; lowAt += tail.length;
  // the levels the blocks do not carry (many colours on few points): plain points, from that level down in one piece
  for (let l = 0; l <= base; l++) if (q.sheer || (Math.min(q.loss[l], q.loss[l + 1] ?? 99) < FAIR && at(q.w, l) * at(q.h, l) <= FEW)) { const d = readFileSync(join(tmp, `raw-${q.n}`)); let o = 0, l2 = 0; for (; l2 < l; l2++) o += at(q.w, l2) * at(q.h, l2) * 4; const z = deflateSync(d.subarray(o), { level: 9 }); keep(z); (S.t[q.key].plain ??= {})[l] = [restAt - z.length, z.length]; plainN++; plainB += z.length; }
  if (q.later || !(q.worker > 33)) S.near = 0;
}
for (const q of L) if (q.key === '' && !sheets[q.name] && !names.has(q.name)) { if (q.as && sheets[q.as] && q.asKey === '') sheets[q.name] = { as: q.as }; else if (q.of && q.same && sheets[q.of] && q.ofKey === '') sheets[q.name] = { of: q.of, repeat: q.repeat, offset: q.offset }; }
const R = Buffer.concat(rest), hash = createHash('sha256').update(R).digest('hex').slice(0, 10), T = Buffer.from(JSON.stringify({ rest: `rest-${hash}.bin`, cuts: cuts.length ? cuts : undefined, sheets })), head = Buffer.alloc(4); head.writeUInt32LE(T.length);
const Z = deflateSync(Buffer.concat([head, T, ...low]), { level: 9 }), out = join(dest, id); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true }); writeFileSync(join(out, 'low.bin'), Z); [0, ...cuts].forEach((a, i) => writeFileSync(join(out, `rest-${hash}${i ? `-${i + 1}` : ''}.bin`), R.subarray(a, cuts[i])));
{ const M = {}, B = []; let o = 0; for (const q of todo) { const b = readFileSync(join(tmp, `mark-${q.n}`)); M[`${q.name}|${q.key}`] = [o, b.length]; B.push(b); o += b.length; } const J = Buffer.from(JSON.stringify(M)), n = Buffer.alloc(4); n.writeUInt32LE(J.length); writeFileSync(join(out, 'marks.bin'), deflateSync(Buffer.concat([n, J, ...B]), { level: 9 })); }   // (for --check alone; no phone fetches it)
for (const s of Object.values(sheets)) if (s.t && s.near !== 0) near++;
console.log(`${id}: ${L.length} drawn, ${todo.length} cooked (${names.size} sheets, ${near} may be drawn again near by), ${Object.values(sheets).filter((s) => s.as || s.of).length} shared; ${plainN} levels plain too (${(plainB / 1048576).toFixed(1)} MB); low.bin ${(Z.length / 1024).toFixed(0)} KB, rest ${(R.length / 1048576).toFixed(1)} MB${cuts.length ? ` in ${cuts.length + 1} files` : ''}`);
await note(`rest-${hash}.bin`);
if (process.env.COOK_LOG) writeFileSync(process.env.COOK_LOG, JSON.stringify(L.map((q) => ({ ...q, cooked: names.has(q.name) }))));
rmSync(tmp, { recursive: true, force: true }); process.exit(0);
