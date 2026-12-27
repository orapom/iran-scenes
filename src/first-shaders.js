// The first picture's shaders asked for all together. three.js makes each shader when the object that needs it is drawn and
// waits for it there, one after another; asked for together just before the first drawing, the graphics driver makes them
// side by side, and the opening picture is there sooner. The engine does it for every scene; nothing is drawn, shown or
// hidden by it, and the shaders are the ones three.js would have made (tools/check-first-draw.mjs counts any that are not).
//   - it asks at the moment of drawing, so for what is really shown, the sky too, and with the target drawn into: a
//     picture drawn into a texture (a scene's depth picture, a mirror not marked by mirror-programs.js) uses other shaders, without tone mapping;
//   - the shadow map comes first, from everything that casts: a plain depth shader for each way an object is drawn, or the
//     object's own `customDepthMaterial`; that pass knows no fog;
//   - later shaders (what is hidden or behind the camera) are src/warm.js's work; it finds these made.
//   - ahead(camera), for a page with a loading bar (src/pages/loading.js): the same asked for before the first drawing, and then waited for without
//     stopping the page: shaders until the driver has them (4 to 10 s in one piece on a first visit), then large pictures and shapes handed over a
//     few at a time. The first drawing finds all of it there. On a phone what is hidden behind other things altogether is not asked for (who-is-seen.js): it is left out
//     of the first pictures (fit.js, holdBack), where nobody could have seen it, and has its shader a moment later.
// `warm: false` in what build() returns turns both off.
import { Frustum, Matrix4, Scene, MeshBasicMaterial, MeshDepthMaterial, WebGLRenderTarget, FrontSide, BackSide, DoubleSide, PCFShadowMap, PCFSoftShadowMap, VSMShadowMap } from 'three';
import { kind } from './warm.js';
import { hiddenThings } from './who-is-seen.js';

