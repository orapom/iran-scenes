// Checks explore mode in a world that is not there all at once (src/explore.js: `ready`, `stale()`) on a made-up one: a floor that
// comes late and a floor that changes.   node tools/check-explore-late.mjs
import { build } from 'esbuild'; import { chromium } from 'playwright';
const code = `
import { Scene, PerspectiveCamera, WebGLRenderer, Mesh, PlaneGeometry, BoxGeometry, SphereGeometry, InstancedMesh, Matrix4, MeshBasicMaterial } from 'three';
import { explorer } from './src/explore.js';
const host = document.body, renderer = new WebGLRenderer(); renderer.setSize(800, 500); host.append(renderer.domElement);
const mat = new MeshBasicMaterial({ color: 0x88aa77 }), scene = new Scene(), camera = new PerspectiveCamera(50, 1.6, 0.1, 500); camera.position.set(0, 1.6, 0);
const plane = (x0, x1, y, z = 20) => { const m = new Mesh(new PlaneGeometry(x1 - x0, z * 2).rotateX(-Math.PI / 2), mat); m.position.set((x0 + x1) / 2, y, 0); scene.add(m); return m; };
const box = (x, y, z, w, h, d) => { const m = new Mesh(new BoxGeometry(w, h, d), mat); m.position.set(x, y, z); scene.add(m); return m; };
const rect = (a, b, z = 20) => [[a, -z], [b, -z], [b, z], [a, z]];
const heavy = () => { const m = new InstancedMesh(new SphereGeometry(0.3, 48, 32), mat, 400), M = new Matrix4(); for (let i = 0; i < 400; i++) m.setMatrixAt(i, M.makeTranslation(30 + (i % 20) * 1.5, 1, i < 200 ? -8 - (i / 20 | 0) : 2 + (i / 20 | 0) * .8)); scene.add(m); return m; };
const east = { id: 'east', bounds: rect(18, 60), ground: [], ready: false }, roof = { id: 'roof', bounds: rect(-20, -10), ground: [plane(-20, -10, 5)] };
const cfg = { bounds: rect(-10, 20), ground: [plane(-10, 20, 0)], solids: [box(5, 1, 6, 2, 2, 2)], levels: [east, roof], fly: { maxY: 60 } };
const x = explorer({ scene, camera, renderer }, cfg); let last = 0, worst = 0;
(function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000 || 0.016); if (last) worst = Math.max(worst, now - last); last = now; x.update(now / 1000, dt, camera); renderer.render(scene, camera); })(performance.now());
Object.assign(window, { x, cfg, east, roof, plane, box, heavy, worst: () => { const w = worst; worst = 0; return Math.round(w); }, sleep: (s) => new Promise((r) => setTimeout(r, s * 1000)) });`;
const out = await build({ stdin: { contents: code, resolveDir: process.cwd() }, bundle: true, format: 'iife', write: false, logLevel: 'error' });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 800, height: 500 } }), err = [];
p.on('pageerror', (e) => err.push(String(e))); p.on('console', (m) => m.type() === 'error' && err.push(m.text()));
await p.setContent('<body style="margin:0;position:relative;height:500px"></body>'); await p.addScriptTag({ content: out.outputFiles[0].text });
let bad = 0; const ok = (name, v, more = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', name, more); }, run = (f, a) => p.evaluate(f, a), info = () => run(() => x.info()), pos = async () => (await info()).pos;
const walk = async (yaw, s) => { await run((y) => x.look(y, 0), yaw); await p.keyboard.down('KeyW'); await run((s) => sleep(s), s); await p.keyboard.up('KeyW'); await run(() => sleep(0.4)); };
const E = -Math.PI / 2;
await run(async () => { await x.start(); await sleep(0.3); });
ok('starts on the first floor', (await info()).level === 'g'); ok('one does not stand on a floor that is not there', await run(() => !x.place(30, 0, 'east') && x.probe(30, 0, 0) === null));
await run(() => x.place(15, 0)); await walk(E, 4); ok('nor walk onto it', (await pos())[0] < 20.1, await pos());
await run(async () => { worst(); east.ground = [plane(18, 60, 0.2)]; east.solids = [heavy()]; east.ready = true; await sleep(3); });
const t1 = await run(() => worst()), g1 = await run(() => x.levels.find((l) => l.id === 'east').G?.ms); ok('it comes, its grid made in slices', !!g1 && t1 < Math.max(60, g1 * 0.6), `grid ${g1} ms, longest frame ${t1} ms`);
await walk(E, 3); { const i = await info(); ok('and is walked onto', i.level === 'east' && i.pos[0] > 20.5 && Math.abs(i.pos[1] - 1.8) < 0.05, i.pos); }
{ // its ground changes under the visitor, by a flat metre and a half, with a wall right where they stand
  const [X, , Z] = await pos(); await run(async ([X, Z]) => { worst(); east.ground = [plane(18, 60, 1.7)]; const wall = box(X, 2.7, Z, 1, 2, 1); east.solids = () => [wall]; east.stale(); }, [X, Z]);
  ok('the old ground serves meanwhile', await run(() => Math.abs(x.heightAt(...(({ pos: [a, , b] }) => [a, b])(x.info())) - 0.2) < 0.01)); await run(() => sleep(3.5)); const i = await info(), w = await run(() => worst());
  ok('stale(): on the new ground, out of the new wall', Math.abs(i.pos[1] - 3.3) < 0.05 && Math.hypot(i.pos[0] - X, i.pos[2] - Z) > 0.8 && i.level === 'east' && await run(() => { const [a, , b] = x.info().pos; return x.freeAt(a, b); }), `${i.pos}, longest frame ${w} ms`);
}
await run(async () => { x.goto([0, null, 0], 0, 0); await sleep(3); }); ok('a plain jump', Math.hypot(...(await pos()).filter((_, k) => k !== 1)) < 0.1);
await run(async () => { east.ready = false; await sleep(0.3); }); ok('a floor may go again', await run(() => x.probe(40, 0, 1.7) === null));
await run(async () => { x.goto([30, null, 0], 0, 0, { level: 'east' }); await sleep(3); }); ok('a jump there without a hook ends on ground that is there', (await pos())[0] <= 20);
await run(async () => { x.goto([0, null, 0], 0, 0); await sleep(3); });
ok('no errors', !err.length, err.join('\n')); await b.close(); console.log(bad ? `${bad} failed` : 'all well'); process.exit(bad ? 1 : 0);
