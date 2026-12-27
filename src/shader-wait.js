// Is a shader ready? Many phones (Mali cards) have no KHR_parallel_shader_compile, the only way WebGL has to ask that without waiting: there three.js
// waits for each shader in the middle of a picture, and warm.js, first-shaders.js and fit.js's holdBack, which all ask first, could do nothing (25 Dec 2026:
// stops of 15 s and more on a real phone that no test on a computer showed). Here the question is answered another way, and given to three.js as if it were
// the extension: shaders are linked one after another, each followed by a fence; when the fence
// has been passed the driver has made the shader (in the browser's other process). No useProgram() to make sure: the browser asks for the link there and waits. Whatever is asked of one waits for all that was given to the card after it: so the next is begun only when the one
// before has been asked all there is to know (the browser keeps it); under the loading bar (`gl.__waits.all(true)`, first-shaders.js) all go at once and are asked at the end. Whoever needs one at once still gets it at once, by waiting, as before.
// Its texts too are given to the card only then (compileShader): till 27 Dec 2026 they went at once, 40 to 56 of them after a jump, and a reading from the card (a floor,
// a picture) waited 10 s behind them on a real phone although `calm()` had said that nothing was being made.
//   shaderWait(canvas)   before the renderer is made; where the extension is there nothing is changed
const WALK = 1200;   // ms between two shaders made ahead while somebody walks: each holds the card some 75 ms, and one after another halved the pictures for the first quarter of a minute
const PACE = typeof location === 'undefined' || new URLSearchParams(location.search).get('pace') !== '0';   // ?pace=0: without that rest, to compare on a phone (/phone/, src/numbers/pair.js)
const DONE = 0x91B1, NAME = 'KHR_parallel_shader_compile';
const NEEDS = ['useProgram', 'getProgramParameter', 'getProgramInfoLog', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'getAttribLocation', 'getAttachedShaders', 'getUniformBlockIndex', 'getActiveUniforms', 'getActiveUniformBlockName',
  'getActiveUniformBlockParameter', 'uniformBlockBinding', 'getUniform', 'validateProgram', 'detachShader', 'attachShader'];

export function shaderWait(canvas) {
  const get = canvas.getContext;
  canvas.getContext = function (...a) { const gl = get.apply(this, a); if (gl && !gl.__waits && typeof gl.fenceSync === 'function' && !gl.getExtension(NAME)) { gl.__waits = stand(gl); } return gl; };
}

