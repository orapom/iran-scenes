// What a page asks of the device, counted as it goes: bytes of textures and buffers on the graphics card, shader programs, draws,
// triangles, frame times, the longest stops, script time and memory. Only for ?numbers=1 (src/pages/numbers.js) and the test tools: it wraps
// the calls of WebGL and must stand before the first context is made. It draws nothing and changes no picture.
const BYTES = { 0x8058: 4, 0x8C43: 4, 0x8051: 3, 0x8C41: 3, 0x8229: 1, 0x822B: 2, 0x822D: 2, 0x822F: 4, 0x822E: 4, 0x8230: 8, 0x881A: 8, 0x8814: 16, 0x8C3A: 4, 0x8059: 4, 0x8C3D: 4,
  0x81A5: 2, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x8CAD: 8, 0x1908: 4, 0x1907: 3, 0x1909: 1, 0x190A: 2, 0x1906: 1, 0x881B: 6, 0x8815: 12, 0x8D7C: 4, 0x8236: 4, 0x8D70: 16, 0x8D76: 8 };
const FACE = (t) => t >= 0x8515 && t <= 0x851A;
// bytes of a compressed block and its size in points
const BLOCK = (f) => (f >= 0x93B0 && f <= 0x93BD || f >= 0x93D0 && f <= 0x93DD ? [16, [[4, 4], [5, 4], [5, 5], [6, 5], [6, 6], [8, 5], [8, 6], [8, 8], [10, 5], [10, 6], [10, 8], [10, 10], [12, 10], [12, 12]][f & 15]]
  : [f === 0x9274 || f === 0x9275 || f === 0x83F0 || f === 0x83F1 || f === 0x8C4C || f === 0x8C4D ? 8 : 16, [4, 4]]);

