// The Rust side of a whole place (/rust/<place>/): fetches place.wasm and the files tools/carry wrote, lets workers unpack and paint them as they are needed, hands the results to the card.
import { glue } from './place-glue.js';
import { nothing } from './glue.js';
import { isPhone } from './spots.js';

// a worker with a module of its own and the place's table: unpacks a part (0) or paints a pack of sheets (1)
const HAND = `let E; const put = (b) => { const p = E.room(b.byteLength); new Uint8Array(E.memory.buffer, p, b.byteLength).set(new Uint8Array(b)); }; let base;
const made = (async () => {})(); let ready = new Promise((f) => { self.go = f; });
onmessage = async ({ data: m }) => { if (m.mod) { const e = {}; for (const i of WebAssembly.Module.imports(m.mod)) (e[i.module] ||= {})[i.name] = () => 0; e.g.say = (p, n) => console.error('hand:', new TextDecoder().decode(new Uint8Array(E.memory.buffer, p, n))); E = (await WebAssembly.instantiate(m.mod, e)).exports; put(m.table); E.table(0); base = m.base; self.go(); return; }
  await ready; const [kind, i, url] = m, r = await fetch(url).catch(() => null); if (!r?.ok) { postMessage([2, i, url, 0, 0]); return; } const b = await r.arrayBuffer(), t = performance.now(); put(b);
  if (kind === 0) { const p = E.part(i), d = new Uint8Array(E.memory.buffer, p, E.part_len()).slice(); E.done(); postMessage([0, i, d.buffer, performance.now() - t, b.byteLength], [d.buffer]); }
  else { const n = E.paint(), out = []; for (let k = 0; k < n; k++) { const p = E.painted(i, k), w = E.width(), h = E.height(); out.push([E.sheet_no(i, k), w, h, new Uint8Array(E.memory.buffer, p, w * h * 4).slice()]); } E.done(); postMessage([1, i, out, performance.now() - t, b.byteLength], out.map((o) => o[3].buffer)); } };`;

