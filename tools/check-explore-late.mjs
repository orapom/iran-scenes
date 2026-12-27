// Checks explore mode in a world that is not there all at once (src/explore.js: `ready`, `stale()`, `arriving`) on a made-up one: a floor that
// comes late, a floor that changes, a jump to a place still being fetched (under way at once, nothing over the picture, look and steer meanwhile), given up, failed, too slow.   node tools/check-explore-late.mjs [picture.jpg]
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
let hook = null; const east = { id: 'east', bounds: rect(18, 60), ground: [], ready: false }, roof = { id: 'roof', bounds: rect(-20, -10), ground: [plane(-20, -10, 5)], solids: () => (window.roofHeavy ||= [heavy()]) };
const cfg = { bounds: rect(-10, 20), ground: [plane(-10, 20, 0)], solids: [box(5, 1, 6, 2, 2, 2), box(12, 1.5, -10, 5, 3, 5)], levels: [east, roof], fly: { maxY: 60 }, arriveMax: 2, arriving: (p, l) => hook?.(p, l) };
const x = explorer({ scene, camera, renderer }, cfg); let last = 0, worst = 0;
(function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000 || 0.016); if (last) worst = Math.max(worst, now - last); last = now; x.update(now / 1000, dt, camera); renderer.render(scene, camera); })(performance.now());
Object.assign(window, { x, cfg, east, roof, plane, box, heavy, setHook: (f) => { hook = f; }, worst: () => { const w = worst; worst = 0; return Math.round(w); }, sleep: (s) => new Promise((r) => setTimeout(r, s * 1000)) });`;
const out = await build({ stdin: { contents: code, resolveDir: process.cwd() }, bundle: true, format: 'iife', write: false, logLevel: 'error' });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 800, height: 500 } }), err = [];
p.on('pageerror', (e) => err.push(String(e))); p.on('console', (m) => m.type() === 'error' && err.push(m.text()));
await p.setContent('<body style="margin:0;position:relative;height:500px"></body>'); await p.addScriptTag({ content: out.outputFiles[0].text });
let bad = 0; const ok = (name, v, more = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', name, more); }, run = (f, a) => p.evaluate(f, a), info = () => run(() => x.info()), pos = async () => (await info()).pos;
const walk = async (yaw, s) => { await run((y) => x.look(y, 0), yaw); await p.keyboard.down('KeyW'); await run((s) => sleep(s), s); await p.keyboard.up('KeyW'); await run(() => sleep(0.4)); }, covered = () => run(() => { const e = document.elementFromPoint(400, 200); return !(e?.closest('.xp-pad') || e?.tagName === 'CANVAS') || !!document.querySelector('.xp-veil'); });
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
// a jump to a place that is fetched meanwhile
await run(() => { window.seen = null; setHook((p, l) => { seen = [p, l]; return sleep(1.2).then(() => { east.ready = true; }); }); x.goto([40, null, 0], 1, 0, { level: 'east' }); });
await run(async () => { window.y0 = x.info().pos; await sleep(0.3); window.y1 = x.info().pos; }); ok('a jump to a place on its way: under way at once', await run(() => Math.hypot(...y1.map((q, k) => q - y0[k])) > 0.3 && x.fly));
await run(() => sleep(0.5)); ok('the scene is asked, nothing covers the picture', await run(() => x.waiting && seen[1] === 'east' && seen[0][0] === 40) && !await covered());
{ const a = await run(() => x.info().yaw); await p.mouse.move(400, 200); await p.mouse.down(); await p.mouse.move(600, 200, { steps: 4 }); await p.mouse.up(); const c = await run(async () => { await sleep(0.1); return x.info().yaw; }); ok('one can look round on the way', c - a > 0.3, `${a} ${c}`); } if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
await run(() => sleep(5)); { const i = await info(); ok('then one comes down there', Math.abs(i.pos[0] - 40) < 1 && i.level === 'east' && Math.abs(i.pos[1] - 3.3) < 0.05 && !i.fly && !await run(() => x.waiting), i.pos); }
const back = () => run(async () => { setHook(null); x.goto([0, null, 0], 0, 0); await sleep(3.5); }), late = (f, s) => run(async ([f, s]) => { setHook(eval(f)); x.goto([40, null, 0], 0, 0, 'east'); await sleep(s); }, [f, s]);
await back(); await late('() => sleep(0.05)', 5); ok('what comes at once: straight there', (await pos())[0] > 39 && !(await info()).fly);
await back(); await late('() => new Promise(() => {})', 0.8); await p.keyboard.press('Escape'); await run(() => sleep(1)); { const i = await info(); ok('Esc gives it up, still exploring', i.pos[0] < 30 && i.state === 'on' && !await run(() => x.waiting)); }
await back(); await late('() => new Promise(() => {})', 1.7); ok('a small sign says so', await run(() => { const b = document.querySelector('.xp-soon')?.getBoundingClientRect(); return !!b && b.height < 60 && b.top > 360; })); await p.click('.xp-soon'); await run(() => sleep(1)); ok('a tap on it gives it up too', !await run(() => x.waiting || document.querySelector('.xp-soon')) && (await info()).state === 'on');
await back(); await late('() => sleep(2.5)', 0.6); await p.keyboard.down('KeyD'); await run(() => sleep(0.8)); const side = await pos(); await p.keyboard.up('KeyD'); ok('one can steer on the way', side[2] > 3 && await run(() => x.waiting && x.fly), side); await run(() => sleep(6)); ok('and comes down all the same when it is ready', Math.abs((await pos())[0] - 40) < 1 && !(await info()).fly);
await back();
await run(async () => { x.goto([40, null, 0], 0, 0, 'east'); await sleep(0.8); setHook(null); x.goto([-5, null, 0], 0, 0); await sleep(3.6); }); ok('another jump takes its place', Math.abs((await pos())[0] + 5) < 0.1);
await run(async () => { setHook(() => new Promise(() => {})); x.goto([40, null, 0], 0, 0, 'east'); await sleep(7); }); ok('too slow (arriveMax): one goes there with what there is', (await pos())[0] > 39);
await back(); await late("() => sleep(1).then(() => Promise.reject(new Error('no net')))", 1.4); ok('it fails: said so, at the edge', await run(() => !!document.querySelector('.xp-said')) && !await covered() && !await run(() => x.waiting)); await run(() => sleep(4.5)); ok('and one goes on exploring', !await run(() => document.querySelector('.xp-said')) && (await pos())[0] < 39 && (await info()).state === 'on');
await late('() => new Promise(() => {})', 0.8); await run(async () => { x.exit(); await sleep(3); }); ok('leaving ends the trip', (await info()).state === 'off' && !await run(() => x.waiting));
await run(async () => { let n = 0; setHook(() => { n++; return sleep(0.8); }); const t = performance.now(); await x.start(); window.took = performance.now() - t; window.n = n; }); ok('stepping in waits for its place too', await run(() => n === 1 && took > 750 && x.state === 'on'));
// the middle of a wall is no place to stand
await run(async () => { setHook(null); x.goto([12, null, -10], 0, 0); await sleep(2.8); }); { const [X, , Z] = await pos(); ok('a jump into a thick wall ends beside it', Math.max(Math.abs(X - 12), Math.abs(Z + 10)) > 2.5 && Math.hypot(X - 12, Z + 10) < 5 && await run(() => x.freeAt(12, -10) && x.walledAt(12, -10) && !x.place(12, -10) && !x.walledAt(0, 0)), await pos()); }
// a block hidden when the solids were read and shown later stands in the way; one read before and hidden since still does; a sign flat on a wall starts nothing
await run(async () => { x.goto([0, null, 0], 0, 0); await sleep(2.8); window.late = box(3, 1, 0, 1, 2, 6); late.visible = false; window.sign = box(3.95, 1.5, 6, 0.04, 0.5, 1); sign.visible = false; window.stand = box(0, 1, 12, 2, 2, 2); const was = cfg.solids; cfg.solids = [...was, late, sign, stand]; cfg.stale(); await sleep(1.5); });
ok('a hidden block is no obstacle', await run(() => x.freeAt(2.55, 0) && !x.freeAt(1.05, 12)));
await run(async () => { window.grid = x.levels[0].G.blk; sign.visible = true; await sleep(3); }); ok('a sign shown on a wall starts no reading', await run(() => x.levels[0].G.blk === grid));
await run(async () => { stand.visible = false; late.visible = true; await sleep(3.2); }); ok('shown near by it is solid, and nothing read before is lost', await run(() => !x.freeAt(2.55, 0) && !x.freeAt(1.05, 12)));
await run(async () => { grid = x.levels[0].G.blk; late.visible = false; await sleep(2.5); late.visible = true; await sleep(2.5); }); ok('each only once', await run(() => x.levels[0].G.blk === grid));
await run(async () => { window.on2 = box(0, 1, 0, 1.6, 2, 1.6); on2.visible = false; cfg.solids = [...cfg.solids, on2]; cfg.stale(); await sleep(1.5); on2.visible = true; await sleep(4.5); }); { const [X, , Z] = await pos(); ok('one shown round the visitor puts them beside it', Math.max(Math.abs(X), Math.abs(Z)) > 0.8 && await run(() => { const [a, , b] = x.info().pos; return x.freeAt(a, b); }), [X, Z]); }
// a floor nobody has been on yet: its grid is made in slices when one jumps there by height, or lands on it
await run(async () => { worst(); x.goto([-15, 6.6, 0], 0, 0); await sleep(3.5); }); { const i = await info(), w = await run(() => worst()), g = await run(() => x.levels.find((l) => l.id === 'roof').G?.ms); ok('a jump by height to a floor without a grid', i.level === 'roof' && Math.abs(i.pos[1] - 6.6) < 0.05 && w < Math.max(60, g * 0.6), `grid ${g} ms, longest frame ${w} ms`); }
await run(async () => { x.setFly(true); await sleep(1.5); const L = x.levels.find((l) => l.id === 'roof'); L.G = null; worst(); x.setFly(false); window.hover = x.fly; await sleep(4); }); { const i = await info(), w = await run(() => worst()); ok('so does a landing', await run(() => hover) && !i.fly && i.level === 'roof' && Math.abs(i.pos[1] - 6.6) < 0.05, `longest frame ${w} ms`); }
ok('no errors', !err.length, err.join('\n')); await b.close(); console.log(bad ? `${bad} failed` : 'all well'); process.exit(bad ? 1 : 0);
