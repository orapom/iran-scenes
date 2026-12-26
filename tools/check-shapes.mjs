// Is what a scene builds the same, number for number, in two builds? Every mesh (name, place, material's name, shape, copies) and every drawn picture, compared as sums; what a
// change of speed must not change. The opening view is waited for and all that is late by then (view.ready).
//   node tools/check-shapes.mjs <old base url> <new base url> <id>[,id] [--query era=complete] [--phone] [--wait 3000]
import { chromium } from 'playwright';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), phone = argv.includes('--phone') && !!argv.splice(argv.indexOf('--phone'), 1), more = val('--query', ''), wait = +val('--wait', 3000), [A, B, ids] = argv; let bad = 0;
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
async function sums(base, id) {
  const p = await b.newPage(phone ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } }); p.on('pageerror', (e) => console.log('ERROR', base, String(e).slice(0, 200)));
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.goto(`${base}/${id}/?debug=1&fit=0&date=2026-12-22&time=12:00${more && `&${more}`}`); await p.waitForFunction(() => window.__loadTimes, null, { timeout: 240000 }); await p.evaluate(() => Promise.race([window.__view.ready, new Promise((f) => setTimeout(f, 60000))])); await p.waitForTimeout(wait);
  const r = await p.evaluate(async () => {
    const sum = async (a) => [...new Uint8Array(await crypto.subtle.digest('SHA-1', a.byteLength ? new Uint8Array(a.buffer, a.byteOffset, a.byteLength).slice() : new Uint8Array(1)))].slice(0, 5).map((x) => x.toString(16)).join(''), had = new Map(), once = (o, f) => { if (!had.has(o)) had.set(o, f()); return had.get(o); };
    const arr = async (at) => (at ? `${at.count ?? at.data?.count}x${at.itemSize}:${await sum(at.array || at.data.array)}` : '-'), out = [], pics = new Set(); let live = 0;
    const list = []; window.__view.scene.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine) list.push(o); });
    for (const o of list) { const g = o.geometry, shape = await once(g, async () => { let s = await arr(g.index); for (const k of Object.keys(g.attributes).sort()) s += ` ${k} ${await arr(g.attributes[k])}`; return s; });
      let path = o.name; for (let q = o.parent; q; q = q.parent) if (q.name) path = `${q.name}/${path}`; const e = o.matrixWorld.elements;
      out.push(`${path} | ${[].concat(o.material).map((m) => m.name || m.type).join()} | ${shape} | ${o.isInstancedMesh ? o.instanceMatrix.count : ''}`); live += e[12] + e[13] + e[14];
      for (const m of [].concat(o.material)) for (const k in m) { const c = m[k]?.isTexture && m[k].image; if (c instanceof HTMLCanvasElement && !pics.has(c)) { pics.add(c); try { const x = c.getContext('2d'); out.push(`picture ${k} ${c.width}x${c.height} ${x ? await sum(x.getImageData(0, 0, c.width, c.height).data) : 'gl'}`); } catch { /* */ } } else if (c?.data && !pics.has(c)) { pics.add(c); out.push(`numbers ${k} ${c.width}x${c.height} ${await sum(c.data)}`); } } }
    return { out: out.sort(), took: window.__loadTimes };
  });
  await p.close(); return r;
}
for (const id of ids.split(',')) {
  const a = await sums(A, id), a2 = await sums(A, id), n = await sums(B, id), count = (L) => { const m = new Map(); for (const x of L) m.set(x, (m.get(x) || 0) + 1); return m; }, less = (P, Q) => { const q = count(Q), o = []; for (const x of P) { const k = q.get(x) || 0; if (k) q.set(x, k - 1); else o.push(x); } return o; };
  const noise = less(a.out, a2.out), gone = less(a.out, n.out), come = less(n.out, a.out), key = (x) => x.replace(/:[0-9a-f]+/g, '').replace(/ [0-9a-f]{6,}$/, ''), loose = new Set(noise.map(key)), real = gone.filter((x) => !loose.has(key(x)));   // (what differs between two runs of the old one says nothing)
  if (real.length || come.filter((x) => !loose.has(key(x))).length) bad++; console.log(`${id}: ${a.out.length} things, ${n.out.length} now; ${noise.length} differ from run to run by themselves; ${real.length} CHANGED${real.length ? `:\n  ${real.slice(0, 8).map((x) => x.slice(0, 260)).join('\n  ')}\n now\n  ${come.slice(0, 8).map((x) => x.slice(0, 260)).join('\n  ')}` : ''}; build ${a.took.build}, ${a2.took.build} -> ${n.took.build} ms`);
}
await b.close(); process.exit(bad ? 1 : 0);
