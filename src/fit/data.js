// Large pictures of numbers (half floats: relief heights, baked light) are on the graphics card once they have been drawn with, and the page keeps its copy
// for ever: 30 to 40 MB each. On phones that copy is let go, and read back from the card, to the last bit, when somebody asks for it.
import { DataUtils, HalfFloatType, RGFormat, RedFormat, RGBAFormat } from 'three';
const LEAST = 1 << 20, REST = 4000, PER = { [RedFormat]: 1, [RGFormat]: 2, [RGBAFormat]: 4 };   // bytes, all levels together; ms after it was seen on the card

export function numbers(renderer, scene) {
  const gl = renderer.getContext(), P = renderer.properties, seen = new WeakMap(), stat = { freed: 0, back: 0 }; let dead = false, list = [], i = 0, next = 0;
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return { step() {}, stat, dispose() {} };
  function read(tex, w, h, level, per) {   // (waits for the card)
    const fb = gl.createFramebuffer(), was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), pack = gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING), px = new Float32Array(w * h * 4), out = new Uint16Array(w * h * per);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, level); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    const ok = gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; if (ok) gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, px);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pack); gl.deleteFramebuffer(fb); if (!ok) return null;
    for (let q = 0; q < w * h; q++) for (let c = 0; c < per; c++) out[q * per + c] = DataUtils.toHalfFloat(px[q * 4 + c]); return out;
  }
  function free(t) {
    const tex = P.get(t).__webglTexture, { version } = t, per = PER[t.format], levels = t.mipmaps?.length ? t.mipmaps : [t.image], again = t.mipmaps?.length && t.mipmaps[0].data === t.image.data;
    // the card must give back exactly what it was given: tried on the smallest level (none is let go otherwise)
    const l = levels.length - 1, s = levels[l], got = s.width * s.height <= 65536 ? read(tex, s.width, s.height, l, per) : null; if (s.width * s.height <= 65536 && !(got && got.every((v, k) => v === s.data[k]))) return;
    levels.forEach((o, k) => {
      const { width: w, height: h } = o, n = o.data.byteLength; stat.freed += n; let v = null;
      const d = { configurable: true, enumerable: true, get() { if (!v) { v = (!dead && t.version === version && read(tex, w, h, k, per)) || new Uint16Array(w * h * per); stat.freed -= n; stat.back++; } return v; }, set(x) { Object.defineProperty(o, 'data', { value: x, writable: true, configurable: true, enumerable: true }); } };
      Object.defineProperty(o, 'data', d); if (again && !k) Object.defineProperty(t.image, 'data', d);
    });
  }
  const fits = (t) => {
    if (!t?.isDataTexture || t.type !== HalfFloatType || !(t.format in PER) || t.isRenderTargetTexture || !t.image || t.flipY || t.layerUpdates?.size) return false;
    if (P.get(t).__version !== t.version || Object.getOwnPropertyDescriptor(t.image, 'data')?.get) return false;
    let n = 0; for (const o of t.mipmaps?.length ? t.mipmaps : [t.image]) { if (!(o.data instanceof Uint16Array) || o.data.length !== o.width * o.height * PER[t.format]) return false; n += o.data.byteLength; } return n >= LEAST;
  };
  function step() {
    const now = performance.now(); if (dead) return;
    if (i >= list.length) { if (now < next) return; next = now + 3000; list = []; i = 0; const had = new Set(); scene.traverse((o) => { for (const m of [].concat(o.material || [])) if (!had.has(m)) { had.add(m); list.push(m); } }); return; }
    for (let n = 0; n < 40 && i < list.length; n++) {
      const m = list[i]; list[i++] = null; const u = P.get(m).uniforms, all = Object.values(m); if (u) for (const k in u) all.push(u[k]?.value);
      for (const t of all) if (t?.isDataTexture && fits(t)) { const s = seen.get(t); if (!s || s.v !== t.version) seen.set(t, { v: t.version, at: now }); else if (now - s.at > REST) { if (!(gl.__waits?.calm() ?? true)) { i--; list[i] = m; return; }   // (its trial reads from the card: not while a shader is being made)
        seen.set(t, { v: t.version, at: Infinity }); free(t); return; } }
    }
  }
  return { step, stat, dispose() { dead = true; } };
}
