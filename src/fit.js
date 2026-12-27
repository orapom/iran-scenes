// What a scene keeps and draws, fitted to the device by itself. The engine makes one for each view:
//   const fit = fitFor(renderer, opts); ... fit.frame() after each picture; fit.dispose()
// Everywhere, the picture being the same to the point: shadow maps have no picture of colour (depthOnly).
// On phones and tablets (a finger, no mouse) as well: pictures kept once and small on the graphics card (fit/pictures.js), shapes' numbers once (fit/arrays.js); a thing whose
// shader is still being made is left out for a moment instead of stopping the page (holdBack); and fewer points while one moves, where the graphics card is too slow (fit/size.js).
// Letting go of the page's own copies (opts.free) is only for a page that shows one view and opens anew for another (src/pages/scene.js): shapes
// and canvases shared by a later view could not be read back from a view that is gone.
// ?fit=1 / ?fit=0 in the address, or opts.fit, turns the phone's part on or off by hand, to compare.
import { UnsignedIntType, UnsignedShortType } from 'three';
import { pictures } from './fit/pictures.js';
import { arrays } from './fit/arrays.js';
import { numbers } from './fit/data.js';
import { sizes } from './fit/size.js';

export function isPhone(opts = {}) {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('fit') : null;
  if (q === '1' || q === '0') return q === '1'; if (opts.fit !== undefined) return !!opts.fit;
  return matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
}

// A shader that is not ready stops the whole page when something is drawn with it. Here the thing itself waits a few pictures instead (only in
// the picture on the screen, and in shadow maps: a new thing throws its shadow as soon as the shader for it is there, `lack` has those waited for; seven in one picture
// were 1.1 s, 27 Dec 2026; mirrors and baked pictures are made whole). Off until the opening view has been shown whole.
const SHARE = 14;   // ms of handing pictures over in one frame; what needs more waits for the next
class Unready extends Error {}
export function holdBack(renderer, scene = null) {
  const gl = renderer.getContext(), par = gl.getExtension('KHR_parallel_shader_compile'), draw = renderer.renderBufferDirect, ask = gl.getProgramParameter; if (!par) return { on: false, held: 0 };
  const wait = new Unready('not ready'), me = { on: false, held: 0, now: 0, last: 0, first: false, lack: new Set(), shade }; let may = false, dark = false;
  gl.getProgramParameter = function (p, k) { if (may && k === gl.ACTIVE_UNIFORMS && !ask.call(gl, p, par.COMPLETION_STATUS_KHR)) { gl.__waits?.want(p, me.first); if (dark) me.lack.add(p); throw wait; } return ask.call(gl, p, k); };
  renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    const into = renderer.getRenderTarget(); if (me.on === true && into && shadowOf(into)) {
      may = dark = true; try { draw.call(this, camera, scene, geometry, material, object, group); } catch (e) { if (e !== wait) throw e; me.held++; renderer.setRenderTarget(into); } finally { may = dark = false; } return;
    }
    if (!me.on || into !== null) return draw.call(this, camera, scene, geometry, material, object, group);
    if (me.on !== 'first' && me.pics && me.pics.spent() > SHARE && unsent(material)) { me.held++; me.now++; return; }
    may = true;
    try { draw.call(this, camera, scene, geometry, material, object, group); } catch (e) { if (e !== wait) throw e; me.held++; me.now++; renderer.setRenderTarget(null); } finally { may = false; }   // (setRenderTarget makes three.js forget the material it was about to use)
  };
  // a light's own shadow map (of a sun or a spot: one picture)?
  function shadowOf(t) { return !!scene && !t.isWebGLCubeRenderTarget && !!t.depthTexture && t.depthTexture.name.endsWith('.shadowMap'); }
  // after each picture: are shadows still missing? Drawn once more when the shaders for all of them are there
  function shade() {
    if (!me.lack.size) return false; for (const p of me.lack) if (!gl.isContextLost() && ask.call(gl, p, par.COMPLETION_STATUS_KHR) === false) return true;   // (null: thrown away meanwhile)
   
    me.lack.clear(); scene.traverse((o) => { if (o.isLight && o.shadow?.map) o.shadow.needsUpdate = true; }); renderer.shadowMap.needsUpdate = true; return true;
  }
  // pictures of this material that the card has not got yet
  function unsent(m) {
    const p = renderer.properties, not = (t) => t?.isTexture && t.version > 0 && !t.isRenderTargetTexture && p.get(t).__version !== t.version;
    for (const k in m) if (not(m[k])) return true; const u = p.get(m).uniforms; if (u) for (const k in u) if (not(u[k]?.value)) return true; return false;
  }
  return me;
}

// A shadow map is a picture of depth alone, and three.js gives it a picture of colour of the same size that nobody looks at: 64 MB for one of 4096.
// Taken off as soon as it is made. (A scene's own depth pictures: `target.userData = { depthOnly: true }`.)
// On a phone it is 16 bits deep instead of 24 (kept in 32): 34 MB less for one of 4096. Its steps are a 65,536th of the light's depth: only where the scene's own bias, which hides
// such steps on lit walls, is at least STEPS of them.
const STEPS = 6;
export function depthOnly(renderer, scene = null) {
  const half = (t) => { const d = t.depthTexture; if (!scene || d.type !== UnsignedIntType || !d.isDepthTexture || d.isCubeDepthTexture || renderer.properties.get(t).__webglFramebuffer) return; let own = null;
    scene.traverse((o) => { if (o.isLight && o.shadow?.map === t) own = o.shadow; }); if (own && -own.bias * 65535 >= STEPS) d.type = UnsignedShortType; };
  const gl = renderer.getContext(), set = renderer.setRenderTarget, done = new WeakSet();
  renderer.setRenderTarget = function (t, ...a) {
    if (t?.depthTexture?.name.endsWith('.shadowMap')) half(t); set.call(this, t, ...a); if (!t || !t.depthTexture || t.isWebGLCubeRenderTarget || !(t.depthTexture.name.endsWith('.shadowMap') || t.userData?.depthOnly)) return;
    const f = renderer.properties.get(t).__webglFramebuffer; if (!f || typeof f !== 'object' || Array.isArray(f) || done.has(f)) return; done.add(f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    const c = renderer.properties.get(t.texture).__webglTexture; if (c) gl.deleteTexture(c);
  };
}

export function fitFor(renderer, scene, opts = {}) {
  const phone = isPhone(opts); depthOnly(renderer, phone ? scene : null); if (!phone) return null;
  const pics = pictures(renderer, { free: !!opts.free }), hold = holdBack(renderer, scene), nums = opts.free ? arrays(renderer, scene) : null, data = opts.free ? numbers(renderer, scene) : null; let n = 0; hold.pics = pics;
  return { pics, hold, nums, data, size: sizes(), frame() { if (++n === 4) hold.on = true; hold.last = hold.now + (hold.shade?.() ? 1 : 0); hold.now = 0; pics?.fresh(); pics?.step(); pics?.tidy(); nums?.step(); data?.step(); }, dispose() { pics?.dispose(); nums?.dispose(); data?.dispose(); } };
}
