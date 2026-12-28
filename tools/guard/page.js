// What tools/guard.mjs counts inside the page, beside the meter of src/numbers/meter.js (put before it by the tool as text; no imports). Counts, not seconds: window.__guard.
(() => {
  // the same dice every time: people, birds and stones that throw them stand alike in two runs
  let s = 0x2f6e2b1; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  Error.stackTraceLimit = 30;
  const born = new WeakMap(), all = { m: [], t: [] }, reads = new Map(); let late = false;
  globalThis.__born = (o, kind) => { born.set(o, new Error().stack); if (kind === 'Material') all.m.push(o); else if (kind === 'Texture') all.t.push(o); };   // (shapes are looked up from what is drawn)
  const pens = new WeakMap(); for (const C of [HTMLCanvasElement, OffscreenCanvas]) { const was = C.prototype.getContext; C.prototype.getContext = function (k, ...a) { if (k === '2d' && !pens.has(this)) pens.set(this, new Error().stack); return was.call(this, k, ...a); }; }   // (who draws on it: the texture is often made elsewhere, later)
  // The time each drawing took, only for tools/sheets.mjs (window.__timing): from one call to the next inside one task the time goes to the canvas that is drawn on (its loops over points stand between two calls);
  // a shape or a material made in between takes its own share away
  const took = new Map(), ends = new Map(), births = new Map(); let last = 0, beat = 0;   // (kept whole: this run ends with the page)
  const mark = (o) => { const t = performance.now(); if (o && last) { took.set(o, (took.get(o) || 0) + t - last); ends.set(o, ++beat); } if (!last) queueMicrotask(() => { last = 0; }); last = t; };
  if (window.__timing) { const begun = (f) => (typeof f !== 'function' ? f : function (...a) { mark(null); return f.apply(this, a); }), on = Object.getOwnPropertyDescriptor(MessagePort.prototype, 'onmessage');   // (what is reckoned before the first stroke counts too: from the task's beginning)
    for (const k of ['setTimeout', 'requestAnimationFrame', 'requestIdleCallback']) { const was = window[k]; window[k] = (f, ...a) => was.call(window, begun(f), ...a); } Object.defineProperty(MessagePort.prototype, 'onmessage', { ...on, set(f) { on.set.call(this, begun(f)); } });
    const then = Promise.prototype.then; Promise.prototype.then = function (a, b) { return then.call(this, begun(a), b); };
    for (const C of [CanvasRenderingContext2D, OffscreenCanvasRenderingContext2D]) for (const k of Object.getOwnPropertyNames(C.prototype)) { const d = Object.getOwnPropertyDescriptor(C.prototype, k); if (typeof d.value !== 'function') continue; C.prototype[k] = function (...a) { if (!last) mark(null); const r = d.value.apply(this, a); mark(this.canvas); return r; }; }
    const b = globalThis.__born; globalThis.__born = (o, kind) => { b(o, kind); if (kind === 'Texture') { births.set(o, ++beat); const w = last; queueMicrotask(() => { const i = o.image; if (i?.data && w && !took.has(i)) took.set(i, gap.get(o) || 0); }); gap.set(o, last ? performance.now() - last : 0); } mark(null); }; }
  const gap = new WeakMap(), g = WebGL2RenderingContext.prototype;
  const trial = (a) => a[2] === 1 && a[3] === 1 && a[4] === 0x8D99 && a[5] === 0x1405;   // one point of whole numbers: the card's one-time trial (speed() in src/fit/astc.js), not the scene's weight; its moment is chance
  // a buffer fetched after a fence behind its writing was seen to be passed: the answer lies ready, nobody waits (apart() in src/fit/astc.js, explore-near.js); how many fall into the walk depends on how busy the machine is
  let order = 0, passed = 0; const wrote = new WeakMap(), fences = new WeakMap(), HELD = { 0x88EB: 0x88ED, 0x8F36: 0x8F36, 0x8F37: 0x8F37 }, held = (gl, t) => (HELD[t] ? gl.getParameter(HELD[t]) : null), ready = (gl, t) => { const b = held(gl, t), n = b && wrote.get(b); return n !== undefined && n !== null && n < passed; };
  const after = (k, f) => { const was = g[k]; g[k] = function (...a) { const r = was.apply(this, a); f(this, a, r); return r; }; }, seen = (s) => { passed = Math.max(passed, fences.get(s) || 0); };
  after('readPixels', (gl, a) => { if (typeof a[6] === 'number') { const b = held(gl, 0x88EB); if (b) wrote.set(b, ++order); } }); after('copyBufferSubData', (gl, [, to]) => { const b = held(gl, to); if (b) wrote.set(b, ++order); });
  after('fenceSync', (gl, a, r) => { if (r) fences.set(r, ++order); }); after('getSyncParameter', (gl, [s, q], r) => { if (q === 0x9114 && r === 0x9119) seen(s); }); after('clientWaitSync', (gl, [s], r) => { if (r === 0x911A || r === 0x911C) seen(s); });
  for (const k of ['readPixels', 'getBufferSubData', 'finish']) { const was = g[k]; g[k] = function (...a) { if (late && !(k === 'readPixels' && (typeof a[6] === 'number' || trial(a))) && !(k === 'getBufferSubData' && ready(this, a[0]))) { const w = new Error().stack; reads.set(w, (reads.get(w) || 0) + 1); } return was.apply(this, a); }; }   // (into a buffer of the card: nobody waits)
  const G = window.__guard = { reads, watch(on) { late = on; if (on) reads.clear(); }, drawn: null };
  // every draw call of the scene with the shape and the surface it belongs to; `scene` null: into the shadow map
  G.hook = (view) => {
    const r = view.renderer; if (r.__guard) return; r.__guard = true; let deep = 0; const whole = r.render; r.render = function (...a) { deep++; try { return whole.apply(this, a); } finally { deep--; } }; const was = r.renderBufferDirect, I = r.info.render;
    r.renderBufferDirect = function (cam, scene, geo, mat, o, group) { const D = G.drawn, a = I.triangles, d = I.calls; was.call(this, cam, scene, geo, mat, o, group); if (!D) return; const n = I.triangles - a; if (scene === null) { D.shadow += n; return; }
      if (deep > 1) D.mirror += n;   // a drawing inside a drawing
      D.tris += n; D.draws += I.calls - d; let e = D.by.get(o); if (!e) D.by.set(o, e = { n: 0, geo, cam }); e.n += n; };
  };
  const frame = () => new Promise((f) => requestAnimationFrame(f)), wait = (ms) => new Promise((f) => setTimeout(f, ms));
  // one picture as it stands: the middle of `n` pictures by triangles
  G.look = async (n = 5) => { const L = []; for (let k = 0; k < n * 4 && L.length < n; k++) { const D = G.drawn = { tris: 0, draws: 0, shadow: 0, mirror: 0, by: new Map() }; await frame(); G.drawn = null; if (D.draws) L.push(D); } L.sort((a, b) => a.tris - b.tris); return L[L.length >> 1] || { tris: 0, draws: 0, shadow: 0, mirror: 0, by: new Map() }; };
  // until nothing more is on its way: parts, shaders, held-back things; at most `most` ms. false: it was still coming
  G.calm = async (view, most = 8000, rest = 1200) => { const N = window.__m.N, t0 = performance.now(); let last = t0, was = ''; while (performance.now() - t0 < most) { await wait(100); await frame(); const now = [N.linked, N.texN, N.bufN, view.pending?.().length || 0, view.fit?.hold?.held || 0, !!view.explore?.waiting].join(); if (now !== was) { was = now; last = performance.now(); } else if (performance.now() - last > rest) return true; } return false; };
  // the share of the picture a thing can fill, in points of the screen (its ball: never too small)
  const points = (view, o, cam) => { const b = o.boundingSphere || o.geometry?.boundingSphere, W = view.canvas.width, H = view.canvas.height; if (!b) return W * H; const c = b.center.clone().applyMatrix4(o.matrixWorld), k = o.matrixWorld.getMaxScaleOnAxis(), d = c.distanceTo(cam.position), R = b.radius * k; if (d <= R) return W * H; return Math.min(W * H, Math.PI * (R / d * cam.projectionMatrix.elements[5] * H / 2) ** 2); };
  G.told = (view, D) => [...D.by].map(([o, e]) => ({ name: o.name || o.parent?.name || o.type, from: born.get(e.geo), tris: e.n, points: Math.round(points(view, o, e.cam)) })).filter((x) => x.tris > 500);
  const imgs = new Map(); let imgN = 0;
  // canvases that never went to the card were for working on: their time belongs to the next sheet made after them
  G.settle = () => { const L = [...births].map(([t, n]) => [n, t.image]).filter((q) => q[1]).sort((a, b) => a[0] - b[0]), own = new Set(L.map((q) => q[1])); for (const [c, n] of ends) if (!own.has(c)) { const q = L.find((x) => x[0] > n); if (q) took.set(q[1], (took.get(q[1]) || 0) + took.get(c)); } };
  G.born = () => all.t.map((t) => { const i = t.image, w = i?.width || 0, h = i?.height || 0; return { name: t.name || '', image: imgs.get(i) ?? (imgs.set(i, ++imgN), imgN), from: pens.get(i) || born.get(t), w, h, one: t.format === 1028, ms: took.get(i), at: births.get(t), drawn: !!i && (i.getContext || i.data) && !t.isRenderTargetTexture && !t.isVideoTexture }; }).filter((t) => t.drawn && t.w * t.h >= 16384);
  G.early = new Set(); G.first = (view) => { for (const q of view.renderer.info.programs) G.early.add(q.id); };
  // every shader made so far, with the surfaces that use it and where those were born
  G.shaders = (view) => { const P = view.renderer.properties, by = new Map(), gl = view.renderer.getContext(); for (const m of all.m) { const ps = P.has(m) && P.get(m).programs; if (ps) for (const q of ps.values()) { let e = by.get(q.id); if (!e) by.set(q.id, e = []); e.push({ name: m.name || m.type, from: born.get(m) }); } }
    return view.renderer.info.programs.map((q) => ({ early: G.early.has(q.id), kind: q.name, text: gl.getAttachedShaders(q.program).map((h) => gl.getShaderSource(h)).join('\n').replace(/#define SHADER_NAME .*/g, ''), users: (by.get(q.id) || []).slice(0, 4) })); };
  G.sheets = (view) => { const P = view.renderer.properties, L = []; for (const t of all.t) { if (!P.has(t) || !P.get(t).__webglTexture) continue; const i = t.image, w = i?.width || 0, h = i?.height || 0; if (w * h < 65536) continue; L.push({ name: t.name || '', from: born.get(t), w, h, kept: typeof HTMLCanvasElement !== 'undefined' && (i instanceof HTMLCanvasElement || i instanceof OffscreenCanvas), mb: w * h * ({ 1028: 1, 1030: 2 }[t.format] || 4) * (t.generateMipmaps ? 4 / 3 : 1) / 1048576 }); } return L; };
})();
