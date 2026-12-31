// Dear drawn sheets painted beside the page (31 Dec 2026). Some scenes draw their tiles with a few functions (`painter()` in imam-reza-shrine/paint.js: thousands of petals and joints a sheet, on a phone up to a second each, on the page's own thread).
// What such a drawing comes to, the orders to its canvas, is written down at home (tools/cook/painted.mjs): 30 to 100 KB a sheet instead of megabytes of picture. A phone fetches them, two or three workers paint them (the painter of
// /rust/, site/rust/sheets.wasm), and the canvas the scene has got meanwhile is filled before the first picture. The scene goes on as if it had drawn.
//   export const painter = given('painter', draw);                 in the scene: one line for the function that makes a sheet and one for the one that makes its slopes
//   export const normalCanvas = given('normals', slopes, 'ca');
// It answers only for the sheets written down, each known by the function's own arguments and how many times it was called with them; every other is drawn as ever. No file, an old one (tools/build.mjs compares the marks), a computer, ?painted=0: all are.
// If a painter fails after all, the page is opened once more and the scene draws for itself. ?painted=1: on any device.
import { isPhone } from './fit.js';
const FRESH = typeof __PAINTED__ === 'undefined' ? {} : __PAINTED__, ask = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('painted') : null;
const OFF = 'iran-scenes.draw', off = () => { try { return !!sessionStorage.getItem(OFF); } catch { return true; } };   // (a painter failed on this visit; without a place to note that, nothing is painted)
let S = null, times = new Map();   // S: { have: key -> [pack, its sheets], jobs, ... } of the scene being made
export const stat = { sheets: 0, filled: 0, ms: 0, page: 0, came: 0, done: 0 }; if (typeof window !== 'undefined') window.__painted = stat;

// ---- the scene's side
const none = () => ({ addColorStop() {}, setTransform() {}, data: new Uint8ClampedArray(4), width: 0 });
let dumb = null; const mute = () => { if (!dumb) { dumb = {}; for (const k of Object.getOwnPropertyNames(CanvasRenderingContext2D.prototype)) { const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, k); if (typeof d.value === 'function' && k !== 'constructor') dumb[k] = /^(create|measure|getIm)/.test(k) ? none : () => {}; } } return Object.create(dumb); };
const KEEP = /^(P|PY|M|X|Y|r|R|pick|data|bbox|path|rectPts|PAL|ca|cd)$/;   // what a caller measures and throws dice with; the rest of a painter only draws
export function given(kind, fn) {
  return function (...args) {
    const on = args[0]?.__sheet, key = `${kind} ${on ? `${on} ` : ''}${JSON.stringify(on ? args.slice(1) : args)}`, rec = globalThis.__paintRec; if (!S && !rec) return fn(...args);
    if (args[0]?.getContext && !on) return fn(...args); const n = times.get(key) || 0; times.set(key, n + 1); const name = `${key} ${n}`;
    if (rec) { rec.begin(name); const r = fn(...args); for (const k of ['ca', 'cd']) if (r[k]) r[k].__sheet = `${name} ${k}`; if (r.getContext) r.__sheet = name; rec.end(name, r, args[0]); return r; }
    const h = S.have.get(name); if (!h) return fn(...args);
    if (on) { const c = document.createElement('canvas'), [w, t] = S.sizes[h[0]][h[1]]; c.width = w; c.height = t; c.__sheet = name; wait(h, c); return c; }   // (slopes)
    const r = fn(...args), a = r.a, d = r.d; r.a = mute(); r.d = mute(); for (const k of Object.keys(r)) if (typeof r[k] === 'function' && !KEEP.test(k)) r[k] = () => {};
    r.ca.__sheet = `${name} ca`; r.cd.__sheet = `${name} cd`; wait(h, r.ca, a); wait([h[0], h[1] + 1], r.cd, d); return r;
  };
}
function wait([p, i], c, g) { stat.sheets++; const s = S, q = s.packs[p]; c.getContext = mute; (q.for ||= []).push([i, c, g]); want(s, p); }

// ---- the painters'
const HAND = `let E, ready; const mod = new Promise((f) => { ready = f; }); let last = Promise.resolve();
onmessage = ({ data: [k, b, want] }) => { if (k < 0) { const e = {}; for (const i of WebAssembly.Module.imports(b)) (e[i.module] ||= {})[i.name] = () => 0; WebAssembly.instantiate(b, e).then((x) => { E = x.exports; ready(); }); return; }
  last = last.then(async () => { try { await mod; const t = performance.now(); const at = E.room(b.length); new Uint8Array(E.memory.buffer, at, b.length).set(b); E.paint(); const out = [], pass = [];
    for (const i of want) { const p = E.painted_bare(i), w = E.width(), h = E.height(), x = await createImageBitmap(new ImageData(new Uint8ClampedArray(E.memory.buffer, p, w * h * 4).slice(), w, h)); out.push([i, x]); pass.push(x); } E.done(); postMessage([k, out, performance.now() - t], pass); } catch (x) { postMessage([k, null, String(x)]); } }); };`;
