// A tiny static server for dist/:  node tools/serve.mjs [port] [folder]   (default 8102, dist)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const root = new URL(`../${process.argv[3] || 'dist'}/`, import.meta.url).pathname, port = Number(process.argv[2] || 8102);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let f = join(root, p);
  // (a busy machine runs out of open files for a moment: only a file that is really not there is a 404)
  const read = async (n = 0) => { try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); return await readFile(f); } catch (e) { if (e.code === 'ENOENT' || n > 40) throw e; await new Promise((r) => setTimeout(r, 100)); return read(n + 1); } };
  try { const b = await read(); res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(b); }
  catch { res.writeHead(404); res.end('not found'); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/`));
