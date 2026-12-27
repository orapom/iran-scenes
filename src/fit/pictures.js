// The pictures of a scene kept once and small, on phones: a layer over the texture calls of one WebGL context. three.js goes on with its own
// handles; behind each stands the plain texture or, a little later, its ASTC twin (astc.js: a quarter of the bytes), and the canvas
// it was drawn on is emptied (a phone's memory is one: a canvas, its copy on the card and the page all come out of the same few gigabytes).
//   - only plain 8-bit textures filled from the page, larger than 256 x 256 points; pictures that are drawn into, or change again and again, stay as they are;
//   - what the blocks do not carry well stays as it is: each twin is compared with its picture on the card (FAIR);
//   - a canvas somebody asks for again (its context, its use as a picture) is drawn back from the card first, at the size it had;
//   - a texture that is written anew gets a plain one first; nothing in a scene has to know.
import { encoder } from './astc.js';
import { idle } from '../explore-near.js';

const T2D = 0x0DE1, KINDS = { 0x8058: false, 0x8C43: true, 0x8229: false, 0x822B: false };   // RGBA8, SRGB8_ALPHA8; R8, RG8: sheets of numbers whose scene says it reads no more than that (a canvas given back has only those channels)
const LEAST = 65537, CALM = 1200, REST = 4000, TIMES = 4;     // points; ms unchanged before it is made small, and before its canvas is emptied; changes after which it is left alone
const FAIR = [[96, 44], [176, 36], [Infinity, 32]], EXACT = 42, SMALL = 131072;   // decibels a twin of colours must come to, by the megabytes of pictures left as they were so far: strict while there is
   // room, so that a scene that is not heavy loses nothing (some shaders draw stains from a threshold on a colour); EXACT for small pictures (a soft glow drawn over half the sky).
   // Pictures of numbers (normals, masks, noise) are never made small: light and stains are worked out from them, enlarged at will, and no limit held everywhere (25 Dec 2026)
const STATE = ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'font', 'textAlign', 'textBaseline', 'direction', 'letterSpacing', 'globalAlpha', 'globalCompositeOperation', 'filter', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'shadowColor', 'shadowBlur', 'shadowOffsetX', 'shadowOffsetY'];
const DRAW = ['clearRect', 'fillRect', 'strokeRect', 'fill', 'stroke', 'fillText', 'strokeText', 'drawImage', 'putImageData', 'getImageData', 'save', 'translate', 'scale', 'rotate', 'transform', 'setTransform', 'resetTransform', 'clip'];

