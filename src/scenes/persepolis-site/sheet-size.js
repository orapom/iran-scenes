// The relief sheets (heights as half floats, 4096 x 2048 to 2624, 43 to 55 MB each with their levels) on a phone: a sheet is whole on the graphics card only while someone stands so near that a point of the picture is no larger
// than a point of the sheet. From farther off the card reads the sheet's smaller levels anyway; then only those are kept there, copied on the card from the whole sheet, so the picture is the same to the point (1/4, 1/16 or 1/256 of it).
// The whole numbers wait in a Blob, which the browser may lay on disk, and are poured in again a few rows a picture when one comes near: nothing is carved anew. A sheet is never let go before it has its Blob.
// The shaders that ask for a level by its number count from the whole sheet: sheetLod() (GLSL below) takes off what the card has not got. Elsewhere than on phones nothing is done, and shB stays 0.
import { Box3, Object3D, Vector3 } from 'three';
import { isPhone } from '../../fit.js';

const LEAVE = [0, 1, 2, 4], EVERY = 400, ROWS = 2.5e6, SHEETS = new Map();   // levels that may be left out; ms between two looks; bytes a picture
export const phone = typeof window !== 'undefined' && isPhone();
export const SHEET_GLSL = `
  uniform float shB; vec4 sheetLod(sampler2D s, vec2 p, float l) { return textureLod(s, p, max(0.0, l - shB)); }`;
// tex: a DataTexture; texel: metres. Gives the uniform shB of whoever reads it
const WAITING = new WeakSet();
export function sheet(tex, texel) { let s = SHEETS.get(tex); if (!s) SHEETS.set(tex, s = { tex, texel, base: { value: 0 }, cut: 0, blobs: null, own: null, hold: WAITING.has(tex), ver: -1, now: null, boxes: [] }); return s.base; }
export const uses = (material, ...tex) => { if (phone) material.userData.sheets = [...(material.userData.sheets || []), ...tex]; return material; };

const params = (gl, from, to, S) => { const P = [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER, gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T], e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) P.push(e.TEXTURE_MAX_ANISOTROPY_EXT);
  S.activeTexture(gl.TEXTURE0); S.bindTexture(gl.TEXTURE_2D, from); const V = P.map((p) => gl.getTexParameter(gl.TEXTURE_2D, p)); S.bindTexture(gl.TEXTURE_2D, to); P.forEach((p, i) => gl.texParameterf(gl.TEXTURE_2D, p, V[i])); };
const levels = (w, h) => Math.floor(Math.log2(Math.max(w, h))) + 1, at = (n, k) => Math.max(1, n >> k);
const known = (t) => t.type === 1016 && t.format === 1030;   // half floats, two numbers
function room(gl, S, old, w, h, cut) { const t = gl.createTexture(); params(gl, old, t, S); gl.texStorage2D(gl.TEXTURE_2D, levels(w, h) - cut, gl.RG16F, at(w, cut), at(h, cut)); return t; }
const swap = (gl, S, p, t) => { const old = p.__webglTexture; p.__webglTexture = t; S.unbindTexture(); gl.deleteTexture(old); };

// only the levels from `cut` up stay
function shrink(R, s, cut) {
  const gl = R.getContext(), S = R.state, p = R.properties.get(s.tex), { width: w, height: h } = s.tex.image, n = levels(w, h), t = room(gl, S, p.__webglTexture, w, h, cut), fb = s.fb = gl.createFramebuffer(), was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); let ok = true;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); for (let k = cut; k < n && ok; k++) { gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p.__webglTexture, k - s.cut); ok = gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; if (ok) gl.copyTexSubImage2D(gl.TEXTURE_2D, k - cut, 0, 0, 0, 0, at(w, k), at(h, k)); }
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); gl.deleteFramebuffer(fb); if (!ok) { S.unbindTexture(); gl.deleteTexture(t); s.never = true; return; }
  swap(gl, S, p, t); s.cut = s.base.value = cut;
}
// an empty whole sheet beside the small one; it takes its place when it is full
function* fill(R, s) {
  const gl = R.getContext(), S = R.state, p = R.properties.get(s.tex), { width: w, height: h } = s.tex.image, L = s.blobs, own = s.tex.mipmaps?.length > 1; let t = null; s.ver2 = s.tex.version;
  try { for (let k = 0; k < L.length; k++) { let d = null, bad = false; L[k].arrayBuffer().then((b) => { d = new Uint16Array(b); }, () => { bad = true; }); while (!d && !bad) yield; if (bad || s.tex.version !== s.ver2) return;
    if (!t) { t = room(gl, S, p.__webglTexture, w, h, 0); }
    const W = at(w, k), H = at(h, k), rows = Math.max(8, Math.floor(ROWS / (W * 4)));
    for (let y = 0; y < H; y += rows) { const e = Math.min(H, y + rows); S.activeTexture(gl.TEXTURE0); S.bindTexture(gl.TEXTURE_2D, t); store(gl, S, 4); gl.texSubImage2D(gl.TEXTURE_2D, k, 0, y, W, e - y, gl.RG, gl.HALF_FLOAT, d.subarray(y * W * 2, e * W * 2)); if (H > 64) { yield; if (s.tex.version !== s.ver2) return; } } }
    S.activeTexture(gl.TEXTURE0); S.bindTexture(gl.TEXTURE_2D, t); if (!own) gl.generateMipmap(gl.TEXTURE_2D); swap(gl, S, p, t); t = null; s.cut = s.base.value = 0;
  } finally { if (t) { S.unbindTexture(); gl.deleteTexture(t); } }
}
const store = (gl, S, a) => { for (const [k, v] of [[gl.UNPACK_FLIP_Y_WEBGL, false], [gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false], [gl.UNPACK_ALIGNMENT, a], [gl.UNPACK_ROW_LENGTH, 0], [gl.UNPACK_SKIP_ROWS, 0], [gl.UNPACK_SKIP_PIXELS, 0]]) S.pixelStorei ? S.pixelStorei(k, v) : gl.pixelStorei(k, v); };
// somebody is about to write the whole sheet anew: it needs its whole room (what stood there is lost, for a moment the wall is plain)
export function whole(R, tex) { const s = SHEETS.get(tex); if (!s || !s.cut) return; const gl = R.getContext(), p = R.properties.get(tex); swap(gl, R.state, p, room(gl, R.state, p.__webglTexture, tex.image.width, tex.image.height, 0)); s.cut = s.base.value = 0; s.now = null; }