export async function place(canvas, { base, wasm, hands: many, mark = () => {}, which = 0, attributes = {}, version = '' } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance', ...attributes }); mark('context'); const v = version ? `?v=${version}` : '', small = isPhone();
  const tb = fetch(`${base}place.bin${v}`).then((r) => { if (!r.ok) throw new Error(`the place's files are not there (${r.status})`); return r.arrayBuffer(); }), mod = await WebAssembly.compileStreaming(fetch(wasm + v)).catch(async () => WebAssembly.compile(await (await fetch(wasm + v)).arrayBuffer())); mark('module here');
  let E = null; const parts = new Map(), G = glue(gl, () => E.memory, parts, { short: small }); E = (await WebAssembly.instantiate(mod, { ...nothing(mod), g: G.imports })).exports; const table = await tb; const put = (b) => { const p = E.room(b.byteLength); new Uint8Array(E.memory.buffer, p, b.byteLength).set(new Uint8Array(b)); }; put(table); E.table(+small); E.which(which); mark('table read');
  const names = Array.from({ length: E.parts() }, (_, i) => { const p = E.part_name(i); return new TextDecoder().decode(new Uint8Array(E.memory.buffer, p, E.part_len())); });
  // ---- hands: one or two cores stay free for the page and the browser's own drawing
  const n = many ?? Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 4) - 2)), url = URL.createObjectURL(new Blob([HAND], { type: 'text/javascript' })), here = new URL(base, location.href).href, queue = [], came = []; let started = false; const S = { asked: 0, done: 0, ms: [0, 0], bytes: 0, soon: 0, busy: 0 };
  const team = Array.from({ length: n }, () => { const w = new Worker(url); w.free = 2; w.postMessage({ mod, table }); w.onmessage = ({ data: [k, i, d, ms, b] }) => { if (k === 2) { S.busy--; S.done++; w.free++; S.lost = d; console.error('not fetched:', d); return give(); } S.ms[k] += ms; S.bytes += b; if (!started) S.soon += b; S.busy--; w.free++; came.push([k, i, d]); give(); }; w.onerror = (e) => console.error('hand:', e.message); return w; });
  const give = () => { for (;;) { const w = team.filter((x) => x.free > 0).sort((a, b) => b.free - a.free)[0]; if (!w || !queue.length) return; const m = queue.shift(); w.free--; S.busy++; w.postMessage(m); } };
  const errands = () => { for (let a; (a = E.ask()) >= 0;) { const k = a & 1, i = a >> 1; queue.push([k, i, `${here}${k ? `s-${i}` : `p-${names[i]}`}.bin${v}`]); S.asked++; } give(); };
  // what has come goes to the card: all at once before the first picture, afterwards a few milliseconds' worth at a time
  let now = null; const par = (k) => Array.from({ length: 8 }, (_, i) => E.sheet_get(k, 4 + i)); function* hang([k, i, d], most) {
    if (k === 0) { parts.set(i, d); E.part_here(i); while (!E.send(i, most)) yield; parts.delete(i); } else for (const [no, w, h, px] of d) { yield* G.painted(no, w, h, E.sheet_get(no, 2), par(no), px, most > 1e8 ? h : Math.max(8, Math.floor(most / (w * 4)))); E.sheet_here(no); yield; } S.done++;
  }
  const take = (ms, most) => { const t = performance.now(); while (performance.now() - t < ms) { now ||= came.length ? hang(came.shift(), most) : null; if (!now) return; if (now.next().done) now = null; } };
  const turn = () => new Promise((f) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); f(); }; c.port2.postMessage(0); });
  const view = { pos: [E.told(3), E.told(4), E.told(5)], look: [E.told(6), E.told(7), E.told(8)], fov: E.told(9) };
  fetch(`${base}floor.bin${v}`).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { if (b) { put(b); E.floor(); } }).catch(() => {});   // (what one may walk on: 25 KB, not waited for)
  // how much of the card the drawn sheets may take; over it, what was not needed for 12 s goes, and is painted again should one come back
  const MOST = (small ? 260 : 700) * 1048576; let tidied = 0; const side = {
    E, view, roofs: G.roofsAre, count: G.count, stats: S, get waits() { return E.told(2); }, get drawn() { return E.told(0); }, get triangles() { return E.told(1); }, get busy() { return S.asked - S.done; }, get memory() { return E.memory.buffer.byteLength; },
    // the time bar's state: { day, minutes, zone, sky, seed, haste, brought, levels }; away: 0 the set view, 1 on foot (the bodies walk over to their true places), 2 at once
    clock(c) { const n = new TextEncoder().encode(c.sky), b = new Uint8Array(88 + n.length); new Float64Array(b.buffer, 0, 11).set(c.levels); b.set(n, 88); put(b.buffer); E.clock(c.day, c.minutes, c.zone, c.seed, c.haste, +!!c.brought); }, away: (k) => E.away(k), time: (t) => E.time(t), wetReady: () => { const r = E.wet_ready(); errands(); return !!r; },
    // everything a picture from here needs, before it is drawn
    async ready(eye, dir, fov, tell = () => {}) { let told = false; for (;;) { const left = E.prepare(...eye, ...dir, fov, canvas.width / canvas.height); errands(); take(1e9, 1e9); tell(S.done, S.asked); if (S.lost) throw new Error(`not fetched: ${S.lost}`); if (!told && S.asked && S.done === S.asked) { told = true; mark('shapes and sheets here'); } if (!left) break; await turn(); } mark('shaders ready'); },
    enter: () => E.enter(), leave: () => E.leave(), setFly: (on) => E.set_fly(+on), goto: (p, y, t, fly, level) => !!E.go_to(p[0], p[1] ?? NaN, p[2], y, t, fly == null ? -1 : +fly, level), heightAt: (x, z) => E.height_at(x, z), zoom: (z, x, y) => E.zoom(z, x, y), step: (...a) => E.step(...a), get: (i) => E.walk_get(i),
    walk: { from: (x, y, z, a, b, f) => E.walk_from(x, y, z, a, b, +!!f), get: () => { const g = E.walk_get; return { eye: [g(0), g(1), g(2)], dir: [g(3), g(4), g(5)], yaw: g(6), pitch: g(7) }; } },
    frame(eye, dir, fov, w, h, dt = 0.016, px = 1) { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } take(started ? 3 : 1e9, started ? 1 << 21 : 1e9); E.picture(...eye, ...dir, fov, w, h, px, dt, performance.now()); errands(); if (started) E.idle(); started = true; const t = performance.now(); if (G.count.sheets > MOST && t - tidied > 1000) { tidied = t; for (let i = 0; i < 6 && G.count.sheets > MOST && E.let_go(12000); i++); } },
    stop() { for (const w of team) w.terminate(); URL.revokeObjectURL(url); },
  }; return side;
}
