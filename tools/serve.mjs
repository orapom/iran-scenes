// A tiny static server for dist/:  node tools/serve.mjs [port] [folder]   (default 8102, dist)
// Is it mine?  node tools/serve.mjs --check <port> [folder]   before testing: exit code 1 when that port serves another folder (or nothing).
// Every server answers /__who with its folder, so a check script can ask too.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib'; import { extname, join, normalize } from 'node:path'; import { execFileSync } from 'node:child_process';
// --gzip: scripts and pages go out packed, as on the real site (for measuring slow lines). A byte range (Range: bytes=a-b) is answered as there.
const GZIP = process.argv.includes('--gzip'), packed = new Map(); if (GZIP) process.argv.splice(process.argv.indexOf('--gzip'), 1);
const CACHE = process.argv.includes('--cache'); if (CACHE) process.argv.splice(process.argv.indexOf('--cache'), 1);   // --cache: the browser may keep files for ten minutes, as the real site says (for second visits)
const ALONE = process.argv.includes('--isolated'); if (ALONE) process.argv.splice(process.argv.indexOf('--isolated'), 1);   // --isolated: with the two headers that allow shared memory, as at Cloudflare (cloudflare/_headers)
const CHECK = process.argv.includes('--check'); if (CHECK) process.argv.splice(process.argv.indexOf('--check'), 1);
const root = new URL(`../${process.argv[3] || 'dist'}/`, import.meta.url).pathname, port = Number(process.argv[2] || 8102);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.wasm': 'application/wasm' };
// who holds the port: a server of this kind says its folder, any other is named by its process
const who = async () => { try { const a = await fetch(`http://127.0.0.1:${port}/__who`, { signal: AbortSignal.timeout(3000) }), t = await a.text(); if (a.ok && t.startsWith('/')) return t.trim(); } catch { /* not one of ours */ }
  try { const pid = execFileSync('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-t']).toString().split('\n')[0]; return `process ${pid}: ${execFileSync('ps', ['-o', 'command=', '-p', pid]).toString().trim().slice(0, 160)} (in ${execFileSync('lsof', ['-a', '-p', pid, '-d', 'cwd', '-Fn']).toString().split('\nn')[1]?.trim()})`; } catch { return ''; } };
if (CHECK) { const w = await who(); if (w !== root) { console.error(`WRONG SERVER on port ${port}: wanted ${root}, found ${w || 'nothing'}`); process.exit(1); } console.log(`port ${port} serves ${root}`); process.exit(0); }
createServer(async (req, res) => {
  if (req.url === '/__who') { res.writeHead(200, { 'content-type': 'text/plain' }); res.end(root); return; }
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let f = join(root, p);
  // (a busy machine runs out of open files for a moment: only a file that is really not there is a 404)
  const read = async (n = 0) => { try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); return await readFile(f); } catch (e) { if (e.code === 'ENOENT' || n > 40) throw e; await new Promise((r) => setTimeout(r, 100)); return read(n + 1); } };
  try {
    const b = await read(), head = { 'content-type': types[extname(f)] || 'application/octet-stream', 'cache-control': CACHE ? 'max-age=600' : 'no-store', 'accept-ranges': 'bytes', ...(ALONE && { 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp', 'cross-origin-resource-policy': 'cross-origin' }) }, r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (r) { const a = +r[1], e = Math.min(b.length - 1, r[2] ? +r[2] : Infinity); if (a > e) { res.writeHead(416, { 'content-range': `bytes */${b.length}` }); res.end(); return; } res.writeHead(206, { ...head, 'content-range': `bytes ${a}-${e}/${b.length}`, 'content-length': e - a + 1 }); res.end(b.subarray(a, e + 1)); return; }
    if (GZIP && /^\.(html|js|css|json|svg|wasm)$/.test(extname(f)) && /gzip/.test(req.headers['accept-encoding'] || '')) { const n = (await stat(f)).mtimeMs; let z = packed.get(f); if (z?.n !== n) packed.set(f, z = { n, b: gzipSync(b, { level: 6 }) }); res.writeHead(200, { ...head, 'content-encoding': 'gzip' }); res.end(z.b); return; }
    res.writeHead(200, head); res.end(b);
  }
  catch { res.writeHead(404); res.end('not found'); }
}).on('error', async (e) => { console.error(e.code === 'EADDRINUSE' ? `\nPORT ${port} IS TAKEN, NOTHING STARTED. It is held by ${await who() || 'an unknown program'}.\nA test on this port would look at THAT one. Take another port.\n` : e); process.exit(1); }).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/`));
