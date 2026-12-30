// The thin glue between hall.wasm (rust/) and the page: WebGL2 calls passed on one by one (rust/src/gl.rs), and the sheets, painted by workers that each run the same module.
// No arithmetic of the place is done here.
const LOC = { position: 0, normal: 1, uv: 2, color: 3, aEdge: 4, aTile: 5, aRho: 6, instanceMatrix: 8 };

export function glue(gl, mem, { short = false } = {}) {
  const P = [null], L = [], B = [null], V = [null], T = new Map(), dec = new TextDecoder(), str = (p, n) => dec.decode(new Uint8Array(mem().buffer, p, n)), u8 = (p, n) => new Uint8Array(mem().buffer, p, n), f32 = (p, n) => new Float32Array(mem().buffer, p, n);
  const par = gl.getExtension('KHR_parallel_shader_compile'), aniso = gl.getExtension('EXT_texture_filter_anisotropic'), most = aniso ? Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0; let fbo = null;
  const count = { bytes: 0, sheets: 0, shapes: 0 };
  // a picture on the card, with its smaller levels, as three.js makes it
  function texture(key, w, h, px, { srgb = true, tiled = false, format = srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, fmt = gl.RGBA, type = gl.UNSIGNED_BYTE, levels = Math.floor(Math.log2(Math.max(w, h))) + 1, soft = srgb } = {}) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); const wrap = tiled ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (soft && most) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, most);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texStorage2D(gl.TEXTURE_2D, levels, format, w, h); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, fmt, type, px); if (levels > 1) gl.generateMipmap(gl.TEXTURE_2D); T.set(key, t); count.sheets += w * h * 4 * (levels > 1 ? 4 / 3 : 1);
  }
  const imports = {
    program(vp, vl, fp, fl) {
      const p = gl.createProgram(); for (const [k, q, n] of [[gl.VERTEX_SHADER, vp, vl], [gl.FRAGMENT_SHADER, fp, fl]]) { const s = gl.createShader(k); gl.shaderSource(s, str(q, n)); gl.compileShader(s); gl.attachShader(p, s); }
      for (const [n, i] of Object.entries(LOC)) gl.bindAttribLocation(p, i, n); gl.linkProgram(p); P.push(p); return P.length - 1;
    },
    program_ready: (p) => (par ? +gl.getProgramParameter(P[p], par.COMPLETION_STATUS_KHR) : 1),
    uniform(p, n, l) { const u = gl.getUniformLocation(P[p], str(n, l)); if (!u) return -1; L.push(u); return L.length - 1; },
    use_program(p) { gl.useProgram(P[p]); },
    u1i(l, x) { gl.uniform1i(L[l], x); }, u1f(l, x) { gl.uniform1f(L[l], x); }, u2f(l, x, y) { gl.uniform2f(L[l], x, y); }, u3f(l, x, y, z) { gl.uniform3f(L[l], x, y, z); }, u4f(l, x, y, z, w) { gl.uniform4f(L[l], x, y, z, w); },
    u3fv(l, p, n) { gl.uniform3fv(L[l], f32(p, n * 3)); }, m3(l, p) { gl.uniformMatrix3fv(L[l], false, f32(p, 9)); }, m4(l, p) { gl.uniformMatrix4fv(L[l], false, f32(p, 16)); },
    buffer(index, p, n, changing) { const b = gl.createBuffer(), k = index ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER; gl.bindBuffer(k, b); gl.bufferData(k, u8(p, n), changing ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); B.push(b); count.shapes += n; return B.length - 1; },
    rebuffer(b, p, n) { gl.bindBuffer(gl.ARRAY_BUFFER, B[b]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, u8(p, n)); },
    vao() { const v = gl.createVertexArray(); gl.bindVertexArray(v); V.push(v); return V.length - 1; }, bind_vao(v) { gl.bindVertexArray(V[v]); },
    attr(at, b, size, each, stride, off) { gl.bindBuffer(gl.ARRAY_BUFFER, B[b]); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, off); if (each) gl.vertexAttribDivisor(at, each); },
    bind_texture(unit, key) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, T.get(key)); },
    table(p, w, h) { texture(-2, w, h, new Uint16Array(mem().buffer, p, w * h * 2).slice(), { format: gl.RG16F, fmt: gl.RG, type: gl.HALF_FLOAT, levels: 1, soft: false }); },
    shadow_target(size) {   // depth alone; compared as it is read
      size = Math.min(size, gl.getParameter(gl.MAX_TEXTURE_SIZE)); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.texStorage2D(gl.TEXTURE_2D, 1, short ? gl.DEPTH_COMPONENT16 : gl.DEPTH_COMPONENT24, size, size); T.set(-3, t); fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); count.shadow = size * size * (short ? 2 : 4); return size;
    },
    target(s, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, s ? fbo : null); gl.viewport(0, 0, w, h); },
    clear(r, g, b, color) { gl.clearColor(r, g, b, 1); gl.clear(gl.DEPTH_BUFFER_BIT | (color ? gl.COLOR_BUFFER_BIT : 0)); },
    state(cull, back, blend, write) { cull ? gl.enable(gl.CULL_FACE) : gl.disable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(back ? gl.CW : gl.CCW); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(!!write); if (!blend) gl.disable(gl.BLEND); else { gl.enable(gl.BLEND); blend === 1 ? gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA) : gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE); } },
    draw(first, n, index, many) { const k = index === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; index ? (many ? gl.drawElementsInstanced(gl.TRIANGLES, n, k, first, many) : gl.drawElements(gl.TRIANGLES, n, k, first)) : many ? gl.drawArraysInstanced(gl.TRIANGLES, first, n, many) : gl.drawArrays(gl.TRIANGLES, first, n); },
  };
  return { imports, texture, count };
}
// a module of the painters' own: nothing of WebGL behind it
export const nothing = (mod) => { const e = {}; for (const i of WebAssembly.Module.imports(mod)) (e[i.module] ||= {})[i.name] = () => 0; return e; };
