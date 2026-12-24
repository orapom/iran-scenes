// The room in the glass of drawn mirror work (src/lib/shrine/mirror-room.js) must never be black, whenever the wall is made: before the engine's
// first picture, in a later step of a build that pauses, or long after the opening. A made-up scene in the real engine; the six pictures are read back.
//   node tools/check-mirror-room.mjs        needs Playwright and Chrome
import { build } from 'esbuild'; import { chromium } from 'playwright';
const code = `const SPOIL = true;   // as if the driver had handed over used memory while the scene was being built

import { Group, MeshStandardMaterial, Mesh, BoxGeometry, HemisphereLight, Color } from 'three';
import { mountSoon } from './src/engine.js';
import { drawnMirror } from './src/lib/shrine/mirror-drawn.js';
import { mirrorRoom } from './src/lib/shrine/mirror-room.js';
import { scrollPattern } from './src/lib/shrine/mirror-scroll.js';
const P = {}, rooms = {}; let ctx0 = null;
const wall = (ctx, name, x, room) => { const D = P[name] = drawnMirror(ctx, null, { pattern: scrollPattern(), px: 256, room }), m = D.mesh(1.6, 1.6); m.position.set(x, 1.6, 0); ctx.scene.add(m); rooms[name] = D.room; };
const def = { *build(ctx) { ctx0 = ctx; ctx.scene.add(new HemisphereLight('#ffffff', '#888888', 1));
  wall(ctx, 'first step', -3); if (SPOIL) spoil('first step'); yield; for (let i = 0; i < 4; i++) yield; wall(ctx, 'late step', -1);
  const own = new Group(); own.add(new Mesh(new BoxGeometry(9, 5, 9), new MeshStandardMaterial({ color: '#c0a080', side: 1 }))); own.position.set(1, 1.6, 2); ctx.scene.add(own);
  wall(ctx, 'own scene', 1, mirrorRoom(ctx, { scene: ctx.scene, box: [[-3, 0, 0], [5, 4, 6]] })); rooms['own scene'].take();
  return { camera: { pos: { x: 0, y: 1.6, z: 4, }, look: { x: 0, y: 1.6, z: 0 } }, applyColors() {}, update() {}, flock: {}, warm: false }; } };
import { Vector3 } from 'three';
const fix = { ...def, *build(ctx) { const r = yield* def.build(ctx); r.camera.pos = new Vector3(0, 1.6, 4); r.camera.look = new Vector3(0, 1.6, 0); return r; } };
// the mean brightness of each of the six pictures, 0 to 255
window.read = (name) => { const R = ctx0.renderer, rt = rooms[name].target, n = rt.width, b = new Uint8Array(n * n * 4), out = []; for (let f = 0; f < 6; f++) { R.readRenderTargetPixels(rt, 0, 0, n, n, b, f); let s = 0; for (let i = 0; i < b.length; i += 4) s += b[i] + b[i + 1] + b[i + 2]; out.push(Math.round(s / (n * n * 3))); } return out; };
window.state = () => ({ autoClear: ctx0.renderer.autoClear, tone: ctx0.renderer.toneMapping });
// what was in the pictures before must not show through: the six are painted black, near depth and all, and the room is taken again
window.spoil = (name) => { const R = ctx0.renderer, rt = rooms[name].target, was = R.getRenderTarget(), gl = R.getContext(); for (let f = 0; f < 6; f++) { R.setRenderTarget(rt, f); R.state.buffers.depth.setMask(true); gl.clearColor(0, 0, 0, 1); gl.clearDepth(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.clearDepth(1); } R.setRenderTarget(was); return read(name); };
window.rooms_take = (n) => rooms[n].take();
window.late = () => wall(ctx0, 'after opening', 3);
mountSoon(document.getElementById('h'), fix, { theme: 'day' }).then((v) => { window.v = v; window.early = Object.keys(P).map((k) => [k, read(k)]); }, (e) => { console.error(e.stack); });`;
const out = await build({ stdin: { contents: code, resolveDir: process.cwd() }, bundle: true, format: 'iife', write: false, logLevel: 'error' });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 900, height: 560 } }), err = [];
p.on('pageerror', (e) => err.push(String(e))); p.on('console', (m) => m.type() === 'error' && err.push(m.text()));
await p.setContent('<div id="h" style="position:absolute;inset:0"></div>'); await p.addScriptTag({ content: out.outputFiles[0].text });
let bad = 0; const ok = (name, v, more = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', name, more); };
try {
  await p.waitForFunction(() => window.v, null, { timeout: 30000 }); console.log('     as built, before the first picture:', JSON.stringify(await p.evaluate(() => window.early)));
  await p.waitForTimeout(2500); console.log('     spoilt:', JSON.stringify(await p.evaluate(() => { const s = window.spoil('late step'); rooms_take('late step'); return s; })));
  await p.evaluate(() => window.late()); await p.waitForTimeout(1500);
  for (const n of ['first step', 'late step', 'own scene', 'after opening']) { const r = await p.evaluate((n) => window.read(n), n); ok(n, r.every((x) => x > 12), r.join(' ')); }
  const s = await p.evaluate(() => window.state()); ok('the renderer is left as it was', s.autoClear === false && s.tone > 0, JSON.stringify(s));
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
} catch (e) { ok('ran', false, e.message.split('\n')[0]); }
ok('no errors', !err.length, err.join('\n')); await b.close(); console.log(bad ? `${bad} failed` : 'all well'); process.exit(bad ? 1 : 0);