// (after this turn of the page: the slopes are asked for a moment after their sheet)
function want(s, p) { const q = s.packs[p]; if (!q.b || !q.for?.length || q.t) return; q.t = setTimeout(() => { q.t = 0; const now = q.for.filter((x) => !x.sent); if (!now.length || !s.hands.length) return; for (const x of now) x.sent = true; const h = s.hands.reduce((a, b) => (b.n < a.n ? b : a)); h.n++; h.w.postMessage([p, q.b, [...new Set(now.map((x) => x[0]))]]); }); }
function fill(s, h, [p, out, ms]) {
  h.n--; if (!out) return fail(s, ms); stat.ms += ms; const t = performance.now(), q = s.packs[p];
  for (const [i, bmp] of out) { for (const x of q.for) if (x[0] === i && x.sent && !x.full) { const [, c, g] = x; delete c.getContext; (g || c.getContext('2d')).drawImage(bmp, 0, 0); x.full = true; stat.filled++; } bmp.close(); } q.for = q.for.filter((x) => !x.full); stat.page += performance.now() - t; globalThis.__ld?.step?.(); look(s);
}
const open = (s) => s.packs.some((q) => q.for?.length);
function look(s) { if (s.wake && !open(s)) { s.wake(); s.wake = null; } }
function fail(s, why) { if (s.bad) return; console.warn('painted:', why); s.bad = why; s.wake?.(); s.wake = null; }

// as the page opens: the orders and the painter, on their way with the scene's scripts
let coming = null;
export function paintedEarly(id, opts) {
  const F = FRESH[id]; if (coming || ask === '0' || !F || off() || globalThis.__paintRec || (ask !== '1' && !isPhone(opts)) || typeof Worker === 'undefined' || typeof createImageBitmap === 'undefined' || navigator.connection?.saveData) return;
  const at = (f) => new URL(f, new URL('../', location.href)), s = { id, have: new Map(), sizes: [], packs: [], hands: [], bad: null, wake: null }; coming = { id, s, head: null };
  const mod = fetch(at('rust/sheets.wasm')).then((r) => { if (!r.ok) throw new Error(`the painter: ${r.status}`); return r.arrayBuffer(); }).then((b) => WebAssembly.compile(b)); mod.catch(() => {});
  coming.head = (async () => {
    const r = await fetch(at(`cooked/painted/${F.file}`)); if (!r.ok) throw new Error(`${id}: ${r.status}`); const rd = r.body.getReader(); let b = new Uint8Array(F.bytes), n = 0, head = 0, p = 0;
    // what has come is used at once: first the table, then each sheet's orders
    const more = async () => { const { done, value } = await rd.read(); if (done) return false; if (n + value.length > b.length) throw new Error(`${id}: longer than written down`); b.set(value, n); n += value.length; return true; };
    const u = () => new DataView(b.buffer).getUint32(0, true); while (n < 4 || n < (head ||= n >= 4 ? 4 + u() : 0) || !head) if (!await more()) throw new Error(`${id}: not whole`);
    const T = JSON.parse(new TextDecoder().decode(b.subarray(4, head))); s.sizes = T.packs.map((q) => q.size); s.packs = T.packs.map(() => ({})); for (const [k, v] of Object.entries(T.keys)) s.have.set(k, v);
    const cut = () => { while (p < T.packs.length && n >= head + T.packs[p].at + T.packs[p].len) { const q = T.packs[p]; s.packs[p].b = b.slice(head + q.at, head + q.at + q.len); want(s, p++); } };
    s.rest = (async () => { cut(); while (p < T.packs.length) { if (!await more()) throw new Error(`${id}: not whole`); cut(); } b = null; stat.came = Math.round(performance.now()); })().catch((e) => fail(s, e.message));
    const m = await mod, url = URL.createObjectURL(new Blob([HAND], { type: 'text/javascript' }));
    for (let i = 0, k = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 4) - 2)); i < k; i++) { const h = { w: new Worker(url), n: 0 }; h.w.onmessage = ({ data }) => fill(s, h, data); h.w.onerror = (e) => fail(s, e.message); h.w.postMessage([-1, m]); s.hands.push(h); } s.packs.forEach((q, i) => want(s, i));
    URL.revokeObjectURL(url); return s;
  })().catch((e) => { console.warn('painted:', e.message); return null; });
}
// before the scene is built: its table is there, or the code draws
const WAIT = 4000;
export async function paintedReady(id) { times = new Map(); S = null; if (coming?.id !== id || !coming.head || coming.used) return; coming.used = true; S = await Promise.race([coming.head, new Promise((f) => setTimeout(f, WAIT, null))]); }
// the scene is built: every canvas gets its sheet. (A painter failed: the page opens again and draws, for this visit; building the scene twice in one page would hang its lamps twice)
export async function paintedAll() {
  const s = S; S = null; if (!s) return; if (open(s) && !s.bad) await new Promise((f) => { s.wake = f; look(s); if (s.bad) f(); });
  for (const h of s.hands) h.w.terminate(); s.hands = []; for (const q of s.packs) q.b = null; stat.done = Math.round(performance.now());
  if (s.bad && open(s)) { let once = false; try { once = !sessionStorage.getItem(OFF); sessionStorage.setItem(OFF, '1'); } catch { /* no storage */ } if (once) { location.reload(); await new Promise(() => {}); } }
}
