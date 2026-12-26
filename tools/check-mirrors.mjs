// Does a mirror (water, a polished floor) still show things with the screen's own shaders (src/mirror-programs.js)? Counts the shaders of a scene that exist twice,
// differing in nothing but the screen's colours and tone mapping: each is 60 to 95 ms on a phone, before the first picture. Run it when three.js is raised.
// And is the mirror's picture the same? Read back both ways in one page (shared shaders, then three.js's own) and as often again one way, for the noise (birds, water).
//   node tools/serve.mjs, then: node tools/check-mirrors.mjs <base url> <id> [<id> ...] [--night]        exit 1: some are made twice, or a mirror shows something else
import { chromium } from 'playwright';
const argv = process.argv.slice(2), night = argv.includes('--night'), [base, ...ids] = argv.filter((a) => a !== '--night'); if (!ids.length) { console.log('node tools/check-mirrors.mjs <base url> <id> ...'); process.exit(2); }
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); let bad = 0;
for (const id of ids) {
  const p = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await p.goto(`${base}/${id}/?debug=1&date=2026-12-22&time=${night ? '22:00' : '12:00'}`); await p.waitForFunction(() => window.__view && window.__ld?.stage === 'done', null, { timeout: 240000 });
  const { keys, mirrors, marked } = await p.evaluate(() => { let mirrors = 0, marked = 0; __view.scene.traverse((o) => { if (o.isReflector) { mirrors++; if (o.getRenderTarget().userData?.onePrograms) marked++; } }); return { mirrors, marked, keys: __view.renderer.info.programs.map((q) => ({ name: q.name, key: q.cacheKey.split(',') })) }; });
  const twice = []; for (const a of keys) { const c = a.key.indexOf('srgb-linear'); if (c < 0) continue;
    if (keys.some((q) => q.key.length === a.key.length && q.key[c] === 'srgb' && q.key.reduce((n, v, i) => n + (v !== a.key[i]), 0) <= 2)) twice.push(a.name || a.key[0]); }
  console.log(id, `shaders ${keys.length}, mirrors ${mirrors} (${marked} with the screen's shaders), made twice ${twice.length}`, [...new Set(twice)].join(' ')); if (twice.length) bad++;
  await p.waitForTimeout(4000); const pics = await p.evaluate(() => {
    const v = __view, R = v.renderer, M = [], half = (x) => { const e = (x >> 10) & 31, f = x & 1023; return (x >> 15 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + f / 1024) : f * 2 ** -24); }; v.scene.traverse((o) => { if (o.isReflector && o.getRenderTarget().userData?.onePrograms) M.push(o); });
    const read = (t) => { for (let i = 0; i < 3; i++) v.frame(); const a = new Uint16Array(t.width * t.height * 4); R.readRenderTargetPixels(t, 0, 0, t.width, t.height, a); return a; }, mean = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) s += Math.abs(half(a[i]) - half(b[i])); return s / a.length; };
    return M.map((o) => { const t = o.getRenderTarget(), a = read(t), again = mean(a, read(t)), was = t.userData; t.userData = {}; t.isXRRenderTarget = false; t.texture.colorSpace = ''; const own = mean(a, read(t)); t.userData = was; t.isXRRenderTarget = true; t.texture.colorSpace = 'srgb'; return { name: o.name, again, own }; }); });
  for (const q of pics) { const off = q.own > 3 * q.again + 1e-4; if (off) bad++; console.log(`   ${q.name || 'mirror'}: mean difference from three.js's own ${q.own.toFixed(6)}, from itself ${q.again.toFixed(6)}${off ? '  NOT THE SAME' : ''}`); } await p.close();
}
await b.close(); process.exit(bad ? 1 : 0);
