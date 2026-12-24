// Can a visitor walk there? Answers without a browser, in seconds, for scenes whose explore mode has its ground as functions
// (`explore.terrain` / `levels[].terrain`: chogha-zanbil, hormuz-island, damavand, lut-kaluts...); for scenes on grids use walk-explore.mjs.
//   node tools/check-walk.mjs <id>                          every jump of the site map: is there a floor, and room to stand? (if not, explore mode sets the visitor at the
//                                                         nearest free place, which may be on the wrong side of a wall)
//   node tools/check-walk.mjs <id> --reach                  also: which of them cannot be reached on foot from the first one (ground floor; takes minutes on a wide site)
//   node tools/check-walk.mjs <id> 0,62 0,46 0,39,t1 0,37   walk straight from point to point (x,z[,level: go on on that floor]); says where it stops
//   --era=complete      one era only (default: all the scene has)      --cell=0.4   the step of --reach, metres (0.5)
// It builds the scene in node with a dead canvas and renderer, so nothing is drawn. Exit 1 when something is blocked.
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const args = process.argv.slice(2), opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('='))), [id, ...way] = args.filter((a) => !a.startsWith('--'));
if (!id || !/^[a-z0-9-]+$/.test(id)) { console.log('node tools/check-walk.mjs <scene id> [--reach] [--era=…] [x,z x,z …]'); process.exit(2); }

// a page that is not there: anything asked of it answers with something harmless
const dead = (o = {}) => new Proxy(function () {}, { get: (t, k) => (k in o ? o[k] : k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : dead()), set: (t, k, v) => { o[k] = v; return true; }, apply: () => dead(), construct: () => dead() });
const ctx2d = (c) => dead({ canvas: c, getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), measureText: (s) => ({ width: String(s).length * 8 }) });
const canvas = () => { const c = dead({ width: 300, height: 150, style: {} }), g = ctx2d(c); c.getContext = () => g; return c; };
const def = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
def('document', dead({ createElement: canvas, createElementNS: canvas, fonts: { load: async () => [], ready: Promise.resolve() } }));
def('location', { search: '', hash: '', pathname: `/${id}/`, href: `http://localhost/${id}/` }); def('window', globalThis); def('self', globalThis);
def('matchMedia', () => ({ matches: false, addEventListener() {} })); def('OffscreenCanvas', class { constructor() { return canvas(); } }); globalThis.ImageData ??= class { constructor(a, w, h) { if (typeof a === 'number') { h = w; w = a; a = new Uint8ClampedArray(w * h * 4); } this.data = a; this.width = w; this.height = h ?? a.length / 4 / w; } }; globalThis.addEventListener ??= () => {}; def('requestAnimationFrame', () => 0); def('devicePixelRatio', 1); def('innerWidth', 1280); def('innerHeight', 800); def('localStorage', dead({ getItem: () => null })); def('Image', canvas); def('getComputedStyle', () => dead());
process.on('unhandledRejection', () => {});   // (files the page would fetch are not here)

