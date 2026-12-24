// Every jump of a scene's site map in two builds: where each one ends, and which end elsewhere in the new one. For a change to
// how src/explore.js finds a place to stand.
//   node tools/check-jumps.mjs <new base url> <old base url> <ids, comma separated> [--era complete] [--most 60]
// Prints per scene the jumps that end over 0.3 m apart: [area, asked, new, old, was the old place inside a wall].
import { chromium } from 'playwright'; import { pathToFileURL } from 'node:url';
const argv = process.argv.slice(2), val = (k, d) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : d), era = val('--era', ''), most = +val('--most', 60), [neu, old, ids] = argv; let bad = 0;
for (const id of ids.split(',')) {
  let go = []; try { const { sitemap } = await import(pathToFileURL(`src/scenes/${id}/sitemap.js`)); const all = sitemap.areas.filter((a) => a.built && a.goto?.pos && !a.goto.fly), k = Math.min(most, all.length); go = Array.from({ length: k }, (_, i) => all[Math.floor((i + 0.5) * all.length / k)]).map((a) => ({ id: a.id, pos: a.goto.pos, level: [].concat(a.goto.level ?? a.floor ?? a.floors?.[0])[0] })); } catch { /* no site map */ }
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const R = [], err = [];
    for (const base of [old, neu]) {   // (the old one first: the new one is then asked about the places where that ended)
      const p = await b.newPage({ viewport: { width: 480, height: 300 }, reducedMotion: 'reduce' }); p.on('pageerror', (e) => err.push(String(e)));
      await p.goto(`${base}/${id}/?debug=1${era && '&era=' + era}`); await p.waitForFunction(() => window.__view && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); await p.waitForTimeout(3000);
      R.push(await p.evaluate(async ([go, before]) => {
        const e = window.__view.explore, sleep = (s) => new Promise((r) => setTimeout(r, s * 1000)); if (!e) return []; await e.start(); const out = []; let worst = 0;
        for (const [k, g] of go.entries()) { e.goto(g.pos, 0, 0, { fly: false, level: g.level }); await sleep(0.3); for (let i = 0; i < 100 && e.waiting; i++) await sleep(0.1); await sleep(0.5); const i = e.info(); out.push({ pos: i.pos, level: i.level, was: before ? !!e.walledAt?.(before[k].pos[0], before[k].pos[2]) : null }); }
        return out;
      }, [go, R[0]])); await p.close();
    }
    const [o, n] = R, far = go.map((g, k) => [g.id, g.pos, n[k], o[k]]).filter(([, , a, c]) => a && (Math.hypot(...a.pos.map((v, i) => v - c.pos[i])) > 0.3 || a.level !== c.level));
    console.log(id, `${go.length} jumps, ${far.length} end elsewhere`, err.length ? err.slice(0, 3) : ''); if (err.length) bad++;
    for (const [a, at, x, y] of far) { console.log('   ', a, JSON.stringify(at), 'new', JSON.stringify(x.pos), x.level, 'old', JSON.stringify(y.pos), y.level, x.was ? 'IN A WALL' : ''); if (!x.was) bad++; }
  } catch (e) { bad++; console.log(id, 'could not be looked at:', String(e).slice(0, 200)); }
  await b.close();
}
process.exit(bad ? 1 : 0);
