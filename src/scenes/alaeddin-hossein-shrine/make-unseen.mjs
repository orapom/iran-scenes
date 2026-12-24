// Writes unseen.js: node src/scenes/alaeddin-hossein-shrine/make-unseen.mjs <address of the served scene>
// In each cell a grid of eyes looks round (six pictures of 92 degrees). Every picture is drawn twice: once for the depth, then
// again over it with an occlusion query round each mesh, with the parts shown and hidden for that eye as the scene does it (`rule`: a hidden roof
// must not stand between the eye and the dome); a mesh that never passes from any eye goes on the cell's list.
import fs from 'node:fs';
const { chromium } = await import('playwright');
// name, x0, x1, eye heights, z0, z1, step (metres); the box is a little lower and higher than the eyes
const CELLS = [
  ['set-view', -5.4, -3.0, [2.7, 3.2, 3.7], 76.6, 77.4, 0.6, [-0.4, 9.8, -77]],
  ['opening', -6.5, 0.5, [1.6, 2.6, 3.7], 55, 92, 2.2], ['square-west', -28, -6.5, [1.6], 38, 92, 3], ['square-east', 0.5, 38, [1.6], 38, 94, 3.2], ['entrance', -13, 10, [1.6], 31, 38, 1.2],
  ['court-west', -14, 0, [1.6], 13, 31, 1], ['court-east', 0, 14, [1.6], 13, 31, 1], ['side-west', -33, -14, [1.6], -20, 27, 2.6], ['side-east', 14, 36, [1.6], -20, 21, 2.6],
  ['east-court-south', 28, 63, [1.6], -37, 18, 4.4], ['east-court-north', 27, 48, [1.6], -103, -38, 4.4], ['west-strip', -36.5, -26.5, [1.6], -89, -21, 4.4], ['north-ground', -34, 35, [1.6], -112, -90, 4.6],
  ['iwan', -2.3, 2.3, [1.6], 6, 13, 0.8], ['porch-west', -11, -2.3, [1.6], 7.8, 12, 0.8], ['porch-east', 2.3, 11, [1.6], 7.8, 12, 0.8], ['gallery-west', -10.4, -3.4, [7.8], 8, 11.7, 0.7], ['gallery-east', 3.4, 10.4, [7.8], 8, 11.7, 0.7],
  ['tomb', -3.8, 3.8, [1.6], -3.8, 5.4, 0.8], ['tomb-north', -9, 9, [1.6], -8.8, -3.8, 0.7], ['portico-west', -12.9, -9.4, [1.6], -8.8, 7.6, 0.8], ['portico-east', 9.4, 12.9, [1.6], -8.8, 7.6, 0.8],
  ['pier-hall-west', -24.3, -9.4, [1.6], -32.6, -9.2, 1.3], ['pier-hall-east', 9.4, 24.3, [1.6], -32.6, -9.2, 1.3], ['nave', -9.4, 9.4, [1.6], -33.2, -8.8, 1.1],
  ['hall-west', -24.2, -8, [1.6], -56.7, -33.6, 1.3], ['hall-middle', -8, 8, [1.6], -56.7, -33.6, 1.3], ['hall-east', 8, 24.2, [1.6], -56.7, -33.6, 1.3], ['north-hall', -24.8, 24.2, [1.6], -82, -57.6, 3],
  ['mosque', 11, 28.5, [2.45], 22.3, 35.8, 1.8], ['seminary', -54.5, -40, [2.1], -14, 19, 2], ['library', -39.1, -34.5, [3.5], 0.05, 8.6, 0.8], ['museum', -39.1, -34.5, [3.5], -5.25, -0.45, 0.7],
];
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.error(String(e))); await p.goto(process.argv[2] + '?debug=1&theme=day&allseen=1'); await p.waitForFunction(() => window.__view, null, { timeout: 400000 }); await p.waitForTimeout(3000); await p.evaluate(() => { for (let i = 0; i < 200; i++) window.__view.frame(); window.__view.sleep(true, true); });
const out = [];
for (const [name, x0, x1, ys, z0, z1, step, look] of CELLS) { const t = Date.now(), r = await p.evaluate(async ({ x0, x1, ys, z0, z1, step, look }) => {
  const v = window.__view, A = window.__alaeddin, R = v.renderer, gl = R.getContext(), S = v.scene, L = A.named(A.P), seen = new Set(), up = []; A.cull.all(); for (const o of Object.values(A.P)) o.traverse((c) => { if (!c.visible) up.push(c); c.visible = true; });
  const cam = A.camera.clone(); cam.fov = look ? 50 : 92; cam.aspect = look ? 2.4 : 1; cam.near = 0.1; cam.far = 9000; cam.updateProjectionMatrix(); let left = [], n = 0; const keep = [];
  for (const [k, o] of L) { const bf = o.onBeforeRender, af = o.onAfterRender; keep.push([o, bf, af]); o.onBeforeRender = function (...a) { bf.apply(this, a); if (!cam.ask || seen.has(k)) return; const q = gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED, q); left.push([k, q]); this.__q = true; }; o.onAfterRender = function (...a) { if (this.__q) { gl.endQuery(gl.ANY_SAMPLES_PASSED); this.__q = false; } af.apply(this, a); }; }
  const read = async () => { gl.flush(); for (const [k, q] of left) { let i = 0; while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) && i++ < 2000) await new Promise((f) => setTimeout(f, 2)); if (gl.getQueryParameter(q, gl.QUERY_RESULT)) seen.add(k); gl.deleteQuery(q); } left = []; };
  const nx = Math.max(1, Math.ceil((x1 - x0) / step)), nz = Math.max(1, Math.ceil((z1 - z0) / step)), D = look ? [-0.04, 0, 0.04].map((k) => [look[0] / 78 + k, look[1] / 78, look[2] / 78]) : [[0, 0, -1], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [0.01, 1, 0], [0.01, -1, 0]];
  for (const y of ys) for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { cam.position.set(x0 + (x1 - x0) * i / nx, y, z0 + (z1 - z0) * j / nz); for (const d of D) { cam.lookAt(cam.position.x + d[0], y + d[1], cam.position.z + d[2]); cam.updateMatrixWorld(); if (d === D[0]) { for (const o of Object.values(A.P)) { o.visible = true; for (const c of o.children) c.visible = true; } A.rule(cam.position); } R.autoClear = true; cam.ask = false; R.render(S, cam); R.autoClear = false; cam.ask = true; R.render(S, cam); n++; } await read(); }
  for (const [o, f, g] of keep) { o.onBeforeRender = f; o.onAfterRender = g; } for (const c of up) c.visible = false; return { n, unseen: [...L.keys()].filter((k) => !seen.has(k)), all: L.size };
}, { x0, x1, ys, z0, z1, step, look }); console.log(name, r.n, 'pictures', r.unseen.length, 'of', r.all, 'unseen', Date.now() - t, 'ms'); out.push({ name, box: [x0, x1, Math.min(...ys) - 0.45, Math.max(...ys) + 0.45, z0, z1], look, hide: r.unseen }); }
await b.close();
const N = [...new Set(out.flatMap((c) => c.hide))].sort(); fs.writeFileSync(new URL('./unseen.js', import.meta.url), `// Made by make-unseen.mjs: do not edit. NAMES: meshes; CELLS: where one stands ([x0, x1, y0, y1, z0, z1], the eye) and which of them are never seen from there.\nexport const NAMES = ${JSON.stringify(N).replaceAll('","', '",\n"')};\nexport const CELLS = [\n${out.map((c) => `  { name: '${c.name}', box: ${JSON.stringify(c.box)}${c.look ? `, look: ${JSON.stringify(c.look.map((v) => +(v / Math.hypot(...c.look)).toFixed(4)))}` : ''}, hide: ${JSON.stringify(c.hide.map((k) => N.indexOf(k)))} },`).join('\n')}\n];\n`);
