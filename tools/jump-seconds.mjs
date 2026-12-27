// A jump on the site map, second by second FROM THE CLICK (the time under the veil counts), in one or more builds by turns.
//   node tools/jump-seconds.mjs <id> <base url>[,<base url>...] [--areas a,b (ids of the site map; else three spread over it)] [--rounds 2] [--secs 30] [--walk (goes on on foot as soon as one is there)] [--desk] [--night] [--era complete] [--shot folder]
// Per second: pictures drawn, shaders linked, v = under the veil, w = the small sign, and how many things are left out until they have their shader (fit.js, holdBack).
// `missing`: the mean difference (0-255) of the picture half a second after the veil from the one at the end; compare builds with each other, people and birds move.
import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs'; import { loadavg } from 'node:os'; import { PHONE, FLAGS, steps, noAsking, slowLinks } from './as-phone.mjs';
const A = process.argv.slice(2), val = (k, d) => (A.includes(k) ? A.splice(A.indexOf(k), 2)[1] : d), flag = (k) => A.includes(k) && !!A.splice(A.indexOf(k), 1);
const desk = flag('--desk'), walk = flag('--walk'), night = flag('--night'), rounds = +val('--rounds', 2), secs = +val('--secs', 30), era = val('--era', ''), shot = val('--shot'), only = val('--areas')?.split(','), [id, bases] = A;
if (!bases) { console.log('node tools/jump-seconds.mjs <id> <base url>[,<base url>...]'); process.exit(2); } if (shot) mkdirSync(shot, { recursive: true });
const B = bases.split(','), sum = {}, n = desk ? 0 : await steps(chromium);
for (let r = 0; r < rounds; r++) for (const base of r % 2 ? [...B].reverse() : B) {
  const b = await chromium.launch(FLAGS); try {
    const p = await b.newPage(desk ? { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 } : PHONE); p.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 200))); if (!desk) await noAsking(p); await slowLinks(p, n);
    if (!desk) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 2 });
    await p.goto(`${base}/${id}/?debug=1&shaders=0&date=2026-12-22&time=${night ? '22:00' : '12:00'}${era && `&era=${era}`}`); await p.waitForFunction(() => window.__view?.explore && window.__sitemap && !document.getElementById('ld'), null, { timeout: 240000 });
    await p.evaluate(() => __view.explore.start()); await p.waitForTimeout(5000);
    const go = await p.evaluate((only) => { const M = __sitemap.data || __sitemap.M, L = M.areas.filter((a) => a.built && a.go?.pos && !a.go.fly); return (only ? only.map((q) => L.find((a) => a.id === q)) : [L[L.length - 1], L[L.length >> 1], L[Math.floor(L.length / 4)]]).filter(Boolean).map((a) => ({ id: a.id, ...a.go })); }, only);
    for (const a of go) {
      const q = p.evaluate(([a, secs]) => new Promise((done) => {
        const t0 = performance.now(), S = Array.from({ length: secs }, () => ({ n: 0, v: 0, w: 0, h: 0 })), from = window.__links.length; let last = t0, open = 0, longest = 0; window.__open = 0; __view.explore.goto(a.pos, a.yaw || 0, a.pitch || 0, { level: a.level, fly: false });
        const f = () => { const t = performance.now(), s = S[Math.floor((t - t0) / 1000)]; longest = Math.max(longest, t - last); last = t; const veil = document.querySelector('.xp-veil'), w = __view.explore.waiting; if (w || veil) window.__open = open = 0; else if (!open) window.__open = open = t - t0; if (!s) { const e = __view.explore.info(); done({ open, longest: Math.round(longest), S: S.map((s, i) => ({ ...s, l: window.__links.slice(from).filter((x) => Math.floor((x - t0) / 1000) === i).length })), off: Math.hypot(e.pos[0] - a.pos[0], e.pos[2] - a.pos[2]) }); return; }
          s.n++; if (veil) s.v = 1; else if (w) s.w = 1; s.h = Math.max(0, __view.fit?.hold?.last ?? 0); requestAnimationFrame(f); }; requestAnimationFrame(f);
      }), [a, secs]);
      const pic = async (name) => (await p.screenshot({ type: 'jpeg', quality: 85, ...(shot ? { path: `${shot}/${new URL(base).port}-${a.id}-${r}-${name}.jpg` } : {}) })).toString('base64');
      await p.waitForFunction(() => window.__open > 0, null, { timeout: secs * 1000 - 2000, polling: 50 }).catch(() => {}); if (walk) await p.keyboard.down('KeyW'); await p.waitForTimeout(3000); const one = await pic('open'), R = await q; if (walk) await p.keyboard.up('KeyW'); const two = await pic('end');
      const diff = await p.evaluate(async (L) => { const [m, n] = await Promise.all(L.map(async (t) => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + t; await i.decode(); const c = document.createElement('canvas'); c.width = 103; c.height = 228; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 103, 228); return x.getImageData(0, 0, 103, 228).data; })); let q = 0; for (let i = 0; i < m.length; i++) q += Math.abs(m[i] - n[i]); return q / m.length / 0.75; }, [one, two]);
      const pics = R.S.reduce((s, x) => s + x.n, 0), k = `${a.id} ${base}`, L = R.S.reduce((s, x) => s + x.l, 0); (sum[k] ||= []).push([+(R.open / 1000).toFixed(1), +(pics / secs).toFixed(1), L, R.longest, +diff.toFixed(1)]);
      console.log(`${a.id} ${base} open ${(R.open / 1000).toFixed(1)} s, ${(pics / secs).toFixed(1)} pictures a second from the click, ${L} shaders, longest stop ${R.longest} ms, missing ${diff.toFixed(1)}, ${R.off.toFixed(1)} m off, load ${loadavg()[0].toFixed(0)}\n   ${R.S.map((s) => `${s.v ? 'v' : s.w ? 'w' : ''}${s.n}${s.l ? '/' + s.l : ''}${s.h ? '!' + s.h : ''}`).join(' ')}`);
    }
  } catch (e) { console.log(base, String(e).slice(0, 200)); } await b.close();
}
console.log('\nmean: seconds till the veil is gone | pictures a second from the click | shaders | longest stop ms | missing'); for (const [k, L] of Object.entries(sum)) console.log(k, L[0].map((_, i) => (L.reduce((s, x) => s + x[i], 0) / L.length).toFixed(1)).join(' | '));
