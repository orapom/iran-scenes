// One shader for a thing and for its image in a mirror. three.js writes tone mapping and the screen's colours into the text of each shader, so whatever a
// mirror (three's Reflector: water, polished floors) shows was compiled twice, once with them and once without: 75 of the 165 shaders of a small garden,
// each 60 to 95 ms on a phone before the first picture (26 Dec 2026). Here the mirror's own picture asks for the same shaders as the screen, and a switch in
// them (`uPlain`) leaves both steps out while such a picture is drawn: its points are the same numbers as before, to the bit (tools/same-view.mjs).
//   const one = mirrorPrograms(renderer);   right after the renderer is made, before any shader
//   one.mark(object)                        a Reflector: from now on its picture is drawn so (the engine asks for every one in the scene; one it never meets works as in three.js)
// It leans on two things of three.js r187 (looked at again when it is raised): `isXRRenderTarget` gives a target the screen's settings (WebGLPrograms.js,
// WebGLRenderer.js setProgram), and the names of the two functions in a shader's head (WebGLProgram.js); and on Color.getRGB being what it sends the fog with. tools/check-mirrors.mjs says whether it still holds.
import { Color, ColorManagement, HalfFloatType, SRGBColorSpace } from 'three';
const TONE = 'vec3 toneMapping( vec3 color ) {', OUT = 'vec4 linearToOutputTexel( vec4 value ) {';

// The colours of the fog and of an empty background reach the card as the screen's numbers (three.js works them in after the switch above): a mirror's picture needs the plain ones
let drawing = false; const getRGB = Color.prototype.getRGB;
Color.prototype.getRGB = function (to, space) { return getRGB.call(this, to, drawing && space === SRGBColorSpace ? ColorManagement.workingColorSpace : space); };

export function mirrorPrograms(renderer) {
  const gl = renderer.getContext(), { shaderSource, attachShader, useProgram, deleteProgram } = gl, set = renderer.setRenderTarget, places = new WeakMap(), known = new WeakSet(); let plain = false, now = null;   // places: program -> [where its switch is (undefined: not asked yet), how it stands]
  gl.shaderSource = function (s, t) {
    const i = t.indexOf(OUT); if (i < 0) return shaderSource.call(gl, s, t);
    known.add(s); t = t.replace(OUT, `uniform bool uPlain;\n${OUT} if (uPlain) return value;`); const a = t.indexOf(TONE), b = t.indexOf('uniform bool uPlain;');
    if (a >= 0) t = a < b ? t.replace('uniform bool uPlain;\n', '').replace(TONE, `uniform bool uPlain;\n${TONE} if (uPlain) return color;`) : t.replace(TONE, `${TONE} if (uPlain) return color;`);
    shaderSource.call(gl, s, t);
  };
  gl.attachShader = function (p, s) { if (known.has(s)) places.set(p, [undefined, false]); attachShader.call(gl, p, s); };
  const put = () => { const q = now && places.get(now); if (!q || q[1] === plain) return; if (q[0] === undefined) q[0] = gl.getUniformLocation(now, 'uPlain'); q[1] = plain; if (q[0]) gl.uniform1i(q[0], plain ? 1 : 0); };
  gl.useProgram = function (p) { now = p; useProgram.call(gl, p); put(); };
  gl.deleteProgram = function (p) { if (now === p) now = null; deleteProgram.call(gl, p); };
  renderer.setRenderTarget = function (t, ...a) { set.call(this, t, ...a); const v = !!t?.userData?.onePrograms; drawing = v; if (v !== plain) { plain = v; put(); } };
  return {
    mark(o) {
      const t = o.isReflector && o.getRenderTarget?.(); if (!t || t.userData?.onePrograms || t.texture.type !== HalfFloatType || renderer.outputColorSpace !== SRGBColorSpace) return !!t?.userData?.onePrograms;
      t.userData = { ...t.userData, onePrograms: true }; t.isXRRenderTarget = true; t.texture.colorSpace = SRGBColorSpace; return true;
    },
  };
}