export function meter() {
  const N = { tex: 0, texN: 0, buf: 0, bufN: 0, rb: 0, prog: 0, progMade: 0, draws: 0, tris: 0, sent: 0, lost: 0, heap: 0, heapMax: 0, texMax: 0, bufMax: 0, gl: 0, big: new Map() };
  const frames = [], long = [], gpu = []; let now = null;   // now: { t, js, draws, tris }
  const P = globalThis.WebGL2RenderingContext?.prototype; if (!P) return null;
  const size = new WeakMap(), bound = new WeakMap();
  const of = (gl) => { let b = bound.get(gl); if (!b) { bound.set(gl, b = { unit: 0, t: {}, b: {}, r: null, mine: new Set() }); N.gl++; } return b; };
  // where the time goes: each call of WebGL by kind (what a call waits for counts with it), and work that names itself (globalThis.__took(name, ms))
  const KIND = { compileShader: 'shader', linkProgram: 'shader', getProgramParameter: 'shader', getShaderParameter: 'shader', getProgramInfoLog: 'shader', getShaderInfoLog: 'shader', getActiveUniform: 'shader', getActiveAttrib: 'shader', getUniformLocation: 'shader', getAttribLocation: 'shader',
    texImage2D: 'upload', texSubImage2D: 'upload', texStorage2D: 'upload', texStorage3D: 'upload', compressedTexImage2D: 'upload', compressedTexSubImage2D: 'upload', bufferData: 'upload', bufferSubData: 'upload', generateMipmap: 'upload',
    readPixels: 'read', getBufferSubData: 'read', clientWaitSync: 'read', finish: 'read', getError: 'read', checkFramebufferStatus: 'read', drawElements: 'draw', drawArrays: 'draw', drawElementsInstanced: 'draw', drawArraysInstanced: 'draw' };
  const did = [], sums = {}; let slot = null;   // did: [start, kind or name, ms, named], what follows closely of one kind in one
  const took = (k, t, ms, named) => { sums[k] = (sums[k] || 0) + ms; if (ms < 0.05) return; if (slot && slot[1] === k && !named && t - slot[0] < 50) { slot[2] += ms; return; } const x = [t, k, ms, !!named]; did.push(x); if (!named) slot = x; };
  globalThis.__took = (name, ms) => took(name, performance.now() - ms, ms, true);
  for (const [name, k] of Object.entries(KIND)) { const was = P[name]; if (was) P[name] = function (...a) { const t = performance.now(), r = was.apply(this, a); took(k, t, performance.now() - t); return r; }; }
  // the n longest stops with what was done in each, most first
  function worst(n = 5, from = -1e9, to = Infinity) {
    const all = [...long.map((l) => [l.t, l.ms]), ...frames.map((f) => [f[0], f[1]])].filter((x) => x[1] > 100 && x[0] >= from && x[0] < to).sort((a, b) => b[1] - a[1]), out = [];
    for (const [t, ms] of all) { if (out.length === n) break; if (out.some((o) => t < o.t + o.ms && o.t < t + ms)) continue; const by = {}; for (const [a, k, m] of did) if (a >= t - 5 && a < t + ms) by[k] = (by[k] || 0) + m; out.push({ t, ms, by: Object.entries(by).filter((x) => x[1] > 20).sort((x, y) => y[1] - x[1]).slice(0, 4) }); }
    return out;
  }
  const wrap = (name, f) => { const was = P[name]; if (was) P[name] = function (...a) { const r = was.apply(this, a); f(this, a, r); return r; }; };
  const put = (o, part, bytes, kind) => { if (!o) return; let s = size.get(o); if (!s) { size.set(o, s = { kind, parts: new Map(), sum: 0 }); N[`${kind}N`] !== undefined && N[`${kind}N`]++; } const d = bytes - (s.parts.get(part) || 0); s.parts.set(part, bytes); s.sum += d; N[kind] += d; };
  const drop = (o) => { const s = o && size.get(o); if (!s) return; N[s.kind] -= s.sum; if (N[`${s.kind}N`] !== undefined) N[`${s.kind}N`]--; size.delete(o); };
  const texOf = (gl, target) => { const b = of(gl); return b.t[`${b.unit}/${FACE(target) ? 0x8513 : target}`]; };
  wrap('activeTexture', (gl, [u]) => { of(gl).unit = u; });
  wrap('bindTexture', (gl, [t, o]) => { const b = of(gl); b.t[`${b.unit}/${t}`] = o; });
  wrap('bindBuffer', (gl, [t, o]) => { of(gl).b[t] = o; });
  wrap('bindVertexArray', (gl) => { delete of(gl).b[0x8893]; });
  wrap('bindRenderbuffer', (gl, [, o]) => { of(gl).r = o; });
  const level = (w, h, d, l, k) => Math.max(1, w >> l) * Math.max(1, h >> l) * d * k;
  wrap('texStorage2D', (gl, [t, n, f, w, h]) => { let s = 0; for (let l = 0; l < n; l++) { if (BYTES[f]) s += level(w, h, 1, l, BYTES[f]); else { const [b, [x, y]] = BLOCK(f); s += Math.ceil(Math.max(1, w >> l) / x) * Math.ceil(Math.max(1, h >> l) / y) * b; } } put(texOf(gl, t), 'all', s * (t === 0x8513 ? 6 : 1), 'tex'); });
  wrap('texStorage3D', (gl, [t, n, f, w, h, d]) => { let s = 0; for (let l = 0; l < n; l++) s += level(w, h, d, l, BYTES[f] || 4); put(texOf(gl, t), 'all', s, 'tex'); });
  wrap('texImage2D', (gl, a) => {
    const [t, l, f] = a; let w = a[3], h = a[4], k = BYTES[f] || 4; if (a.length < 9) { const s = a[5]; w = s?.videoWidth || s?.naturalWidth || s?.width || 0; h = s?.videoHeight || s?.naturalHeight || s?.height || 0; }
    else if (f === 0x1908 && a[7] === 0x1406) k = 16;
    put(texOf(gl, t), `${t}/${l}`, w * h * k, 'tex'); N.sent += w * h * k;
  });
  wrap('texSubImage2D', (gl, a) => { const s = a.length < 9 ? a[6] : null; N.sent += (s ? (s.width || 0) * (s.height || 0) : a[4] * a[5]) * 4; });
  wrap('compressedTexImage2D', (gl, [t, l, , , , , d]) => { const n = d?.byteLength || 0; put(texOf(gl, t), `${t}/${l}`, n, 'tex'); N.sent += n; });
  wrap('generateMipmap', (gl, [t]) => { const o = texOf(gl, t), s = o && size.get(o); if (!s || s.parts.has('all')) return; let b = 0; for (const [k, v] of s.parts) if (k.endsWith('/0')) b += v; put(o, 'mips', b / 3, 'tex'); });
  wrap('bufferData', (gl, [t, d, , , len]) => { const n = typeof d === 'number' ? d : len ? len * (d.BYTES_PER_ELEMENT || 1) : d?.byteLength || 0; put(of(gl).b[t], 'all', n, 'buf'); if (typeof d !== 'number') N.sent += n; });
  wrap('bufferSubData', (gl, [, , d, , len]) => { N.sent += len ? len * (d.BYTES_PER_ELEMENT || 1) : d?.byteLength || 0; });
  wrap('renderbufferStorage', (gl, [, f, w, h]) => put(of(gl).r, 'all', w * h * (BYTES[f] || 4), 'rb'));
  wrap('renderbufferStorageMultisample', (gl, [, n, f, w, h]) => put(of(gl).r, 'all', w * h * (BYTES[f] || 4) * Math.max(1, n), 'rb'));
  wrap('deleteTexture', (gl, [o]) => drop(o)); wrap('deleteBuffer', (gl, [o]) => drop(o)); wrap('deleteRenderbuffer', (gl, [o]) => drop(o));
  wrap('createProgram', () => { N.prog++; N.progMade++; }); wrap('deleteProgram', (gl, [o]) => { if (o) N.prog--; if (o && linked.delete(o)) N.linked--; });
  const linked = new Set(); N.linked = 0; wrap('linkProgram', (gl, [o]) => { if (o && !linked.has(o)) { linked.add(o); N.linked++; } });   // those the card has really been given: the others only stand in the queue (shader-wait.js)
  const drawn = (mode, n, k) => { N.draws++; if (!(n * k < 1e9)) return; if (mode === 4) N.tris += n / 3 * k; else if (mode > 4) N.tris += (n - 2) * k; };
  wrap('drawElements', (gl, [m, n]) => drawn(m, n, 1)); wrap('drawArrays', (gl, [m, , n]) => drawn(m, n, 1));
  wrap('drawElementsInstanced', (gl, [m, n, , , k]) => drawn(m, n, k)); wrap('drawArraysInstanced', (gl, [m, , n, k]) => drawn(m, n, k));
  addEventListener('webglcontextlost', () => { N.lost++; }, true);
  // script time of a frame: all that runs in its animation callbacks
  const raf = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (f) => raf.call(globalThis, (t) => { const a = performance.now(); try { f(t); } finally { if (now) now.js += performance.now() - a; } });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) long.push({ t: e.startTime, ms: e.duration }); }).observe({ type: 'longtask', buffered: true }); } catch { /* no such thing here */ }
  raf.call(globalThis, function tick(t) {
    raf.call(globalThis, tick);
    if (now && !document.hidden) {
      // only a DRAWN picture counts: a turn of the clock in which nothing was drawn (one left out on purpose, src/engine.js) goes to the one that still stands on the screen. Till 28 Dec 2026 each counted as a picture of its own, and a trial that left some out looked
      // 69 % faster than it was. Nothing for a second: no picture is due (a place asleep, a loading page), then they stand for themselves
      const last = frames[frames.length - 1], d = t - now.t, n = N.draws - now.draws;
      if (!n && last && last[3] > 0 && last[5] < 1000 && Math.abs(last[0] + last[1] - now.t) < 2) { last[1] += d; last[2] += now.js; last[5] += d; } else frames.push([now.t, d, now.js, n, N.tris - now.tris, 0]);
    }
    now = document.hidden ? null : { t, js: 0, draws: N.draws, tris: N.tris };
    const h = performance.memory?.usedJSHeapSize || 0; N.heap = h; if (h > N.heapMax) N.heapMax = h; if (N.tex > N.texMax) N.texMax = N.tex; if (N.buf > N.bufMax) N.bufMax = N.buf;
  });
  // the graphics card's own time of whole pictures (nested ones, mirrors, count with the picture they belong to)
  function clock(renderer) {
    const gl = renderer.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext || renderer.__clocked) return !!ext; renderer.__clocked = true;
    const was = renderer.render, open = []; let deep = 0, n = 0;
    renderer.render = function (...a) {
      const q = !deep && n++ % 4 === 0 && open.length < 8 && !renderer.getRenderTarget() ? gl.createQuery() : null;   // (one picture in four)
      if (q) gl.beginQuery(ext.TIME_ELAPSED_EXT, q); deep++;
      try { return was.apply(this, a); } finally {
        deep--; if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); open.push([performance.now(), q]); }
        while (!deep && open.length && gl.getQueryParameter(open[0][1], gl.QUERY_RESULT_AVAILABLE)) { const [t, o] = open.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) gpu.push([t, gl.getQueryParameter(o, gl.QUERY_RESULT) / 1e6]); gl.deleteQuery(o); }
      }
    };
    return true;
  }
  const at = (a, q) => (a.length ? a[Math.min(a.length - 1, Math.floor(q * a.length))] : 0), up = (a) => a.sort((x, y) => x - y);
  // the numbers between two moments (performance.now)
  function between(a, b) {
    const f = frames.filter((x) => x[0] >= a && x[0] < b), ms = up(f.map((x) => x[1])), g = up(gpu.filter((x) => x[0] >= a && x[0] < b).map((x) => x[1])), sum = ms.reduce((s, x) => s + x, 0);
    return { s: (b - a) / 1000, frames: f.length, fps: sum ? f.length / sum * 1000 : 0, ms: at(ms, 0.5), p95: at(ms, 0.95), worst: at(ms, 1), over50: sum ? ms.filter((x) => x > 50).reduce((s, x) => s + x, 0) / sum : 0,
      js: at(up(f.map((x) => x[2])), 0.5), gpu: g.length ? at(g, 0.5) : null, draws: at(up(f.map((x) => x[3])), 0.5), tris: at(up(f.map((x) => x[4])), 0.5) };
  }
  // what came over the line, as the browser tells it (0 bytes: from its own store)
  const net = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) net.push([e.startTime, e.duration, e.transferSize || 0]); }).observe({ type: 'resource', buffered: true }); } catch { /* no such thing here */ }
  const fetched = (a, b) => { const l = net.filter((e) => e[0] >= a && e[0] < b); return { files: l.length, bytes: l.reduce((s, e) => s + e[2], 0) }; };
  // how long the page was at work between two moments: long tasks and work that named itself, each moment counted once
  function busy(a, b) {
    const l = [...long.map((e) => [e.t, e.t + e.ms]), ...did.map((e) => [e[0], e[0] + e[2]])].filter((e) => e[1] > a && e[0] < b).sort((x, y) => x[0] - y[0]); let sum = 0, end = a;
    for (const [x, y] of l) { const p = Math.max(x, end), q = Math.min(y, b); if (q > p) { sum += q - p; end = q; } } return sum;
  }
  // pictures in each whole second since the page was opened, from the second `from` on
  function seconds(from = 0) { const o = []; for (const [t, ms] of frames) { const k = Math.floor((t + ms) / 1000) - from; if (k >= 0) o[k] = (o[k] || 0) + 1; } return Array.from(o, (x) => x || 0); }
  return { N, frames, long, gpu, clock, between, worst, sums, fetched, busy, seconds };
}