const OTHER = { [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide };   // the side drawn into a shadow map
const Q = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('seen');   // ?seen=0: every shader before the first picture, to compare
const list = (l) => ({ traverse: (f) => l.forEach(f), traverseVisible() {} });
const as = (o, m) => Object.create(o, { material: { value: m } });   // the same object with this one material

export function firstShaders({ renderer, scene, mirrors, hold = null }) {
  const draw = renderer.render, extra = []; let depth = 0, done = false, asked = false, shown = [], hidden = null;
  function first(s, camera) {   // stands in for renderer.render until the scene has been drawn on the screen once
    if (done) return draw.call(renderer, s, camera);
    if (!asked && !depth && s === scene && !scene.overrideMaterial) try { ask(camera); } catch (e) { console.warn('first shaders:', e); }
    depth++; try { return draw.call(renderer, s, camera); } finally { if (!--depth && s === scene && !renderer.getRenderTarget()) stop(); }
  }
  function stop() { if (done) return; done = true; if (renderer.render === first) renderer.render = draw; for (const m of extra) m.dispose(); extra.length = 0; }
  renderer.render = first;

  function ask(camera) { const t = performance.now(); try { asking(camera); } finally { globalThis.__took?.('first shaders asked for', performance.now() - t); } }
  // what three.js is about to draw, thing by thing (r: a mirror shows it)
  const settled = (camera, look) => {   // what the scene leaves out or puts in for the very eye that looks: three.js tells it before and after each drawing, and so must we (Bishapur's far shapes stand there only in between)
    try { scene.onBeforeRender(renderer, scene, camera, null); } catch { /* it needs a real drawing: then nobody is left out */ }
    try { look(); } finally { try { scene.onAfterRender(renderer, scene, camera, null); } catch { /* as above */ } }
  };
  function pictured(camera, f) {
    scene.updateMatrixWorld(); if (!camera.parent) camera.updateMatrixWorld();
    const seen = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    settled(camera, () => (function look(o) {
      if (!o.visible) return; if (o.isLOD && o.autoUpdate) o.update(camera);
      if (o.material && (o.isMesh || o.isLine || o.isPoints || o.isSprite) && o.layers.test(camera.layers) && (!o.frustumCulled || (o.isSprite ? seen.intersectsSprite(o) : seen.intersectsObject(o)))) for (const m of [].concat(o.material)) if (m && m.visible) f(o, m);
      for (const c of o.children) look(c);
    })(scene));
  }
  async function who(camera, rest) {
    const things = []; let mirror = false; pictured(camera, (o, m) => things.push({ o, m, k: kind(o) })); mirror = things.some(({ o }) => o.isReflector); if (mirror) return null;   // (a mirror may show what is hidden from here)
    try { return await hiddenThings({ renderer, camera, draw, things, wait: async (long) => { if (long) await frame(); return rest(); } }); } catch (e) { console.warn('who is seen:', e); return null; }
  }
  function asking(camera) {
    scene.updateMatrixWorld(); if (!camera.parent) camera.updateMatrixWorld(); 
    const seen = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    const all = [], back = [], known = new Map(), was = renderer.getRenderTarget(); let mirror = false;
    const walk = () => (function look(o, r) {   // what three.js is about to draw, each material once for each way it is drawn (r: a mirror shows it)
      if (!o.visible) return;
      if (o.isLOD && o.autoUpdate) o.update(camera);
      if (o.isReflector) { if (!mirrors?.mark(o)) mirror = true; r = false; } else if (o.userData.noReflect) r = false;
      if (o.material && (o.isMesh || o.isLine || o.isPoints || o.isSprite) && o.layers.test(camera.layers)
        && (!o.frustumCulled || (o.isSprite ? seen.intersectsSprite(o) : seen.intersectsObject(o)))) for (const m of [].concat(o.material)) {
        if (!m || !m.visible) continue;
        let k = known.get(m); if (!k) known.set(m, k = new Set());
        const n = kind(o); if (k.has(n)) continue; k.add(n); if (hidden?.(m, n)) continue; const one = as(o, m); all.push(one); if (r) back.push(one);
      }
      for (const c of o.children) look(c, r);
    })(scene, true); if (hidden) settled(camera, walk); else walk();
    const sm = renderer.shadowMap; if (sm.type === PCFSoftShadowMap) sm.type = PCFShadowMap;   // three.js does so itself on drawing: another type, another shader
    const cast = sm.enabled && (sm.autoUpdate || sm.needsUpdate) && sm.type !== VSMShadowMap ? shadows(camera) : [];
    const into = cast.length || (mirror && !was) ? new WebGLRenderTarget(1, 1) : null;
    if (into) {
      renderer.setRenderTarget(into);
      if (cast.length) renderer.compile(list(cast), camera, Object.create(scene, { fog: { value: null }, environment: { value: null } }));
      if (mirror && !was) renderer.compile(list(back), camera, scene);
      renderer.setRenderTarget(was); into.dispose();
    }
    renderer.compile(list(all), camera, scene);
    renderer.getContext().flush(); shown = all;
  }

  // the depth shaders, chosen as three.js chooses them (WebGLShadowMap): one material for all plain things, whose shader is
  // looked up again only where the way of drawing changes from one object to the next
  function shadows(camera) {
    const out = [], known = new Set(), last = new Map(), lights = [];
    scene.traverseVisible((o) => { if (o.isLight && o.castShadow && o.shadow && !o.isPointLight && o.layers.test(camera.layers)) lights.push(o); });
    for (const l of lights) {
      if (!l.shadow.autoUpdate && !l.shadow.needsUpdate) continue;
      l.shadow.updateMatrices(l, camera); const box = l.shadow.getFrustum(0);
      (function look(o) {
        if (!o.visible) return;
        if (o.castShadow && o.material && (o.isMesh || o.isLine || o.isPoints) && o.layers.test(camera.layers) && (!o.frustumCulled || box.intersectsObject(o))) for (const m of [].concat(o.material)) {
          if (!m || !m.visible) continue;
          const own = o.customDepthMaterial, cut = m.alphaTest > 0 && (m.map || m.alphaMap) || m.alphaToCoverage || m.displacementMap && m.displacementScale, key = own || (cut ? m : renderer);
          const way = [!!o.isInstancedMesh, !!o.instanceColor, !!o.morphTexture, !!o.isBatchedMesh, !!o._colorsTexture, !!o.isSkinnedMesh, ...Object.keys(o.geometry.morphAttributes)].join();
          if (last.get(key) === way) continue; last.set(key, way);
          const set = { side: m.shadowSide ?? OTHER[m.side], alphaMap: m.alphaMap || null, alphaTest: m.alphaToCoverage ? 0.5 : m.alphaTest, map: m.map || null };
          if (own) { Object.assign(own, set); out.push(as(o, own)); continue; }
          const n = [cut ? m.uuid : '', set.side, !!set.map, !!set.alphaMap, set.alphaTest > 0, kind(o)].join(); if (known.has(n)) continue; known.add(n);
          const d = new MeshDepthMaterial({ ...set, displacementMap: m.displacementMap || null, displacementScale: m.displacementScale ?? 1, displacementBias: m.displacementBias ?? 0 }); extra.push(d); out.push(as(o, d));
        }
        for (const c of o.children) look(c);
      })(scene);
    }
    return out;
  }

  const frame = () => new Promise((r) => requestAnimationFrame(r)), later = () => new Promise((r) => setTimeout(r));
  async function ahead(camera) { const gl = renderer.getContext(); gl.__waits?.all(true); try { await go(camera); } finally { gl.__waits?.all(false); } }
  async function go(camera) {
    const gl = renderer.getContext(); if (done || asked || !gl.getExtension('KHR_parallel_shader_compile')) return;
    let t = performance.now(); const rest = async () => { if (performance.now() - t > 12) { await later(); t = performance.now(); } return done || gl.isContextLost(); };
    const count = () => { let n = 0; scene.traverseVisible((o) => { if (o.material) n++; }); return n; }; let had = -1;
    if (hold && Q !== '0') { const t0 = performance.now(); hidden = await who(camera, rest); globalThis.__took?.('who is seen', performance.now() - t0); if (hidden) hold.on = 'first'; if (done || gl.isContextLost()) return; }
    for (let round = 0, t1 = 0; round < 3 && (!round || t1 > 400); round++) {   // (parts that came during a long wait are asked for as well)
     const now = count(); if (now === had) break; had = now;   // (asking alone is a second or two on a phone)
     const t0 = performance.now(); try { ask(camera); } catch (e) { console.warn('first shaders:', e); return; } asked = true; await later(); t = performance.now();
     for (let left = renderer.info.programs.filter((p) => !p.__asked); left.length;) {
      const wait = []; for (const p of left) { if (!p.program) continue; if (!p.isReady()) { wait.push(p); continue; } p.getUniforms(); p.getAttributes(); p.__asked = true; if (await rest()) return; }
      left = wait; if (left.length) { await frame(); t = performance.now(); if (done || gl.isContextLost()) return; }
     }
     t1 = performance.now() - t0;
    }
    const pics = new Set(), take = (v) => { if (v?.isTexture && !v.isRenderTargetTexture && !v.isVideoTexture && v.version > 0 && v.image) pics.add(v); };
    for (const { material: m } of shown) { Object.values(m).forEach(take); for (const u of Object.values(renderer.properties.get(m).uniforms || {})) take(u?.value); }
    for (const v of pics) { try { renderer.initTexture(v); } catch { /* it is handed over when it is drawn, as ever */ } if (await rest()) return; }
    await shapes(camera, rest);
  }
  // three.js hands a shape over when it is first drawn: large ones are shown to it here one by one, with a material that is not visible: it sends the numbers and draws nothing, so no shader is asked for
  async function shapes(camera, rest) {
    const big = [], known = new Set();
    scene.traverseVisible((o) => { const g = o.geometry; if (!o.isMesh || !g || known.has(g) || o.isSkinnedMesh || Object.hasOwn(o, 'onBeforeRender') || o.onBeforeRender !== Object.getPrototypeOf(Scene.prototype).onBeforeRender) return; known.add(g);
      let n = 0; for (const a of Object.values(g.attributes)) n += (a.isInterleavedBufferAttribute ? a.data.array : a.array)?.byteLength || 0; if (n > 1e6) big.push(o); });
    if (!big.length) return; const one = new Scene(), none = new MeshBasicMaterial({ visible: false }), into = new WebGLRenderTarget(1, 1); one.matrixWorldAutoUpdate = false;
    for (const o of big) {
      const alone = Object.create(o, { children: { value: [] }, frustumCulled: { value: false }, material: { value: none } }); one.children = [alone];
      const was = renderer.getRenderTarget(), sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.setRenderTarget(into);
      try { draw.call(renderer, one, camera); } catch (e) { console.warn('first shapes:', e); break; } finally { renderer.setRenderTarget(was); renderer.shadowMap.enabled = sm; }
      if (await rest()) break;
    }
    one.children = []; none.dispose(); into.dispose();
  }
  return { stop, ahead, get done() { return done; } };
}
