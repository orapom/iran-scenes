// A spy between a renderer and WebGL2 (author's tool, never shipped): writes down each draw of a picture with everything that decides it: the program's text, every uniform's
// value, every attribute's numbers, the sheets bound. So the JavaScript side and the Rust side of /rust/ can be compared at the gate to the graphics card.
export function spy(gl) {
  const S = { draws: [], on: false, uploads: [], passes: 0 }, src = new Map(), prog = new Map(), buf = new Map(), vao = new Map(), tex = new Map(), loc = new Map(); let P = null, V = null, unit = 0, nBuf = 0, nTex = 0, fb = null; const bound = {}, units = {}, state = { cap: {}, blend: null, mask: true };
  const wrap = (k, before) => { const f = gl[k]; gl[k] = function (...a) { const r = f.apply(gl, a); before(a, r); return r; }; };
  const attrs = () => { if (!vao.has(V)) vao.set(V, { a: new Map(), index: null }); return vao.get(V); };
  wrap('shaderSource', ([s, t]) => src.set(s, t));
  wrap('attachShader', ([p, s]) => { if (!prog.has(p)) prog.set(p, { sh: [], u: new Map(), bind: {} }); prog.get(p).sh.push(src.get(s)); });
  wrap('bindAttribLocation', ([p, i, n]) => { prog.get(p).bind[n] = i; });
  wrap('useProgram', ([p]) => { P = p; });
  wrap('getUniformLocation', ([p, n], r) => { if (r) loc.set(r, [p, n]); });
  for (const k of ['1f', '2f', '3f', '4f', '1i', '2i', '3i', '4i', '1ui']) wrap('uniform' + k, ([l, ...v]) => { const q = loc.get(l); if (q) prog.get(q[0]).u.set(q[1], v); });
  for (const k of ['1fv', '2fv', '3fv', '4fv', '1iv', '2iv', '3iv', '4iv']) wrap('uniform' + k, ([l, v]) => { const q = loc.get(l); if (q) prog.get(q[0]).u.set(q[1], Array.from(v)); });
  for (const k of ['Matrix2fv', 'Matrix3fv', 'Matrix4fv']) wrap('uniform' + k, ([l, , v]) => { const q = loc.get(l); if (q) prog.get(q[0]).u.set(q[1], Array.from(v)); });
  wrap('createBuffer', (_, r) => buf.set(r, { id: nBuf++, data: null }));
  wrap('bindVertexArray', ([v]) => { V = v; });
  wrap('bindBuffer', ([t, b]) => { bound[t] = b; if (t === gl.ELEMENT_ARRAY_BUFFER) attrs().index = b; });
  const bytes = (d) => (d == null || typeof d === 'number' ? new Uint8Array(d || 0) : ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength).slice() : new Uint8Array(d).slice());
  wrap('bufferData', ([t, d]) => { const b = buf.get(bound[t]); if (b) b.data = bytes(d); });
  wrap('bufferSubData', ([t, o, d]) => { const b = buf.get(bound[t]); if (b) b.data.set(bytes(d), o); });
  wrap('enableVertexAttribArray', ([i]) => { const a = attrs().a; a.set(i, { ...(a.get(i) || {}), on: true }); });
  wrap('disableVertexAttribArray', ([i]) => { const a = attrs().a; a.set(i, { ...(a.get(i) || {}), on: false }); });
  wrap('vertexAttribPointer', ([i, size, type, norm, stride, off]) => { const a = attrs().a; a.set(i, { ...(a.get(i) || {}), size, type, norm, stride, off, b: bound[gl.ARRAY_BUFFER] }); });
  wrap('vertexAttribDivisor', ([i, d]) => { const a = attrs().a; a.set(i, { ...(a.get(i) || {}), div: d }); });
  wrap('activeTexture', ([u]) => { unit = u - gl.TEXTURE0; });
  wrap('createTexture', (_, r) => tex.set(r, { id: nTex++ }));
  wrap('bindTexture', ([, t]) => { units[unit] = t; });
  const sized = (w, h, d) => { const t = tex.get(units[unit]); if (t) { t.w = w; t.h = h; if (d) t.from = d; } };
  wrap('texStorage2D', ([, l, f, w, h]) => { sized(w, h); const t = tex.get(units[unit]); if (t) { t.levels = l; t.format = f; } });
  wrap('texImage2D', (a) => { if (a[1] === 0) a.length > 6 ? sized(a[3], a[4], a[8]) : sized(a[5].width, a[5].height, a[5]); });
  wrap('texSubImage2D', (a) => { const t = tex.get(units[unit]); if (t && a[1] === 0) t.from = a[a.length - 1]; });
  wrap('texParameteri', ([, k, v]) => { const t = tex.get(units[unit]); if (t) (t.par ||= {})[k] = v; });
  wrap('texParameterf', ([, k, v]) => { const t = tex.get(units[unit]); if (t) (t.par ||= {})[k] = v; });
  wrap('bindFramebuffer', ([, f]) => { fb = f; if (S.on) S.passes++; });
  wrap('enable', ([c]) => { state.cap[c] = true; }); wrap('disable', ([c]) => { state.cap[c] = false; }); wrap('depthMask', ([m]) => { state.mask = m; });
  wrap('blendFuncSeparate', ([...a]) => { state.blend = a; }); wrap('blendFunc', ([...a]) => { state.blend = a; }); wrap('cullFace', ([c]) => { state.cull = c; }); wrap('frontFace', ([c]) => { state.front = c; }); wrap('depthFunc', ([c]) => { state.depth = c; });
  const draw = (kind) => ([mode, ...r]) => {
    if (!S.on) return; const p = prog.get(P), v = attrs(), n = gl.getProgramParameter(P, gl.ACTIVE_ATTRIBUTES), A = {};
    for (let i = 0; i < n; i++) { const { name } = gl.getActiveAttrib(P, i), at = gl.getAttribLocation(P, name); if (at < 0) continue; const w = name === 'instanceMatrix' ? 4 : 1; for (let k = 0; k < w; k++) { const q = v.a.get(at + k); if (q?.on) A[name + (k ? k : '')] = { size: q.size, type: q.type, norm: q.norm, stride: q.stride, off: q.off, div: q.div || 0, buf: buf.get(q.b).id, data: buf.get(q.b).data }; } }
    const u = {}; const m = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); for (let i = 0; i < m; i++) { const f = gl.getActiveUniform(P, i), smp = f.type === gl.SAMPLER_2D || f.type === gl.SAMPLER_2D_SHADOW; const val = p.u.get(f.name) ?? p.u.get(f.name.replace(/\[0\]$/, '')) ?? null; u[f.name] = smp ? { tex: tex.get(units[val?.[0] ?? 0]) } : val; }
    S.draws.push({ kind, mode, args: r, vert: p.sh[0], frag: p.sh[1], shadow: fb !== null, attrs: A, index: /Elements/.test(kind) ? { id: buf.get(v.index).id, data: buf.get(v.index).data } : null, uniforms: u, state: { cull: !!state.cap[gl.CULL_FACE], face: state.cull, front: state.front, blend: !!state.cap[gl.BLEND], func: state.blend, depth: !!state.cap[gl.DEPTH_TEST], dfunc: state.depth, mask: state.mask, poly: !!state.cap[gl.POLYGON_OFFSET_FILL] } });
  };
  for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) wrap(k, draw(k));
  return S;
}
