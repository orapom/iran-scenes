// The first picture's shaders asked for as the page opens (31 Dec 2026). A scene builds for seconds, on a phone for half a minute, and only then knows its shaders; the card has nothing to do meanwhile.
// So their texts are written down beforehand (tools/cook/shaders.mjs; <site>/cooked/shaders/<id>-<hash>.bin, some 60 KB) and given to the card at once. tools/build.mjs puts this file inline into every scene's page, before all else, with
// the scene's row of src/cooked/shaders.json as {{shaders}}.
//   - No second canvas: it is the scene's own that is made here (the engine takes it, `__ahead.take()`), and the shaders are made on it. When three.js then hands over a text that is here already, it gets the shader that is made or in the
//     making, under the name of its own (`p.__q`); nothing is made twice, nothing has to be found in the browser's cache, and no memory is held but that of the shaders themselves.
//   - A text that is not in the list is made as ever. One that nobody asked for until the scene stood is thrown away. A list written for other code is not handed out at all (tools/build.mjs).
//   - A card that can be asked whether a shader is ready gets them all, a few in each turn of the page. One that cannot (many phones: src/shader-wait.js) gets the next when the one before is through, so that whoever has to read from
//     the card waits for one of them at most.
// ?ahead=0: without it, to compare. `__ahead.stat`: how many were asked for, taken, met by nothing in the list, thrown away.
(function () {
  var BLIND = true;   // for cards that cannot be asked, too
  var row = window.__shaders, q = new URLSearchParams(location.search), P = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype;
  // (weather gives the surfaces other texts; a part alone, a trial of the light's ways: not what was written down)
  if (!row || !P || !window.DecompressionStream || q.get('ahead') === '0' || ['weather', 'clouds', 'part', 'sky', 'solo', 'parts'].some(function (k) { return q.has(k); }) || navigator.connection && navigator.connection.saveData) return;
  var phone = /^[01]$/.test(q.get('fit')) ? q.get('fit') === '1' : matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;   // (as src/fit.js)
  var era = Math.max(0, (row.eras || []).indexOf(q.get('era'))), mine = 1 << (era * 2 + (phone ? 0 : 1)); if (!(row.has & mine)) return;
  var cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, depth: true, stencil: false, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false });   // (three.js's own)
  if (!gl) return;
  var DONE = 0x91B1, can = !!gl.getExtension('KHR_parallel_shader_compile'), list = new Map(), queue = [], over = false, now = function () { return performance.now(); };
  if (!can && !BLIND && q.get('ahead') !== '1') return;
  ['EXT_color_buffer_float', 'WEBGL_clip_cull_distance', 'OES_texture_float_linear', 'EXT_color_buffer_half_float', 'WEBGL_render_shared_exponent', 'WEBGL_multi_draw', 'EXT_texture_filter_anisotropic'].forEach(function (n) { gl.getExtension(n); });   // (a text may name one)
  var S = { listed: 0, asked: 0, taken: 0, other: 0, left: 0, t0: now(), came: 0, last: 0 }, own = {}, text = new WeakMap(), held = new Set(), of = new WeakMap(), bind = new WeakMap();
  window.__ahead = { stat: S, blind: !can, take: function () { var c = cv; cv = null; return c && !gl.isContextLost() ? c : null; } };

  // what three.js asks the card as it starts, asked before the shaders are: one such question waits for all that the card was given before it (1.8 s here). They are the same as long as the canvas lives
  var facts = {}, ask = gl.getParameter; [34930, 35660, 3379, 34076, 34921, 36347, 36348, 36349, 36183, 32937, 35661, 7938, 7937, 7936, 34047, 34852].forEach(function (k) { facts[k] = ask.call(gl, k); }); while (gl.getError());
  gl.getParameter = function (k) { return k in facts ? facts[k] : ask.call(gl, k); };

  // ---- the list to the card
  function make(e) {   // e: { k, v, f, b, q, on }
    var p = e.q = own.createProgram.call(gl); [[gl.VERTEX_SHADER, e.v], [gl.FRAGMENT_SHADER, e.f]].forEach(function (x) { var h = own.createShader.call(gl, x[0]); own.shaderSource.call(gl, h, x[1]); own.compileShader.call(gl, h); own.attachShader.call(gl, p, h); own.deleteShader.call(gl, h); });
    e.b.forEach(function (b) { own.bindAttribLocation.call(gl, p, b[0], b[1]); }); own.linkProgram.call(gl, p); e.on = true; S.asked++; S.last = Math.round(now());
  }
  var fence = null, fly = [], WIDE = +q.get('wide') || 8;   // (all at once held the card's process for two seconds: the page waited there for its next picture and for the smallest answer)
  function turn() {
    if (over || gl.isContextLost()) return; var t = now();
    if (can) { fly = fly.filter(function (e) { return !own.getProgramParameter.call(gl, e.q, DONE); }); while (fly.length < WIDE && now() - t < 6) { var e = next(); if (!e) break; fly.push(e); } if (queue.length) soon(); return; }
    if (fence) { if (gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED) { soon(); return; } gl.deleteSync(fence); fence = null; }
    if (next()) { fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); soon(); }
  }
  // (a plain timer comes last of all while the scene is built: 2 at a time took 12 s)
  function soon() { if (window.scheduler && scheduler.postTask) scheduler.postTask(turn, { priority: 'user-blocking', delay: 4 }); else setTimeout(turn, 4); }
  function next() { while (queue.length) { var e = queue.shift(); if (!e.on && !e.gone) { make(e); return e; } } return null; }

  // ---- three.js's own calls. Its texts are held back until it links: found in the list, they never go to the card
  ['createProgram', 'createShader', 'shaderSource', 'compileShader', 'deleteShader', 'attachShader', 'bindAttribLocation', 'linkProgram', 'deleteProgram', 'getProgramParameter'].forEach(function (k) { own[k] = gl[k]; });
  var use = gl.useProgram; gl.useProgram = function (p) { use.call(gl, p && p.__q || p); };   // (at every change of surface: nothing more than this)
  ['getProgramParameter', 'getProgramInfoLog', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'getAttribLocation', 'getAttachedShaders', 'getUniformBlockIndex', 'getActiveUniforms', 'getActiveUniformBlockName',
    'getActiveUniformBlockParameter', 'uniformBlockBinding', 'getUniform', 'getUniformIndices', 'getFragDataLocation', 'validateProgram', 'isProgram', 'detachShader'].forEach(function (k) { var f = gl[k]; gl[k] = function (p, a, b) { p = p && p.__q || p; return arguments.length < 2 ? f.call(gl, p) : arguments.length < 3 ? f.call(gl, p, a) : f.call(gl, p, a, b); }; });
  function key(v, f, b) { return v.length + ',' + f.length + ',' + JSON.stringify(b || []); }
  var salt = q.get('salt'), plain = own.shaderSource; if (salt) own.shaderSource = function (h, t) { plain.call(this, h, t.replace(/\bpc_fragColor\b/g, 'pc_fragColor_' + salt.replace(/\W/g, ''))); };   // (a comparison on a phone, src/numbers/pair.js: each run makes its own)
  function send(h) { if (held.delete(h)) own.compileShader.call(gl, h); }
  gl.shaderSource = function (h, t) { if (!over) text.set(h, t); own.shaderSource.call(gl, h, t); };
  gl.compileShader = function (h) { if (over || !text.has(h)) return own.compileShader.call(gl, h); held.add(h); };
  gl.attachShader = function (p, h) { if (!over) { if (!of.has(p)) of.set(p, []); of.get(p).push(h); } own.attachShader.call(gl, p, h); };
  gl.bindAttribLocation = function (p, i, n) { if (!over) { if (!bind.has(p)) bind.set(p, []); bind.get(p).push([i, n]); } own.bindAttribLocation.call(gl, p, i, n); };
  gl.deleteShader = function (h) { send(h); own.deleteShader.call(gl, h); };
  ['getShaderParameter', 'getShaderInfoLog'].forEach(function (k) { var f = gl[k]; gl[k] = function (h, a) { if (held.has(h)) { if (k === 'getShaderInfoLog') return ''; send(h); } return arguments.length < 2 ? f.call(gl, h) : f.call(gl, h, a); }; });
  gl.linkProgram = function (p) {
    var L = of.get(p) || []; if (!over && L.length === 2) {
      var v = text.get(L[0]), f = text.get(L[1]), l = list.get(key(v, f, bind.get(p))) || [], e = l.find(function (x) { return !x.taken && x.v === v && x.f === f; });
      if (e) { e.taken = true; if (!e.on) make(e); p.__q = e.q; S.taken++; L.forEach(function (h) { held.delete(h); }); own.deleteProgram.call(gl, p); return; }
      S.other++;
    }
    L.forEach(send); own.linkProgram.call(gl, p);
  };
  gl.deleteProgram = function (p) { own.deleteProgram.call(gl, p && p.__q || p); };

  // ---- the list: { l: lines, t: texts (each a line's place, told from the one before), p: [vertex text, fragment text, which openings, names of places] }
  fetch(new URL('../cooked/shaders/' + row.file, location.href), { priority: 'high' }).then(function (r) { if (!r.ok) throw new Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).json(); }).then(function (J) {
    if (over) return; var T = [], tx = function (i) { if (T[i] == null) { var n = -1; T[i] = J.t[i].map(function (d) { n += d + 1; return J.l[n]; }).join('\n'); } return T[i]; };
    J.p.forEach(function (x) { if (!(x[2] & mine)) return; var e = { v: tx(x[0]), f: tx(x[1]), b: x[3] || [] }, k = key(e.v, e.f, e.b); if (!list.has(k)) list.set(k, []); list.get(k).push(e); queue.push(e); });
    S.listed = queue.length; S.came = Math.round(now()); turn();
  }).catch(function (e) { console.warn('shaders ahead:', e.message); });
  // the scene stands (or never came): what nobody took goes
  var t1 = setInterval(function () { var s = window.__ld && window.__ld.stage; if (s !== 'done' && !(window.__ld && window.__ld.failed) && now() < 180000) return; clearInterval(t1); setTimeout(end, 2000); }, 500);
  function end() { over = true; list.forEach(function (l) { l.forEach(function (e) { if (e.taken) return; e.gone = true; S.left++; if (e.q) own.deleteProgram.call(gl, e.q); }); }); list.clear(); queue = []; if (fence) { gl.deleteSync(fence); fence = null; } if (cv) { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv = null; } }
})();
