// Are shaders made twice, and does what comes late stand in the wrong light first? Opens a scene on a slowed phone at an hour with a colour of its own, steps in, jumps to places of its map, and counts at each moment the shaders the card was given,
// and the materials that were drawn before the sky had put the hour's colour in (`noon`: a material of the scene whose shader in use lacks it while it is seen).
//   node tools/check-twice.mjs <id> <base url>[,<base url>...] [--time 17:00] [--jumps 2] [--rate 4]
import { chromium } from 'playwright'; import { build } from 'esbuild'; import { PHONE, FLAGS } from './as-phone.mjs';
const A = process.argv.slice(2), val = (k, d) => (A.includes(k) ? A.splice(A.indexOf(k), 2)[1] : d), time = val('--time', '17:00'), jumps = +val('--jumps', 2), rate = +val('--rate', 4), [id, bases] = A;
const meter = (await build({ stdin: { contents: "import { meter } from './meter.js'; window.__m = meter();", resolveDir: new URL('../src/numbers', import.meta.url).pathname }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
const b = await chromium.launch(FLAGS);
for (const base of bases.split(',')) { const c = await b.newContext(PHONE), p = await c.newPage(); p.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 300))); try {
  await p.addInitScript(meter); await (await c.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate });
  // every shader's text, as it is handed over, without the colour's line: the same text again is one made twice
  await p.addInitScript(() => { const T = window.__texts = { all: 0, twice: 0 }, bare = new Map(), g = WebGL2RenderingContext.prototype, src = g.shaderSource, link = g.linkProgram, at = g.attachShader, of = new WeakMap(), pr = new WeakMap();
    const strip = (s) => s.replace(/#define SHADER_NAME.*\n/g, '').replace('uniform vec3 uSkyGrade;\n', '').replace('gl_FragColor.rgb *= uSkyGrade;\n', '');
    g.shaderSource = function (o, s) { of.set(o, s); return src.call(this, o, s); }; g.attachShader = function (q, o) { pr.set(q, (pr.get(q) || '') + strip(of.get(o) || '')); return at.call(this, q, o); };
    g.linkProgram = function (q) { const k = pr.get(q) || ''; const n = bare.get(k) || 0; bare.set(k, n + 1); T.all++; if (n) T.twice++; return link.call(this, q); }; });
  await p.goto(`${base}/${id}/?debug=1&shaders=0&cook=0&date=2026-12-22&time=${time}`); await p.waitForFunction(() => window.__view && window.__ld?.stage === 'done', null, { timeout: 240000 });
  const say = async (w) => console.log(`${id} ${new URL(base).port} ${w}: ${JSON.stringify(await p.evaluate(() => { const v = window.__view, P = v.renderer.properties; let noon = window.__noon?.size || 0; return { shaders: window.__texts.all, twice: window.__texts.twice, noon }; }))}`);
  // in each picture: seen, lit, has a shader, and no colour in it
  await p.evaluate(() => { const v = window.__view, r = v.renderer, was = r.renderBufferDirect, N = window.__noon = new Map(); r.renderBufferDirect = function (cam, sc, g, m, o, gr) { if ((m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) && !N.has(m)) { const q = r.properties.get(m); if (!String(m.customProgramCacheKey()).includes('skygrade') && sc === v.scene) { const P = []; for (let a = o; a && a !== v.scene; a = a.parent) if (a.name || !P.length) P.push(a.name || a.type); N.set(m, P.slice(0, 3).reverse().join('/') + (q.programs?.size ? '' : ' (no shader yet)')); } } return was.call(this, cam, sc, g, m, o, gr); }; });
  await say('opening'); await p.waitForTimeout(8000); await say('8 s after'); const go = await p.evaluate(async (n) => { const x = window.__view.explore; if (!x) return []; await x.start(); const S = window.__sitemap, L = ((S?.data || S?.M)?.areas || []).filter((a) => a.built && a.go?.pos && !a.go.fly); return Array.from({ length: n }, (_, k) => L[Math.floor(L.length * (k + 0.5) / n)]).filter(Boolean).map((a) => ({ id: a.id, ...a.go })); }, jumps);
  await p.waitForTimeout(6000); await say('on foot'); for (const a of go) { await p.evaluate((a) => window.__view.explore.goto(a.pos, a.yaw || 0, 0, { level: a.level }), a); await p.waitForTimeout(12000); await say(`at ${a.id}`); }
  console.log('   drawn in noon colour first:', await p.evaluate(() => [...new Set(window.__noon.values())].slice(0, 24).join(', ')) || 'none');
} catch (e) { console.log(base, String(e).slice(0, 300)); } await c.close(); }
await b.close();
