// The Rust side of the comparison at /rust/: fetches hall.wasm, lets it make and draw the prayer hall. The page's own work here is only: the workers' errands and handing sheets to the card.
import { glue, nothing } from './glue.js';
import { isPhone } from './spots.js';

// a painter: gets the compiled module once, then the number of a sheet at a time; hands back its points, the last row first
const PAINTER = `let E; const cut = (p) => new Uint8Array(E.memory.buffer, p, E.paint_w() * E.paint_h() * 4).slice();
onmessage = async ({ data: [k, mod] }) => { if (mod) { const e = {}; for (const i of WebAssembly.Module.imports(mod)) (e[i.module] ||= {})[i.name] = () => 0; E = (await WebAssembly.instantiate(mod, e)).exports; return; }
  const t = performance.now(), out = []; for (const flip of k === 0 ? [0, 1] : [1]) { if (k === 0 && !flip) { E.paint(0, 0); out.push([-1, cut(E.pools()), E.paint_w(), E.paint_h()]); } else { const p = E.paint(k, 1); out.push([k, cut(p), E.paint_w(), E.paint_h()]); } }
  postMessage([out, performance.now() - t], out.map((o) => o[1].buffer)); };`;
// the dearest first, so that no worker sits idle at the end (ms on one computer, 30 Dec 2026)
const ORDER = [1, 0, 4, 9, 14, 12, 15, 13, 17, 18, 16, 5, 21, 7, 10, 24, 2, 19, 6, 20, 8, 23, 3, 25, 11, 22];

export async function rust(canvas, { workers = true, mark = () => {}, attributes = {}, base = './', file = 'hall.wasm', most = 3 } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance', ...attributes }); mark('context');
  const mod = await WebAssembly.compileStreaming(fetch(base + file)).catch(async () => WebAssembly.compile(await (await fetch(base + file)).arrayBuffer())); mark('module here');
  let E = null; const G = glue(gl, () => E.memory, { short: isPhone() }); E = (await WebAssembly.instantiate(mod, { ...nothing(mod), g: G.imports })).exports; mark('module started');

  // the sheets: by as many workers as the JavaScript side may take (src/beside.js), or here when there are to be none
  const N = E.sheets(), took = ([k, px, w, h]) => G.texture(k, w, h, px, k < 0 ? { srgb: false } : { tiled: !!E.tiled(k) }); let painted = 0; const times = [];
  const hands = workers && typeof Worker !== 'undefined' ? Math.min(most, Math.max(1, (navigator.hardwareConcurrency || 4) - 2)) : 0, waiting = []; let done, rest = N; const all = new Promise((f) => { done = f; });
  if (hands) {
    const url = URL.createObjectURL(new Blob([PAINTER], { type: 'text/javascript' })), queue = ORDER.slice(), team = Array.from({ length: hands }, () => { const w = new Worker(url); w.postMessage([-1, mod]); const next = () => { const k = queue.shift(); if (k !== undefined) w.postMessage([k]); }; w.onmessage = ({ data: [out, ms] }) => { painted += ms; waiting.push(...out); times.push([out[out.length - 1][0], Math.round(ms), Math.round(performance.now())]); if (--rest === 0) { for (const x of team) x.terminate(); URL.revokeObjectURL(url); done(); } next(); }; w.onerror = (e) => { console.error('painter:', e.message); }; next(); next(); return w; });
  }
  E.shaders(); mark('shaders asked for');
  const turn = () => new Promise((f) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); f(); }; c.port2.postMessage(0); });
  for (let i = 0; i < E.parts(); i++) { E.make(i); await turn(); } mark('shapes made and sent');
  if (!hands) { const cut = (p) => new Uint8Array(E.memory.buffer, p, E.paint_w() * E.paint_h() * 4); for (const k of ORDER) { const t = performance.now(); if (k === 0) { E.paint(0, 0); const p = E.pools(); took([-1, cut(p), E.paint_w(), E.paint_h()]); } const p = E.paint(k, 1); painted += performance.now() - t; took([k, cut(p), E.paint_w(), E.paint_h()]); await turn(); } E.paint_free(); done(); }
  let over = false; all.then(() => { over = true; }); while (!over || waiting.length) { if (waiting.length) took(waiting.shift()); await turn(); } mark('sheets painted and sent');
  while (E.shaders_left()) await turn(); mark('shaders ready');
  const walk = { from: (x, y, z, a, b, f) => E.walk_from(x, y, z, a, b, +!!f), step: (dt, a, s, u, f, t, l) => E.walk_step(dt, a, s, u, +!!f, t, l), get: () => { const g = E.walk_get; return { eye: [g(0), g(1), g(2)], dir: [g(3), g(4), g(5)], yaw: g(6), pitch: g(7) }; } };
  return {
    walk, E, count: G.count, painted: () => painted, times, get memory() { return E.memory.buffer.byteLength; },
    frame(eye, dir, fov, w, h, n) { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } E.picture(...eye, ...dir, fov, w, h, n); },
  };
}