function stand(gl) {
  const own = {}; for (const k of [...NEEDS, 'linkProgram', 'deleteProgram', 'getExtension', 'getSupportedExtensions', 'compileShader', 'deleteShader', 'shaderSource', 'getShaderParameter', 'getShaderInfoLog']) own[k] = gl[k];
  const queue = new Set(), making = new Map(), batch = new Set(), hasty = new Set(); let timer = 0, all = false, end = null, hurry = 0, hold = 0, began = 0, took = 0, over = -1e9, walks = false, asked = false;   // batch: given to the card together, one fence (end) behind them all
    // queue: asked for, not linked yet; making: linked, its fence not passed yet
  const texts = new Set(), parts = new WeakMap(), bin = new Set();   // shaders whose text the card has not got yet; those of each program; those to be deleted once it has
  const compile = (h) => { if (texts.delete(h)) own.compileShader.call(gl, h); if (bin.delete(h)) own.deleteShader.call(gl, h); };
  function link(p) {
    queue.delete(p); wanted.delete(p); first.delete(p); for (const h of parts.get(p) || []) compile(h); own.linkProgram.call(gl, p); if (all) { batch.add(p); return; }
    const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); if (f) { if (!making.size) began = performance.now(); making.set(p, f); }
  }
  const passed = (p) => { const f = making.get(p); if (!f) return true; if (!gl.isContextLost() && gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED) return false; gl.deleteSync(f); making.delete(p); if (!making.size) { over = performance.now(); took = over - began; } if (!all && !gl.isContextLost()) known(p); return true; };
  const wanted = new Set(), first = new Set(), rest = () => performance.now() < over + (walks && !asked && !wanted.size && !first.size ? WALK : Math.min(250, took));   // is the card still to have its time for the pictures?
  let last = -1e9, gap = 0;   // when somebody last asked for calm, and how long that took to come round
  const pause = () => Math.min(1500, Math.max(250, gap * 1.5));   // (one who comes round once in 300-600 ms, at 2-4 pictures a second, missed a quarter of a second each time, gave up after 3 s and read in the middle of a shader: 4 s in one stop, a real phone, 27 Dec 2026)
  const holds = () => performance.now() < Math.min(hold, over + pause());   // whoever reads has the card for a quarter of a second after each shader, then the next one is begun: asked again and again (the floors), the shaders came a third slower
  const known = (p) => { own.getProgramParameter.call(gl, p, gl.ACTIVE_UNIFORMS); };
  // the next ones are begun as those before are done, whether somebody asks or not
  function on() { timer = 0; for (const p of [...making.keys()]) passed(p); if (gl.isContextLost()) { queue.clear(); texts.clear(); bin.clear(); return; } for (const p of [...first, ...wanted].filter((q) => queue.has(q)).concat([...queue])) { if (!queue.has(p)) continue; if (!all && (making.size || holds() || !hurry && rest())) break; link(p); } if (queue.size) timer = setTimeout(on, 4); }
  function together() {
    if (!batch.size) return true; if (!end) { end = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); if (end) return false; }
    if (end && !gl.isContextLost() && gl.getSyncParameter(end, gl.SYNC_STATUS) !== gl.SIGNALED) return false; if (end) gl.deleteSync(end); end = null; batch.clear(); return true;
  }
  const ready = (p) => (batch.has(p) ? together() : !queue.has(p) && passed(p));
  gl.linkProgram = (p) => { if (making.has(p)) { gl.deleteSync(making.get(p)); making.delete(p); } queue.add(p); if (all) { if (end) { gl.deleteSync(end); end = null; } link(p); } else if (!making.size && !holds() && (hurry || !rest())) link(p); else timer ||= setTimeout(on, 4); };
  gl.deleteProgram = (p) => { queue.delete(p); wanted.delete(p); first.delete(p); batch.delete(p); if (making.has(p)) { gl.deleteSync(making.get(p)); making.delete(p); } own.deleteProgram.call(gl, p); for (const h of parts.get(p) || []) if (bin.delete(h)) { texts.delete(h); own.deleteShader.call(gl, h); } parts.delete(p); };
  for (const k of NEEDS) if (own[k] && k !== 'getProgramParameter') gl[k] = function (p, ...a) { if (queue.size && queue.has(p)) link(p); return own[k].call(gl, p, ...a); };
  { const was = gl.attachShader, off = gl.detachShader; gl.attachShader = (p, h) => { was.call(gl, p, h); if (!parts.has(p)) parts.set(p, new Set()); parts.get(p).add(h); }; gl.detachShader = (p, h) => { compile(h); off.call(gl, p, h); parts.get(p)?.delete(h); }; }
  gl.compileShader = (h) => { if (!h) return own.compileShader.call(gl, h); texts.add(h); };
  gl.deleteShader = (h) => { if (h && texts.has(h)) bin.add(h); else own.deleteShader.call(gl, h); };
  for (const k of ['shaderSource', 'getShaderParameter', 'getShaderInfoLog']) gl[k] = (h, ...a) => { if (texts.has(h)) compile(h); return own[k].call(gl, h, ...a); };
  gl.getProgramParameter = (p, k) => { if (k === DONE) return ready(p); if (queue.has(p)) link(p); return own.getProgramParameter.call(gl, p, k); };
  gl.getExtension = (n) => (n === NAME ? { COMPLETION_STATUS_KHR: DONE } : own.getExtension.call(gl, n));
  gl.getSupportedExtensions = () => { const l = own.getSupportedExtensions.call(gl); return l && [...l, NAME]; };
  return {
    hurry(b, who = 'warm') { if (b) hasty.add(who); else hasty.delete(who); hurry = hasty.size; },   // somebody waits for shaders: no pause between two of them. Otherwise the card gets as long for the pictures as the last shader took (no picture comes while one is linked)
    // each picture: does the visitor move (then what nobody waits for is made one in WALK ms, the rest as soon as they stand), and is a part waiting to be shown (warm.js)?
    walk(b) { walks = b && PACE; }, ask(b) { asked = b; },
    want(p, front) { if (queue.has(p)) (front ? first : wanted).add(p); },   // (front: of the place one is on the way to, engine.js, peek: before those too) something in the picture is left out until it has this one: before all others (fit.js, holdBack)
    // somebody wants to read from the card, which waits for all that is being linked: true once nothing is; no new one is begun for the next `ms` (longer while the answer is no:
    // where a picture takes more than 60 ms the next was begun before the asker came round again, and it never grew calm)
    calm(ms = 60) { for (const p of [...making.keys()]) passed(p); const c = !making.size && !batch.size, t = performance.now(), d = t - last; last = t; gap = d < 2000 ? Math.max(d, gap * 0.7) : 0; hold = t + (c ? ms : Math.max(ms, 400, gap * 1.5)); return c; },
    all(b) { all = b; if (b) for (const p of [...queue]) link(p); },
  };
}