const T = mkdtempSync(join(tmpdir(), 'walk-')); process.on('exit', () => rmSync(T, { recursive: true, force: true }));
await build({ stdin: { contents: `export { default as def } from './src/scenes/${id}.js'; export { rng, noise2, fbm } from './src/tex.js'; export * as THREE from 'three';`, resolveDir: resolve('.'), loader: 'js' }, bundle: true, splitting: true, format: 'esm', platform: 'node', outdir: T, outExtension: { '.js': '.mjs' }, logLevel: 'error', loader: { '.bin': 'dataurl', '.jpg': 'dataurl', '.png': 'dataurl', '.webp': 'dataurl', '.glb': 'dataurl', '.woff2': 'dataurl' } });
const { def: S, rng, noise2, fbm, THREE } = await import(pathToFileURL(join(T, 'stdin.mjs')));
const TAU = Math.PI * 2, RING = Array.from({ length: 8 }, (_, k) => [Math.cos(k / 8 * TAU), Math.sin(k / 8 * TAU)]);
let bad = 0;
for (const era of S.eras?.length ? S.eras.filter((e) => !opt.era || e === opt.era) : [undefined]) {
  const col = new Proxy({}, { get: (t, k) => (t[k] ||= new THREE.Color(0x8899aa)) }), light = () => new THREE.HemisphereLight(), t0 = Date.now();
  let place; try { place = S.build({ warm: () => Promise.resolve(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(42, 1.6, 0.1, 1200), col, rng, noise2, fbm, STILL: true, renderer: dead({ capabilities: { maxTextureSize: 8192, isWebGL2: true, getMaxAnisotropy: () => 1 }, shadowMap: {} }), era, lights: { hemi: light(), back: light(), key: light() } });
  if (typeof place?.next === 'function') for (;;) { const r = place.next(); if (r.done) { place = r.value; break; } } } catch (e) { console.log(id, 'cannot be built without a browser:', String(e.message).slice(0, 120), '- use tools/walk-explore.mjs'); process.exit(2); }
  const X = place.explore, name = era ? `${id} (${era})` : id; if (!X) { console.log(name, 'has no explore mode'); process.exit(2); }
  const floors = new Map([[X.levelId || 'g', X.terrain], ...(X.levels || []).map((l) => [l.id, l.terrain])]), first = floors.keys().next().value, step = X.step ?? 0.45, R = X.radius ?? 0.3;
  if (![...floors.values()].some(Boolean)) { console.log(name, 'walks on grids, which need a renderer: use tools/walk-explore.mjs'); process.exit(2); }
  // (the same rule as src/explore.js free())
  const stop = (F, x, z, from) => { for (let k = -1; k < 8; k++) { const sx = k < 0 ? x : x + RING[k][0] * R, sz = k < 0 ? z : z + RING[k][1] * R, h = F.height(sx, sz); if (Number.isNaN(h)) return 'no floor'; if (Math.abs(h - from) > step + (k < 0 ? 0 : R * 0.6)) return `a step of ${(h - from).toFixed(2)} m`; if (F.blocked?.(sx, sz, h)) return 'a solid'; } return null; };
  const fail = (...m) => { bad++; console.log('✗', name, ...m); };

  if (way.length) {
    const P = way.map((w) => { const [x, z, l] = w.split(','); return [+x, +z, l]; }); let F = floors.get(P[0][2] || first), [x, z] = P[0], y = F.height(x, z), end = null;
    for (const [tx, tz, l] of P.slice(1)) { const n = Math.ceil(Math.hypot(tx - x, tz - z) / 0.12), sx = x, sz = z; for (let k = 1; k <= n && !end; k++) { x = sx + (tx - sx) * k / n; z = sz + (tz - sz) * k / n; const w = stop(F, x, z, y); if (w) end = `${w} at ${x.toFixed(2)}, ${z.toFixed(2)}, height ${y.toFixed(2)}`; else y = F.height(x, z); } if (end) break; if (l) { F = floors.get(l); const h = F?.height(x, z) ?? NaN; if (!(Math.abs(h - y) < 0.6)) { end = `floor ${l} is not here (${h})`; break; } y = h; } }
    if (end) fail('stops:', end); else console.log('✓', name, `walked, ends at height ${y.toFixed(2)}`); continue;
  }
  let map = S.sitemap ? (await S.sitemap(era)).sitemap : null; if (!map) { console.log(name, 'has no site map'); continue; }
  const jumps = map.areas.filter((a) => a.goto && a.built !== false && (!a.era || a.era === era)).map((a) => ({ id: a.id, l: a.goto.level ?? a.floor ?? first, x: a.goto.pos[0], z: a.goto.pos.at(-1) })), good = []; let grids = 0;
  for (const j of jumps) { const F = floors.get(j.l) || (floors.has(j.l) ? null : floors.get(first)); if (!F) { grids++; continue; } const h = F.height(j.x, j.z), w = Number.isNaN(h) ? 'no floor' : stop(F, j.x, j.z, h); if (w) fail(`jump ${j.id} (${j.l}) ${j.x.toFixed(1)}, ${j.z.toFixed(1)}: ${w}`); else if (F === floors.get(first)) good.push(j); }
  console.log(name, `${jumps.length} jumps of the map tried${grids ? `, ${grids} on grids left out` : ''}, built in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if ('reach' in opt && good.length) {
    const D = +(opt.cell || 0.5), F = floors.get(first), x0 = Math.min(...good.map((j) => j.x)) - 25, z0 = Math.min(...good.map((j) => j.z)) - 25, nx = Math.ceil((Math.max(...good.map((j) => j.x)) + 25 - x0) / D), nz = Math.ceil((Math.max(...good.map((j) => j.z)) + 25 - z0) / D), H = new Float32Array(nx * nz).fill(NaN), Q = [];
    const cell = (j) => Math.round((j.z - z0) / D) * nx + Math.round((j.x - x0) / D), put = (q, h) => { H[q] = h; Q.push(q); }; { const q = cell(good[0]); put(q, F.height(x0 + (q % nx) * D, z0 + Math.floor(q / nx) * D)); }
    for (let n = 0; n < Q.length; n++) { const q = Q[n], i = q % nx, k = (q - i) / nx; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, K = k + b, p = K * nx + I; if (I < 0 || K < 0 || I >= nx || K >= nz || !Number.isNaN(H[p])) continue; const x = x0 + I * D, z = z0 + K * D, xm = x - a * D / 2, zm = z - b * D / 2; if (stop(F, xm, zm, H[q])) continue; const hm = F.height(xm, zm); if (!stop(F, x, z, hm)) put(p, F.height(x, z)); } }
    const lost = good.filter((j) => { const q = cell(j); for (const a of [0, 1, -1]) for (const b of [0, 1, -1]) if (!Number.isNaN(H[q + a + b * nx])) return false; return true; });
    const up = jumps.some((j) => j.l !== first); for (const j of lost) fail(`${j.id} ${j.x.toFixed(1)}, ${j.z.toFixed(1)}: no way on foot from ${good[0].id}${up ? ' on this floor (perhaps by a stair from another)' : ''}`);
    console.log(name, `${good.length - lost.length} of ${good.length} reached on foot from ${good[0].id} (${Math.round(Q.length * D * D)} m² walked)`);
  }
}
process.exit(bad ? 1 : 0);
