// The thin glue between place.wasm (rust/place/) and the page: WebGL2 calls passed on one by one (rust/place/src/gl.rs). No arithmetic of the place is done here.
export function glue(gl, mem, parts, { short = false } = {}) {
  const P = [null], L = [], B = [null], V = [null], T = new Map(), F = new Map(), dec = new TextDecoder(), str = (p, n) => dec.decode(new Uint8Array(mem().buffer, p, n)), f32 = (p, n) => new Float32Array(mem().buffer, p, n), i32 = (p, n) => new Int32Array(mem().buffer, p, n);
  const par = gl.getExtension('KHR_parallel_shader_compile'), md = gl.getExtension('WEBGL_multi_draw'), an = gl.getExtension('EXT_texture_filter_anisotropic'), most = an ? gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 0; gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
  const count = { sheets: 0, shapes: 0, shadow: 0 }, size = new Map(), UP = gl.TEXTURE15; let sh = null, mir = null;
  const weigh = (k, n) => { count.sheets += n - (size.get(k) || 0); size.set(k, n); };
  const params = (kind, p) => { for (const [n, v] of [[gl.TEXTURE_WRAP_S, p[0]], [gl.TEXTURE_WRAP_T, p[1]], [gl.TEXTURE_WRAP_R, p[2]], [gl.TEXTURE_MIN_FILTER, p[3]], [gl.TEXTURE_MAG_FILTER, p[4]]]) gl.texParameteri(kind, n, v); if (p[5] > 1 && most) gl.texParameterf(kind, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(p[5], most)); };
  const EL = { 6408: 4, 6407: 3, 33319: 2, 6403: 1, 36249: 4, 36248: 3, 33320: 2, 36244: 1 }, VIEW = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array, 5131: Uint16Array };
  // a sheet's picture, RGBA, as painted; in strips when told to (`rows` a call), its smaller levels at the end. Kept in the card's own shape (one or two colours only, where the scene asks for no more)
  const SMALL = { [gl.R8]: [gl.RED, 1], [gl.RG8]: [gl.RG, 2] };
  function* painted(k, w, h, ifmt, par, px, rows = h) {
    const t = gl.createTexture(), kind = gl.TEXTURE_2D, [f, n] = SMALL[ifmt] || [gl.RGBA, 4], lv = Math.floor(Math.log2(Math.max(w, h))) + 1; let q = px; if (n < 4) { q = new Uint8Array(w * h * n); for (let i = 0, j = 0; j < px.length; j += 4) for (let c = 0; c < n; c++) q[i++] = px[j + c]; }
    const on = () => { gl.activeTexture(UP); gl.bindTexture(kind, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); }; on(); params(kind, par); const mips = par[3] >= gl.NEAREST_MIPMAP_NEAREST; gl.texStorage2D(kind, mips ? lv : 1, ifmt, w, h);
    for (let y = 0; y < h; y += rows) { if (y) { yield; on(); } const m = Math.min(rows, h - y); gl.texSubImage2D(kind, 0, 0, y, w, m, f, gl.UNSIGNED_BYTE, q, y * w * n); }
    if (mips) { if (rows < h) { yield; on(); } gl.generateMipmap(kind); } gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); const old = T.get(k); if (old) gl.deleteTexture(old.t); T.set(k, { t, real: true }); weigh(k, w * h * n * (mips ? 4 / 3 : 1));
  }
  const empty = (k, w, h, ifmt, par) => { const t = gl.createTexture(); gl.activeTexture(UP); gl.bindTexture(gl.TEXTURE_2D, t); params(gl.TEXTURE_2D, par); gl.texStorage2D(gl.TEXTURE_2D, 1, ifmt, w, h); const old = T.get(k); if (old) gl.deleteTexture(old.t); T.set(k, { t, real: true }); return t; };
  const target = (key, make) => { let f = F.get(key); if (!f) { f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); make(); F.set(key, f); } else gl.bindFramebuffer(gl.FRAMEBUFFER, f); };
  const imports = {
    program(vp, vl, fp, fl, ap, al) { const p = gl.createProgram(); for (const [k, q, n] of [[gl.VERTEX_SHADER, vp, vl], [gl.FRAGMENT_SHADER, fp, fl]]) { const s = gl.createShader(k); gl.shaderSource(s, str(q, n)); gl.compileShader(s); gl.attachShader(p, s); } for (const l of str(ap, al).split('\n')) { const [n, i] = l.split(' '); if (n) gl.bindAttribLocation(p, +i, n); } gl.linkProgram(p); P.push(p); return P.length - 1; },
    program_ready: (p) => (par ? +gl.getProgramParameter(P[p], par.COMPLETION_STATUS_KHR) : 1), use_program(p) { gl.useProgram(P[p]); },
    uniform(p, n, l) { const u = gl.getUniformLocation(P[p], str(n, l)); if (!u) return -1; L.push(u); return L.length - 1; },
    put(l, kind, p, n) { const u = L[l], v = f32(p, n); switch (kind) { case 1: n === 1 ? gl.uniform1f(u, v[0]) : gl.uniform1fv(u, v); break; case 2: gl.uniform2fv(u, v); break; case 3: gl.uniform3fv(u, v); break; case 4: gl.uniform4fv(u, v); break; case 9: gl.uniformMatrix3fv(u, false, v); break; case 16: gl.uniformMatrix4fv(u, false, v); break; default: n === 1 ? gl.uniform1i(u, v[0]) : gl.uniform1iv(u, Int32Array.from(v)); } },
    buffer(part, at, n, index) { const b = gl.createBuffer(), k = index ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER; gl.bindBuffer(k, b); gl.bufferData(k, new Uint8Array(parts.get(part), at, n), gl.STATIC_DRAW); B.push(b); count.shapes += n; return B.length - 1; },
    vao() { const v = gl.createVertexArray(); gl.bindVertexArray(v); V.push(v); return V.length - 1; }, bind_vao(v) { gl.bindVertexArray(V[v]); }, bind_index(b) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B[b]); },
    attr(at, b, s, kind, each, stride, off) { gl.bindBuffer(gl.ARRAY_BUFFER, B[b]); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, s, [gl.FLOAT, gl.SHORT, gl.UNSIGNED_SHORT][kind], kind > 0, stride, off); if (each) gl.vertexAttribDivisor(at, each); },
    // numbers as a sheet (part >= 0), or an empty one to be drawn into
    sheet(k, w, h, d, ifmt, kind, levels, flags, par, f, ty, part, at, len) {
      if (ifmt === gl.RGBA) ifmt = gl.RGBA8;
      const t = gl.createTexture(), p = i32(par, 8).slice(), mips = p[3] >= gl.NEAREST_MIPMAP_NEAREST; gl.activeTexture(UP); gl.bindTexture(kind, t); params(kind, p); const full = Math.floor(Math.log2(Math.max(w, h))) + 1;
      if (kind === gl.TEXTURE_CUBE_MAP) { const n = mips ? (levels > 1 ? levels : full) : 1; gl.texStorage2D(kind, n, ifmt, w, h); if (n < full) gl.texParameteri(kind, gl.TEXTURE_MAX_LEVEL, n - 1); weigh(k, w * h * 48 * 4 / 3); }
      else { const D = part < 0 ? null : new VIEW[ty](parts.get(part), at, len / VIEW[ty].BYTES_PER_ELEMENT); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); if (d) { gl.texStorage3D(kind, 1, ifmt, w, h, d); if (D) gl.texSubImage3D(kind, 0, 0, 0, 0, w, h, d, f, ty, D); } else { gl.texStorage2D(kind, mips ? full : 1, ifmt, w, h); if (D) gl.texSubImage2D(kind, 0, 0, 0, w, h, f, ty, D); if (mips && D) gl.generateMipmap(kind); } gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); weigh(k, w * h * (d || 1) * EL[f] * VIEW[ty].BYTES_PER_ELEMENT * (mips ? 4 / 3 : 1)); }
      T.set(k, { t, kind, real: true });
    },
    bind(unit, k, kind, mean) {
      let q = T.get(k); gl.activeTexture(gl.TEXTURE0 + unit); if (!q) { const t = gl.createTexture(); gl.bindTexture(kind, t); const m = new Uint8Array(mem().buffer, mean, 4).slice(); if (kind === gl.TEXTURE_2D) gl.texImage2D(kind, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, m); T.set(k, q = { t, real: false }); if (kind === gl.TEXTURE_2D) gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, gl.NEAREST); }
      else gl.bindTexture(kind, q.t);
    },
    shadow(k, s) { s = Math.min(s, gl.getParameter(gl.MAX_TEXTURE_SIZE)); const t = empty(k, s, s, short ? gl.DEPTH_COMPONENT16 : gl.DEPTH_COMPONENT24, [gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE, gl.LINEAR, gl.LINEAR, 1]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); sh = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, sh); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); count.shadow = s * s * (short ? 2 : 4); return s; },
    mirror(k, w, h) { const t = empty(k, w, h, gl.RGBA16F, [gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE, gl.LINEAR, gl.LINEAR, 1]); mir ||= { f: gl.createFramebuffer(), d: gl.createRenderbuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, mir.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, mir.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, mir.d); weigh(k, w * h * 12); },
    into(what, k, face, level) { if (what === 0) gl.bindFramebuffer(gl.FRAMEBUFFER, null); else if (what === 1) gl.bindFramebuffer(gl.FRAMEBUFFER, sh); else if (what === 2) gl.bindFramebuffer(gl.FRAMEBUFFER, mir.f); else target(`${k},${face},${level}`, () => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, T.get(k).t, level)); },
    port(x, y, w, h) { gl.viewport(x, y, w, h); }, clear(color) { gl.depthMask(true); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.DEPTH_BUFFER_BIT | (color ? gl.COLOR_BUFFER_BIT : 0)); }, mips(k) { const q = T.get(k); gl.activeTexture(UP); gl.bindTexture(q.kind, q.t); gl.generateMipmap(q.kind); },
    drop(k) { const q = T.get(k); if (q) gl.deleteTexture(q.t); T.delete(k); weigh(k, 0); },
    plain(at, p) { gl.vertexAttrib4fv(at, f32(p, 4)); },
    say(p, n) { console.error('place.wasm:', str(p, n)); },
    state(p) { const s = i32(p, 14); s[0] ? gl.enable(gl.CULL_FACE) : gl.disable(gl.CULL_FACE); gl.frontFace(s[1] ? gl.CW : gl.CCW); gl.cullFace(s[2] ? gl.FRONT : gl.BACK); if (s[3]) { gl.enable(gl.BLEND); gl.blendFuncSeparate(s[4], s[5], s[6], s[7]); } else gl.disable(gl.BLEND); s[8] ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST); gl.depthFunc(s[9]); gl.depthMask(!!s[10]); gl.colorMask(!!s[11], !!s[11], !!s[11], !!s[11]); if (s[12] || s[13]) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(s[12], s[13]); } else gl.disable(gl.POLYGON_OFFSET_FILL); },
    draw(mode, n, ix, many) { const k = ix === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; ix ? (many ? gl.drawElementsInstanced(mode, n, k, 0, many) : gl.drawElements(mode, n, k, 0)) : many ? gl.drawArraysInstanced(mode, 0, n, many) : gl.drawArrays(mode, 0, n); },
    draw_multi(mode, n, off, c, ix) { md?.multiDrawElementsWEBGL(mode, i32(n, c), 0, ix === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, i32(off, c), 0, c); },
  };
  return { imports, painted, count };
}
