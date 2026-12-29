// The pen's own thread: opens packed texts and makes their pictures away from the page's thread. Where no worker can be had the same work is done here, a job at a time between frames.
//   const pen = penThread(); await pen({ op: 'open', key, text }); const { out } = await pen({ op: 'tile', key, list, x, y, step, n, R });
import { core } from './core.js';
function serve(core) {                                          // (needs nothing from outside but `core`: it is sent to the worker as text)
  const C = core(), T = new Map();
  const half = (v) => { const s = v < 0 ? 32768 : 0; v = Math.abs(v); if (v < 6.2e-5) return s; const e = Math.floor(Math.log2(v)); return s | (((e + 15) << 10) + Math.round((v / 2 ** e - 1) * 1024)); };
  const flat = (D, R, n) => { const o = new Uint16Array(n * n); for (let i = 0; i < o.length; i++) o[i] = half(D ? D[i] : -R); return o; };
  // the picture of a cut or raised text for far away: slope x, slope y, height, share of ink; made at twice the size and halved, so that slopes average as light does
  function relief(t, p, x, y, step, nx, ny, prof) {
    const s = step / 2, W = nx * 2 + 2, H = ny * 2 + 2, R = prof.wide / s + 1.5, D = C.dist(t.L[p], x - s, y - s, s, W, H, R), h = new Float32Array(W * H), o = new Uint8Array(nx * ny * 4); if (D) for (let i = 0; i < h.length; i++) h[i] = Math.min(1, Math.max(0, D[i] * s / prof.wide)) * prof.depth;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let a = 0, b = 0, c = 0, k = 0; for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) { const q = (j * 2 + 1 + v) * W + i * 2 + 1 + u; a += (h[q + 1] - h[q - 1]) / (2 * s); b += (h[q + W] - h[q - W]) / (2 * s); c += h[q]; if (D) k += Math.min(1, Math.max(0, D[q] + 0.5)); } const q = (j * nx + i) * 4; o[q] = Math.max(0, Math.min(255, 128 + a / 4 * 63.5)); o[q + 1] = Math.max(0, Math.min(255, 128 + b / 4 * 63.5)); o[q + 2] = c / 4 / prof.depth * 255; o[q + 3] = k / 4 * 255; }
    return o;
  }
  return (m) => {
    if (m.op === 'open') { const t = C.open(m.text); T.set(m.key, t); return { pens: t.pens }; }
    if (m.op === 'close') { T.delete(m.key); return {}; }
    const t = T.get(m.key); if (!t) throw new Error('script: text not open');
    if (m.op === 'tile') return { out: m.list.map((p) => (m.half ? flat(C.dist(t.L[p], m.x, m.y, m.step, m.n, m.n, m.R), m.R, m.n) : C.field(t, p, m.x, m.y, m.step, m.n, m.n, m.R))) };
    if (m.op === 'far') {                                       // list: [pen, metres broader] per channel; packed 1, 2 or 4 to a texel, more than four on a second sheet
      if (m.prof) return { out: [relief(t, 0, m.x, m.y, m.step, m.nx, m.ny, m.prof)], ch: 4 };
      const n = m.list.length, ch = n > 2 ? 4 : n, d = Math.ceil(n / ch), o = new Uint8Array(m.nx * m.ny * ch * d); m.list.forEach(([p, g], i) => { const a = g ? C.wide(t, p, m.x, m.y, m.step, m.nx, m.ny, g) : C.cover(t, p, m.x, m.y, m.step, m.nx, m.ny), at = Math.floor(i / ch) * m.nx * m.ny * ch + (i % ch); for (let j = 0; j < a.length; j++) o[at + j * ch] = a[j]; }); return { out: [o], ch, depth: d };
    }
    throw new Error('script: unknown job');
  };
}
let one = null;
export function penThread() {
  if (one) return one; const wait = new Map(); let n = 0, w = null, here = null, line = Promise.resolve(); const sent = new Map();
  // two jobs at a time go over, the one with the highest rank() first (asked when its turn may come: what one looks at changes), the rest wait here; without a rank: 0, in the order they came
  const todo = [], next = () => { while (w && wait.size < 2 && todo.length) { let at = 0, r = -Infinity; todo.forEach((t, i) => { const v = t[2]?.() ?? 0; if (v > r) { r = v; at = i; } }); const [m, ok] = todo.splice(at, 1)[0]; wait.set(m.job, [m, ok]); w.postMessage(m); } };
  const local = (m) => (line = line.then(() => new Promise((ok, no) => setTimeout(() => { try { here ||= serve(core); ok(here(m)); } catch (e) { no(e); } }, 0)).catch((e) => ({ error: String(e) }))));
  const lost = () => { w = null; for (const m of sent.values()) local(m); const L = [...wait.values(), ...todo]; wait.clear(); todo.length = 0; for (const [m, ok] of L) local(m).then(ok); };   // the worker is gone: what was open is opened again here
  try {
    const url = URL.createObjectURL(new Blob([`const run = (${serve.toString()})(${core.toString()}); onmessage = (e) => { let r; try { r = run(e.data); } catch (x) { r = { error: String(x) }; } postMessage({ job: e.data.job, r }, r.out ? r.out.filter(Boolean).map((a) => a.buffer) : []); };`], { type: 'text/javascript' }));
    w = new Worker(url); URL.revokeObjectURL(url); w.onmessage = (e) => { const q = wait.get(e.data.job); wait.delete(e.data.job); next(); q?.[1](e.data.r); }; w.onerror = lost;
  } catch { w = null; }
  return (one = (m, rank) => { if (m.op === 'open') sent.set(m.key, m); if (m.op === 'close') sent.delete(m.key); if (!w) return local(m); return new Promise((ok) => { todo.push([{ ...m, job: ++n }, ok, rank]); next(); }); });
}