export function pictures(renderer, { free = true } = {}) {
  const gl = renderer.getContext(), proto = {}, own = (n) => (proto[n] ??= gl[n]), G = { call: (n, ...a) => own(n).apply(gl, a) };
  for (const n of ['activeTexture', 'bindTexture', 'texParameteri', 'texParameterf', 'texStorage2D', 'texSubImage2D', 'texImage2D', 'generateMipmap', 'deleteTexture', 'framebufferTexture2D', 'pixelStorei', 'isTexture']) own(n);
  const E = encoder(gl, G); if (!E) return null;
  const all = new Set(), stat = { small: 0, was: 0, now: 0, freed: 0, back: 0, unfair: 0 }, bound = []; let unit = 0, spent = 0, flip = false, pre = false, dead = false;
  const rec = (o) => (o.__fit ??= { o, real: null, params: new Map(), changes: 0, at: 0 }), cur = (t) => (t === T2D ? bound[unit]?.__fit : null);

  // (hundreds of times a picture: called straight, without lists of arguments)
  const active = own('activeTexture'), bind = own('bindTexture'), T0 = gl.TEXTURE0;
  gl.activeTexture = (u) => { unit = u - T0; active.call(gl, u); };
  gl.bindTexture = (t, o) => { if (t === T2D) bound[unit] = o; const R = o ? o.__fit : undefined; bind.call(gl, t, R !== undefined && R.real ? R.real : o); };
  gl.pixelStorei = (k, v) => { if (k === gl.UNPACK_FLIP_Y_WEBGL) flip = !!v; else if (k === gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL) pre = !!v; G.call('pixelStorei', k, v); };
  for (const n of ['texParameteri', 'texParameterf']) gl[n] = (t, k, v) => { if (t === T2D && bound[unit]) rec(bound[unit]).params.set(k, [n, v]); G.call(n, t, k, v); };
  gl.texStorage2D = (t, n, f, w, h) => { const o = t === T2D && bound[unit]; if (o && f in KINDS && w * h >= LEAST) Object.assign(rec(o), { w, h, n: Math.floor(n), f, srgb: KINDS[f] }); G.call('texStorage2D', t, n, f, w, h); };
  gl.texSubImage2D = (...a) => {
    const R = cur(a[0]), s = a.length < 9 ? a[6] : null; if (s?.__fit) fill(s);
    if (R?.w) { const whole = !a[1] && !a[2] && !a[3] && (s ? s.width >= R.w && s.height >= R.h : a[4] === R.w && a[5] === R.h); if (R.small) plain(R, whole);
      R.changes++; R.at = performance.now(); R.half ||= !whole && !a[1]; R.src = whole && s instanceof HTMLCanvasElement ? s : whole ? null : R.src; R.flip = flip; R.pre = pre; if (R.changes <= TIMES && !R.target) all.add(R); else all.delete(R); }
    const t = performance.now(); G.call('texSubImage2D', ...a); spent += performance.now() - t;
  };
  gl.texImage2D = (...a) => { const s = a.length < 9 ? a[5] : null; if (s?.__fit) fill(s); G.call('texImage2D', ...a); };
  gl.framebufferTexture2D = (f, a, t, o, l) => { const R = o?.__fit; if (R) { if (R.small) plain(R, false); R.target = true; all.delete(R); } G.call('framebufferTexture2D', f, a, t, o, l); };
  gl.isTexture = (o) => G.call('isTexture', o?.__fit?.real || o);
  gl.deleteTexture = (o) => {
    const R = o?.__fit; if (!R) { G.call('deleteTexture', o); return; } all.delete(R); R.gone = true; for (let i = bound.length; i--;) if (bound[i] === o) bound[i] = null;
    if (R.held) return;   // (its emptied canvas may still be asked for: held until that is gone too)
    G.call('deleteTexture', R.real || o); R.real = null;
  };

  // all that a detour on the card disturbs, put back (seldom: when a small one is written anew, or a canvas asked for in the middle of a frame)
  function detour(f) {
    const g = (k) => gl.getParameter(k), was = { p: g(gl.CURRENT_PROGRAM), v: g(gl.VERTEX_ARRAY_BINDING), d: g(gl.DRAW_FRAMEBUFFER_BINDING), r: g(gl.READ_FRAMEBUFFER_BINDING), view: g(gl.VIEWPORT), mask: g(gl.COLOR_WRITEMASK), pack: g(gl.PIXEL_PACK_BUFFER_BINDING), un: g(gl.PIXEL_UNPACK_BUFFER_BINDING) };
    const caps = [gl.BLEND, gl.CULL_FACE, gl.DEPTH_TEST, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.POLYGON_OFFSET_FILL, gl.SAMPLE_ALPHA_TO_COVERAGE, gl.RASTERIZER_DISCARD].map((c) => [c, gl.isEnabled(c)]);
    const keep = [gl.PACK_ROW_LENGTH, gl.PACK_SKIP_PIXELS, gl.PACK_SKIP_ROWS, gl.UNPACK_ROW_LENGTH, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS, gl.UNPACK_IMAGE_HEIGHT, gl.UNPACK_SKIP_IMAGES, gl.UNPACK_ALIGNMENT].map((k) => [k, g(k)]), f0 = flip, p0 = pre;
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
    try { return f(); } finally {
      gl.useProgram(was.p); gl.bindVertexArray(was.v); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, was.d); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was.r); gl.viewport(...was.view); gl.colorMask(...was.mask); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, was.pack); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, was.un);
      for (const [c, on] of caps) on ? gl.enable(c) : gl.disable(c); for (const [k, v] of keep) G.call('pixelStorei', k, v); G.call('pixelStorei', gl.UNPACK_FLIP_Y_WEBGL, f0); G.call('pixelStorei', gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, p0); rebind();
    }
  }
  const rebind = () => { for (const u of [0, 1]) { G.call('activeTexture', gl.TEXTURE0 + u); G.call('bindTexture', T2D, bound[u]?.__fit?.real || bound[u] || null); } G.call('activeTexture', gl.TEXTURE0 + unit); };
  const settle = (R) => { for (const [k, [n, v]] of R.params) G.call(n, T2D, k, v); };

  // a plain texture again behind the handle (its points drawn back, unless all of it is about to be written), bound where the handle is
  function plain(R, whole) {
    const px = whole ? null : detour(() => Array.from({ length: R.n }, (_, l) => E.read(R.real, Math.max(1, R.w >> l), Math.max(1, R.h >> l), R.srgb, l)));
    const t = gl.createTexture(), old = R.real; G.call('bindTexture', T2D, t); G.call('texStorage2D', T2D, R.n, R.f, R.w, R.h); settle(R);
    if (px) detour(() => { gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); G.call('activeTexture', gl.TEXTURE0); G.call('bindTexture', T2D, t); for (const k of [gl.UNPACK_ROW_LENGTH, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS]) G.call('pixelStorei', k, 0); G.call('pixelStorei', gl.UNPACK_FLIP_Y_WEBGL, false); G.call('pixelStorei', gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); px.forEach((p, l) => p && G.call('texSubImage2D', T2D, l, 0, 0, Math.max(1, R.w >> l), Math.max(1, R.h >> l), gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(p.buffer))); });
    if (R.held) { const c = R.held.deref(); R.real = old; if (c?.__fit) fill(c); R.held = null; }
    R.real = t; if (R.small) { stat.now -= R.small; stat.was -= R.w * R.h * 4 * (R.n > 1 ? 4 / 3 : 1); stat.small--; R.small = 0; } G.call('deleteTexture', old);
    for (let i = bound.length; i--;) if (bound[i] === R.o && i !== unit) { G.call('activeTexture', gl.TEXTURE0 + i); G.call('bindTexture', T2D, t); } G.call('activeTexture', gl.TEXTURE0 + unit); if (bound[unit] === R.o) G.call('bindTexture', T2D, t);
  }

  // ---- the canvases
  const gone = new FinalizationRegistry((R) => { R.held = null; if (R.gone && !dead) { G.call('deleteTexture', R.real || R.o); R.real = null; } });
  const users = new WeakMap(); let busy = false;   // canvas -> its 2D context, noted when it is emptied
  function empty(c, R) {
    const w = c.width, h = c.height; if (c.__fit || w !== R.w || h !== R.h) return; const x = c.getContext('2d'); if (!x) return;
    const st = {}; for (const k of STATE) st[k] = x[k]; const m = x.getTransform(), dash = x.getLineDash();
    c.width = c.height = 0; users.set(c, x); c.__fit = { R, w, h, st, m, dash }; R.held = new WeakRef(c); gone.register(c, R); stat.freed += w * h * 4;
    Object.defineProperties(c, { width: { configurable: true, get: () => w, set(v) { unmark(c); c.width = v; c.height = h; } }, height: { configurable: true, get: () => h, set(v) { unmark(c); c.width = w; c.height = v; } } });
    for (const n of ['getContext', 'toDataURL', 'toBlob', 'transferControlToOffscreen', 'captureStream']) c[n] = function (...a) { fill(c); return c[n](...a); };
    for (const n of DRAW) x[n] = function (...a) { fill(c); return x[n](...a); };
  }
  function unmark(c) { const F = c.__fit, x = users.get(c); delete c.__fit; delete c.width; delete c.height; for (const n of ['getContext', 'toDataURL', 'toBlob', 'transferControlToOffscreen', 'captureStream']) delete c[n]; for (const n of DRAW) delete x[n]; gone.unregister(c); F.R.held = null; stat.freed -= F.w * F.h * 4; return F; }
  function fill(c) {
    if (busy) return; busy = true;
    try {
      const F = unmark(c), { R, w, h } = F, x = users.get(c), px = dead ? null : detour(() => E.read(R.real || R.o, w, h, R.srgb)); c.width = w; c.height = h; stat.back++; R.keep = true;
      if (px) {
        if (R.pre) for (let i = 0; i < px.length; i += 4) { const a = px[i + 3] / 255; if (a > 0 && a < 1) { px[i] /= a; px[i + 1] /= a; px[i + 2] /= a; } }
        if (R.flip) { const n = w * 4, row = new Uint8ClampedArray(n); for (let y = 0; y < h >> 1; y++) { const a = y * n, b = (h - 1 - y) * n; row.set(px.subarray(a, a + n)); px.copyWithin(a, b, b + n); px.set(row, b); } }
        x.putImageData(new ImageData(px, w, h), 0, 0);
      }
      for (const k of STATE) if (F.st[k] !== undefined) x[k] = F.st[k]; x.setTransform(F.m); x.setLineDash(F.dash);
      if (R.gone) { G.call('deleteTexture', R.real || R.o); R.real = null; }
    } finally { busy = false; }
  }
  // an emptied canvas drawn onto another one
  const X = CanvasRenderingContext2D.prototype, off = [];
  for (const P of [X, globalThis.OffscreenCanvasRenderingContext2D?.prototype]) if (P) for (const n of ['drawImage', 'createPattern']) { const was = P[n]; P[n] = function (s, ...a) { if (s?.__fit) fill(s); return was.call(this, s, ...a); }; off.push(() => { P[n] = was; }); }
  { const was = globalThis.createImageBitmap; globalThis.createImageBitmap = function (s, ...a) { if (s?.__fit) fill(s); return was.call(this, s, ...a); }; off.push(() => { globalThis.createImageBitmap = was; }); }

  // ---- a little each frame, between two pictures
  let job = null, reading = null, got = null; const MANY = 8, asks = [];   // the one being made; twins made and being compared
  const next = (now) => { for (const q of all) { if (now - q.at < CALM * (q.changes > 1 ? 2 : 1)) continue; all.delete(q); if (q.half && q.changes > 1) continue; return q; } return null; };
  const spoilt = (j) => (j.R.gone || j.R.at !== j.at || j.R.target) && (j.it.return(), j.twin && G.call('deleteTexture', j.twin), true);
  const settled = (R, now) => { if (free && R.src && !R.keep) wait.push([R, now]); R.src2 = R.src; R.src = null; };   // its canvas can go soon
  function take({ R, twin }, db, now) {
    settled(R, now); const was = R.w * R.h * 4 * (R.n > 1 ? 4 / 3 : 1);
    if (db < (R.w * R.h > SMALL ? FAIR.find(([mb]) => stat.unfair < mb * 1048576)[1] : EXACT)) { G.call('deleteTexture', twin); stat.unfair += was; return; }
    G.call('activeTexture', gl.TEXTURE0); G.call('bindTexture', T2D, twin); settle(R); const old = R.real || R.o; R.real = twin; G.call('deleteTexture', old);
    let b = 0; for (let l = 0; l < R.n; l++) b += Math.ceil(Math.max(1, R.w >> l) / 4) * Math.ceil(Math.max(1, R.h >> l) / 4) * 16; R.small = b; stat.small++; stat.now += b; stat.was += was;
  }
  let pace = 0, tried = 0; const SHARE = 6;   // ms of the card's time in one picture; pace: points in that time, tried out on this very card once,
     // when no shader is being made (12.6 s in one stop on a real phone, 27 Dec 2026: the answer waits for all of them)
  function step(points = 0) {
    if (dead || !all.size && !job && !asks.length && !reading && !got || !E.ready()) return false; let did = false; if (!pace) { if (gl.__waits && !gl.__waits.calm() && (tried ||= performance.now()) + 20000 > performance.now()) return false; did = true; pace = Math.max(65536, Math.min(1.5e6, E.speed() * SHARE)); stat.pace = Math.round(pace); }
    const now = performance.now(); let left = points || pace;   // (did: the state of the card is put right below)
    // the answers are read some together, in a moment when the card has nothing else to do: one by one, each behind a picture just handed over, they were 9.7 s of a visit in 100 to 250 ms stops, most of them in its first minute (Imam Reza, a real phone, 27 Dec 2026)
    if (!reading && asks.length && (asks.length === MANY || now - asks[0].asked > 1500) && asks.every((j) => j.ask.there())) reading = idle(renderer, () => { got = asks.splice(0).map((j) => [j, j.ask()]); return true; });
    if (reading && reading.next().done) reading = null;
    if (got) { const L = got; got = null; for (const [j, db] of L) if (!spoilt(j)) take(j, db, now); did = true; }
    while (left > 0 && asks.length < MANY && !reading) {
      if (!job) { const R = next(now); if (!R) break; if (!R.srgb) { settled(R, now); continue; } job = { R, at: R.at, it: E.encode(R.real || R.o, R.w, R.h, R.n, R.srgb, () => pace) }; }
      if (spoilt(job)) { job = null; did = true; continue; }
      const s = job.it.next(); did = true; if (!s.done) { left -= Math.max(s.value, 20000); continue; }
      const { R } = job; job.twin = s.value; job.ask = E.apart(R.real || R.o, s.value, R.w, R.h, R.n, R.srgb); job.asked = now; asks.push(job); job = null;
    }
    if (did) { bound.length = 0; renderer.resetState(); }
    return did;
  }
  const wait = [];
  function tidy() { const now = performance.now(); for (let n = 0; wait.length && now - wait[0][1] > REST && n < 4; n++) { const [R] = wait.shift(), c = R.src2; R.src2 = null; if (R.gone || R.keep || !c) continue; empty(c, R); } }
  return { step, tidy, spent: () => spent, fresh() { spent = 0; }, stat, E, G, all, fill, dispose() { dead = true; reading?.return(); for (const f of off) f(); } };
}
