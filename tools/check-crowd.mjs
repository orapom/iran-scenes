// Do the visitors walk where people walk?  node tools/check-crowd.mjs <base url> <id>[,<id>...|all] [--minutes 60] [--era complete] [--json out.json]
// Opens each scene in a browser, takes every crowd of src/lib/people in it, moves it through an hour of its walk without drawing, and asks explore mode's
// ground and solids (`explore.probe`) every second where each person stands: inside something solid (a wall, a grave, a kerb, a counter), in the air or in the
// ground (more than 0.25 m; ground more than 1.5 m overhead is a roof seen from above, and is counted as `under`). Those who sit on a ledge or lean are left out. Prints a line per scene and crowd and the worst places in the scene's metres.
// Outside explore mode's bounds nothing is known: such people are counted as `out`. Crowds a scene draws itself (Masjid al-Haram's great one) are not seen here.
// The opening picture hides most of this: in Medina 38 of 63 walked through graves or walls at some time and nobody had noticed.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { PLACES } from '../src/places.js';
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; }, [base, which] = A;
if (!base || !which) { console.error('usage: node tools/check-crowd.mjs <base url> <id,...|all> [--minutes 60] [--era complete] [--json out.json]'); process.exit(2); }
const ids = which === 'all' ? PLACES.filter((p) => p.built).map((p) => p.id) : which.split(','), minutes = +opt('minutes', 60), era = opt('era'), all = [];
let b = null, n = 0, bad = 0; const open = async () => { await b?.close(); b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); };
for (const id of ids) {
  if (n++ % 8 === 0) await open(); const p = await b.newPage({ viewport: { width: 640, height: 400 } });
  try {
    await p.addInitScript(() => { window.__crowds = []; });
    await p.goto(`${base}/${id}/?debug=1${era ? `&era=${era}` : ''}`); await p.waitForFunction(() => window.__view && (!window.__ld || window.__ld.stage === 'done'), null, { timeout: 240000 }); await p.waitForTimeout(3000);
    const R = await p.evaluate(async ({ minutes }) => {
      const X = window.__view.explore; if (!X) return { why: 'no explore mode' }; if (!window.__crowds.length) return { why: 'no crowd of the library' };
      X.enter(); await new Promise((f) => setTimeout(f, 6000)); if (!X.probe) return { why: 'an older build, without explore.probe' };
      const out = [], skip = /^(sitLedge|lean|leanWall)$/;
      for (const c of window.__crowds) {
        if (!c.group.parent || !c.people.length) continue; c.group.updateWorldMatrix(true, false); const e = c.group.matrixWorld.elements, S = c.people.map((r) => ({ r, solid: 0, air: 0, out: 0, under: 0, n: 0, at: null })), T0 = performance.now(); let t = 0, seen = 0;
        const look = () => { for (const s of S) { const { r } = s; if (skip.test(r.pose)) continue; const x = e[0] * r.x + e[4] * r.y + e[8] * r.z + e[12], y = e[1] * r.x + e[5] * r.y + e[9] * r.z + e[13], z = e[2] * r.x + e[6] * r.y + e[10] * r.z + e[14]; s.n++; const q = X.probe(x, z, y); if (!q) { s.out++; continue; } if (q.solid) { s.solid++; s.at ||= ['solid', x, y, z, q.h]; } else if (q.h - y > 1.5) s.under++; else if (Math.abs(q.h - y) > 0.25) { s.air++; s.at ||= [y > q.h ? 'in the air' : 'in the ground', x, y, z, q.h]; } } seen++; };
        look(); const walk = S.some((s) => s.r.walking); if (walk) for (let k = 1; k <= minutes * 600; k++) { t += 0.1; c.update(t, 0.1); if (k % 10 === 0) look(); if (performance.now() - T0 > 45000) break; }
        out.push({ people: S.length, walkers: S.filter((s) => s.r.walking).length, minutes: +(t / 60).toFixed(1), solid: S.filter((s) => s.solid).length, air: S.filter((s) => s.air).length, out: S.filter((s) => s.out === s.n).length, under: S.filter((s) => s.under > s.n / 2).length, start: S.filter((s) => s.at && !s.r.walking).length,
          worst: S.filter((s) => s.at).sort((a, b) => b.solid + b.air - a.solid - a.air).slice(0, 8).map((s) => `${s.r.pose} ${s.at[0]} ${Math.round(100 * (s.solid + s.air) / seen)}% at ${s.at.slice(1, 4).map((v) => v.toFixed(1)).join(',')} (ground ${s.at[4].toFixed(2)})`) });
        await new Promise((f) => setTimeout(f, 0));
      }
      return { out };
    }, { minutes });
    if (R.why) console.log(`${id}: ${R.why}`); else { const s = (k) => R.out.reduce((a, c) => a + c[k], 0); if (s('solid') + s('air')) bad++;
      console.log(`${id}${era ? ` (${era})` : ''}: ${R.out.length} crowds, ${s('people')} people, ${s('walkers')} walking; in a solid ${s('solid')}, off the ground ${s('air')}, outside the walk ${s('out')}, under a roof ${s('under')}${R.out.some((c) => c.walkers && c.minutes < minutes) ? ` (${Math.min(...R.out.filter((c) => c.walkers).map((c) => c.minutes))} min at least)` : ''}`);
      R.out.forEach((c, i) => { if (c.solid + c.air) console.log(`   crowd ${i} (${c.people}, ${c.walkers} walking): ${c.worst.join('; ')}`); }); }
    all.push({ id, era, ...R });
  } catch (e) { console.log(`${id}: FAILED ${e.message.slice(0, 160)}`); } await p.close().catch(() => {});
}
await b.close(); if (opt('json')) writeFileSync(opt('json'), JSON.stringify(all, null, 1)); process.exit(bad ? 1 : 0);
