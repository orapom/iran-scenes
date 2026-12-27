// Is the visitor ever stopped on a jump of the site map? From the tap on, in one or more builds by turns:
//   node tools/check-jump-flow.mjs <id> <base url>[,<base url>...] [--areas a,b (else three spread over the map)] [--rounds 1] [--secs 60] [--desk] [--night] [--era complete] [--early (the first jump a second after stepping in)] [--touch (as on the map: the place's card has been open for a second)] [--shot folder (pictures twice a second: slower)]
// Per jump: ms till the picture moves; seconds in which a drag turns nothing or something covers the picture (`dead`); the longest stop; seconds till one stands there
// with nothing left out any more; pictures a second the visitor SEES until then. Below: each second's pictures, v veiled, f in the air, d a drag did nothing, !n things left out for want of their shader (fit.js, holdBack).
import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs'; import { loadavg } from 'node:os'; import { PHONE, FLAGS, steps, noAsking, slowLinks } from './as-phone.mjs';
const A = process.argv.slice(2), val = (k, d) => (A.includes(k) ? A.splice(A.indexOf(k), 2)[1] : d), flag = (k) => A.includes(k) && !!A.splice(A.indexOf(k), 1);
const desk = flag('--desk'), night = flag('--night'), early = flag('--early'), touch = flag('--touch'), rounds = +val('--rounds', 1), secs = +val('--secs', 60), era = val('--era', ''), shot = val('--shot'), only = val('--areas')?.split(','), [id, bases] = A;
if (!bases) { console.log('node tools/check-jump-flow.mjs <id> <base url>[,<base url>...]'); process.exit(2); } if (shot) mkdirSync(shot, { recursive: true });
const B = bases.split(','), sum = {}, n = desk ? 0 : await steps(chromium);
for (let r = 0; r < rounds; r++) for (const base of r % 2 ? [...B].reverse() : B) {
  const b = await chromium.launch(FLAGS); try {
    const p = await b.newPage(desk ? { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 } : PHONE); p.on('pageerror', (e) => console.log('ERROR', String(e.stack || e).slice(0, 400))); p.on('console', (m) => { if (/explore:|arriving|picture failed/.test(m.text())) console.log('CONSOLE', m.text().slice(0, 300)); });
    if (!desk) { await noAsking(p); await slowLinks(p, n); await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 2 }); }
    await p.goto(`${base}/${id}/?debug=1&shaders=0&date=2026-12-22&time=${night ? '22:00' : '12:00'}${era && `&era=${era}`}`); await p.waitForFunction(() => window.__view?.explore && window.__sitemap && !document.getElementById('ld'), null, { timeout: 240000 });
    await p.evaluate(() => __view.explore.start()); await p.waitForTimeout(early ? 1000 : 5000);
    const go = await p.evaluate((only) => { const M = __sitemap.data || __sitemap.M, L = M.areas.filter((a) => a.built && a.go?.pos && !a.go.fly); return (only ? only.map((q) => L.find((a) => a.id === q)) : [L[L.length - 1], L[L.length >> 1], L[Math.floor(L.length / 4)]]).filter(Boolean).map((a) => ({ id: a.id, ...a.go })); }, only);
    for (const a of go) {
      if (touch) { await p.evaluate((a) => __view.explore.expect?.(a.pos, a.level), a); await p.waitForTimeout(1000); }
      const q = p.evaluate(([a, secs, drags]) => new Promise((done) => {
        const x = __view.explore, pad = document.querySelector('.xp-pad'), _ = pad.setPointerCapture = () => {}, t0 = performance.now(), S = [], from = x.info(); let last = t0, first = 0, longest = 0, calm = 0, seen = 0, win = t0, y0 = from.yaw, dir = 1, W = [], was = from, shown = 0;
        const ev = (k, X) => pad.dispatchEvent(new PointerEvent(k, { pointerId: 77, pointerType: 'mouse', button: 0, clientX: X, clientY: 200, bubbles: true }));
        x.goto(a.pos, a.yaw || 0, a.pitch || 0, { level: a.level, fly: false }); const call = performance.now() - t0; window.__flow = null;
        const f = () => {
          const t = performance.now(), i = x.info(), s = S[Math.floor((t - t0) / 1000)] ||= { n: 0, v: 0, f: 0, d: 0, h: 0 }, v = document.querySelector('.xp-veil'), dark = v ? +getComputedStyle(v).opacity > 0.5 : false; longest = Math.max(longest, t - last); last = t; s.n += !dark; seen += !dark; if (dark) s.v = 1; if (i.fly) s.f = 1; s.h = Math.max(0, __view.fit?.hold?.last ?? 0);
          const mv = Math.hypot(...i.pos.map((q, k) => q - was.pos[k])), here = Math.hypot(i.pos[0] - a.pos[0], i.pos[2] - a.pos[2]) < 6 && !i.fly; if (!first && !dark && Math.hypot(...i.pos.map((q, k) => q - from.pos[k])) > 0.05) first = t - t0; was = i;
          if (here && mv < 0.03 && !dark && !x.waiting && !((__view.fit?.hold?.last ?? 0) > 0)) calm++; else calm = 0;
          if (drags && t - win > 250) { const dy = Math.atan2(Math.sin(i.yaw - y0), Math.cos(i.yaw - y0)); W.push({ t: win - t0, dir, dy, dark, ms: t - win }); win = t; y0 = i.yaw; dir = -dir; ev('pointerdown', 200); ev('pointermove', 200 + 40 * dir); ev('pointerup', 200 + 40 * dir); }
          if (calm >= 5 || t - t0 > secs * 1000) { const end = t - t0; let dead = 0; for (let k = 2; k < W.length - 1; k++) { const w = W[k], c = (W[k - 1].dy + W[k + 1].dy) / 2, no = w.dark || (w.dy - c) * w.dir < 0.03; if (no) { dead += w.ms; const z = S[Math.floor(w.t / 1000)]; if (z) z.d = 1; } }
            window.__flow = 1; done({ first, call, dead, longest, end, ok: calm >= 5, seen: seen / end * 1000, S, off: Math.hypot(i.pos[0] - a.pos[0], i.pos[2] - a.pos[2]), y: i.pos[1] }); return; }
          requestAnimationFrame(f); }; requestAnimationFrame(f);
      }), [a, secs, !shot]);
      if (shot) { for (let k = 0; k < secs * 2; k++) { if (await p.evaluate(() => window.__flow)) break; await p.screenshot({ type: 'jpeg', quality: 70, path: `${shot}/${id}-${new URL(base).port}-${a.id}-${String(k).padStart(2, '0')}.jpg` }); await p.waitForTimeout(250); } await p.waitForTimeout(500); }
      const R = await q; if (shot) await p.screenshot({ type: 'jpeg', quality: 80, path: `${shot}/${id}-${new URL(base).port}-${a.id}-end.jpg` });
      (sum[`${id} ${a.id} ${new URL(base).port}`] ||= []).push([R.first, R.dead / 1000, R.longest, R.end / 1000, R.seen]);
      console.log(`${id} ${a.id} ${new URL(base).port}${desk ? ' desk' : ''}: moves after ${Math.round(R.first)} ms (the call ${Math.round(R.call)}), dead ${(R.dead / 1000).toFixed(1)} s, longest stop ${Math.round(R.longest)} ms, whole there after ${(R.end / 1000).toFixed(1)} s${R.ok ? '' : ' (NOT)'}, ${R.seen.toFixed(0)} pictures a second seen, ${R.off.toFixed(1)} m off, eye ${R.y}, load ${loadavg()[0].toFixed(0)}\n   ${R.S.map((s) => !s ? "0" : `${s.v ? 'v' : ''}${s.f ? 'f' : ''}${s.d ? 'd' : ''}${s.n}${s.h ? '!' + s.h : ''}`).join(' ')}`);
      await p.waitForTimeout(1500);
    }
  } catch (e) { console.log(base, String(e).slice(0, 300)); } await b.close();
}
console.log('\nmean: ms till it moves | s dead | longest stop ms | s till whole | pictures a second seen'); for (const [k, L] of Object.entries(sum)) console.log(k, L[0].map((_, i) => (L.reduce((s, x) => s + x[i], 0) / L.length).toFixed(1)).join(' | '));
