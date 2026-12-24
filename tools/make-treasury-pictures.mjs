// The small pictures of the treasury (site/treasury/<thing>-day.webp, -night.webp, and pictures.json with their measures), and the halls'
// opening pictures (hall--<hall>-day.webp). Needs Playwright and Chrome. A thing without a picture is not on the page yet: look at it first.
//   TREASURY_ALL=1 node tools/build.mjs && node tools/serve.mjs 8102 &      then
//   node tools/make-treasury-pictures.mjs http://localhost:8102            those that have none
//   node tools/make-treasury-pictures.mjs http://localhost:8102 --all | <id or beginning of one> ... | --halls [hall ...]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { HALLS } from '../src/treasury/halls/index.js';
import { treasury } from './treasury.mjs';
import { listParts } from './parts-list.mjs';
import { filesMark } from './treasury-rules.mjs';

const [base = 'http://localhost:8102', ...want] = process.argv.slice(2), D = 'site/treasury', J = `${D}/pictures.json`; mkdirSync(D, { recursive: true });
process.env.TREASURY_ALL = '1'; const THINGS = new Map((await treasury(listParts().parts, { warn() {} })).flatMap((h) => h.things).map((t) => [t.id, t])), mark = (id) => (THINGS.has(id) ? filesMark(THINGS.get(id)) : undefined);   // (which state of its files a picture shows: tools/check-treasury.mjs)
let P = {}; try { P = JSON.parse(readFileSync(J, 'utf8')); } catch { /* the first ones */ }
const save = () => writeFileSync(J, `{\n${Object.keys(P).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(P[k])}`).join(',\n')}\n}\n`), put = (f, url) => { const b = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(`${D}/${f}`, b); return (b.length / 1024).toFixed(0); };
let browser, page, n = 0;
async function fresh() { await browser?.close().catch(() => {}); browser = await chromium.launch({ channel: process.env.SHOT_CHANNEL || 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); page = await browser.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 1 }); page.on('pageerror', (e) => console.error('  ', String(e).slice(0, 200))); await page.goto(`${base}/treasury/pictures.html`); await page.waitForFunction(() => window.__pictures); n = 0; }
await fresh(); const all = await page.evaluate(() => window.__pictures.ids), limit = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('too slow')), ms))]);
const halls = want.includes('--halls') || want.includes('--all'), ids = want.filter((w) => !w.startsWith('--')), list = want.includes('--all') ? all : halls ? [] : ids.length ? all.filter((id) => ids.some((w) => id === w || id.startsWith(w))) : halls ? [] : all.filter((id) => !P[id]);
for (const id of list) {
  if (n++ > 15) await fresh();
  try { const r = await limit(page.evaluate((i) => window.__pictures.thing(i), id), 90000), f = id.replace(/\//g, '--'); P[id] = { w: r.day.w, h: r.day.h, m: r.day.m, s: r.size, f: mark(id) }; const a = put(`${f}-day.webp`, r.day.url), b = put(`${f}-night.webp`, r.night.url); save(); console.log(id, `${a} + ${b} KB`, r.size.join(' x '), 'm', r.tris, 'triangles', r.ms, 'ms'); }
  catch (e) { console.error('FAILED', id, String(e.message || e).slice(0, 200)); await fresh(); }
}
if (halls) for (const h of HALLS.filter((q) => q.open && (want.includes('--all') || !ids.length || ids.includes(q.id)))) { await fresh(); for (const t of ['day', 'night']) { const url = await limit(page.evaluate(([o, t]) => window.__pictures.hall(o, t), [h.open, t]), 90000); console.log('hall', h.id, t, put(`hall--${h.id}-${t}.webp`, url), 'KB'); } P[`hall--${h.id}`] = { f: mark(h.open.thing) }; save(); }
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 8000))]); process.exit(0);