// the sheet stands in the line for the card (ahead.js): till it is there nothing of it is let go or made smaller
export function inLine(tex, on) { on ? WAITING.add(tex) : WAITING.delete(tex); const s = SHEETS.get(tex); if (s) s.hold = on; }
// the sheet is poured from the page (ahead.js): begin, end
export function pouring(R, tex) { const s = SHEETS.get(tex); if (!s || !phone) return; whole(R, tex); s.now = null; s.hold = true; }
export function poured(tex) { WAITING.delete(tex); const s = SHEETS.get(tex); if (!s) return; s.hold = false; s.ver = -1; s.own = null; }

// each picture, before it is drawn
export function sheetTick(renderer, scene) {
  if (!phone) return () => {}; const P = renderer.properties, eye = new Vector3(); let last = 0, list = 0;
  const survey = () => { for (const s of SHEETS.values()) s.boxes.length = 0; scene.traverse((m) => { if (!m.isMesh) return; for (const mat of [m.material].flat()) for (const t of mat?.userData.sheets || []) { const s = SHEETS.get(t); if (!s) continue; let b = m.userData.sheetBox; if (!b) { const o = m.isInstancedMesh ? m : m.geometry; if (!o.boundingBox) o.computeBoundingBox(); m.updateWorldMatrix(true, false); b = m.userData.sheetBox = new Box3().copy(o.boundingBox).applyMatrix4(m.matrixWorld); } s.boxes.push(b); } }); };
  return (cam) => {
    for (const s of SHEETS.values()) { if (s.own && s.tex.version !== P.get(s.tex).__version) { s.tex.image.data = s.own; s.own = null; } if (s.cut && s.tex.version !== P.get(s.tex).__version) whole(renderer, s.tex); if (s.now?.next().done) s.now = null; }
    const now = performance.now(); if (now - last < EVERY) return; last = now; if (now - list > 5000) { list = now; survey(); }
    eye.setFromMatrixPosition(cam.matrixWorld); const px = 2 / (cam.projectionMatrix.elements[5] * renderer.domElement.height); let busy = [...SHEETS.values()].some((s) => s.now);
    for (const s of SHEETS.values()) {
      const p = P.get(s.tex); if (s.never || s.now || s.hold || !s.boxes.length || !known(s.tex) || !p.__webglTexture || p.__version !== s.tex.version) continue;
      if (s.ver !== s.tex.version) { s.ver = s.tex.version; s.seen = now; s.blobs = null; continue; }
      let d = Infinity; for (const b of s.boxes) d = Math.min(d, b.distanceToPoint(eye)); s.d = d;
      const fit = (k) => { const q = Math.log2(Math.max(1e-6, d * px / (s.texel * k))); let c = 0; for (const e of LEAVE) if (e <= q) c = e; return c; }, near = fit(1.05), away = fit(1.4);
      if (near < s.cut) { if (!busy) { busy = true; s.then = near; s.now = fill(renderer, s); } }
      else if (away > s.cut && now - s.seen > 1200) { if (!s.blobs) { s.blobs = keep(s); return; } shrink(renderer, s, away); return; }   // (one a look)
    }
  };
}
// its numbers go into Blobs, one for each level that was made by hand; the page's own are let go where the card makes the levels itself
function keep(s) { const t = s.tex, L = t.mipmaps?.length > 1 ? t.mipmaps : [t.image]; if (t.blob) { t.image.data = null; return [t.blob]; } const B = L.map((o) => new Blob([o.data])); if (L[0] === t.image) { s.own = t.image.data; t.image.data = null; } return B; }
if (typeof window !== 'undefined' && /debug/.test(window.location?.search || '')) window.__sheets = SHEETS;
export const meta = {
  id: 'persepolis-site/sheet-size', name: { fa: 'اندازهٔ برگه‌های نقش‌برجسته بر گوشی', en: 'The relief sheets\' size on a phone' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
export function build() { return new Object3D(); }
