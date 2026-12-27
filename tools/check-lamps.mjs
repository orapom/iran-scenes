// Do the lamps named in src/dark-lamps.js really never shine? Opens each scene with ?fill=1 (the lamps in place), in every state, and goes through a whole day: the strongest each lamp ever was.
//   node tools/check-lamps.mjs <base address> [scene,scene]        exit code 1 when one shone
import { chromium } from 'playwright'; import { FLAGS } from './as-phone.mjs'; import { DARK } from '../src/dark-lamps.js';
const [base, only] = process.argv.slice(2), ids = only ? only.split(',') : [...DARK.both, ...DARK.back, ...DARK.key], b = await chromium.launch(FLAGS); let bad = 0;
for (const id of ids) {
  const p = await b.newPage({ viewport: { width: 420, height: 300 } });
  try {
    const say = []; for (const era of [null, 'complete']) {
      await p.goto(`${base}/${id}/?debug=1&fill=1&date=2026-12-22&time=12:00${era ? `&era=${era}` : ''}`); await p.waitForFunction(() => window.__view && !document.getElementById('ld'), null, { timeout: 200000 });
      if (era && !(await p.evaluate(() => (__view.eras || []).length > 1))) break;
      const r = await p.evaluate(async () => { const v = __view, D = v.scene.children.filter((o) => o.isDirectionalLight).slice(0, 2), m = [0, 0], c = v.clock, see = async (ms) => { const t = performance.now(); while (performance.now() - t < ms) { await new Promise(requestAnimationFrame); D.forEach((l, i) => { m[i] = Math.max(m[i], l.intensity); }); } };
        await see(1500); for (const h of [0, 4, 6, 7, 9, 15, 17, 18, 20]) { if (c?.set) c.set({ minutes: h * 60 }); else v.setTheme(h > 6 && h < 18 ? 'day' : 'night'); await see(700); } for (const t of ['night', 'day']) { v.setTheme(t); await see(2500); } return { m, at: D.map((l) => l.position.toArray().map(Math.round).join(' ')) }; });
      const dark = [DARK.both, DARK.back].some((L) => L.includes(id)), dim = [DARK.both, DARK.key].some((L) => L.includes(id)), no = dark && r.m[0] > 0 || dim && r.m[1] > 0; if (no) bad++; say.push(`${era || 'today'} back ${r.m[0].toFixed(3)} key ${r.m[1].toFixed(3)}${no ? ' SHINES' : ''}`);
    } console.log(id, say.join(' | '));
  } catch (e) { bad++; console.log(id, 'could not be looked at:', e.message.slice(0, 120)); } await p.close();
}
await b.close(); process.exit(bad ? 1 : 0);
