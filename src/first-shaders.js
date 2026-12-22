// The first picture's shaders asked for all together. three.js makes each shader when the object that needs it is drawn and
// waits for it there, one after another; asked for together just before the first drawing, the graphics driver makes them
// side by side, and the opening picture is there sooner. The engine does it for every scene; nothing is drawn, shown or
// hidden by it, and the shaders are the ones three.js would have made (tools/check-first-draw.mjs counts any that are not).
//   - it asks at the moment of drawing, so for what is really shown, the sky too, and with the target drawn into: a
//     picture drawn into a texture (a scene's mirror or depth picture) uses other shaders, without tone mapping;
//   - the shadow map comes first, from everything that casts: a plain depth shader for each way an object is drawn, or the
//     object's own `customDepthMaterial`; that pass knows no fog;
//   - later shaders (what is hidden or behind the camera) are src/warm.js's work; it finds these made.
// `warm: false` in what build() returns turns both off.
import { Frustum, Matrix4, MeshDepthMaterial, WebGLRenderTarget, FrontSide, BackSide, DoubleSide, PCFShadowMap, PCFSoftShadowMap, VSMShadowMap } from 'three';
import { kind } from './warm.js';

const OTHER = { [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide };   // the side drawn into a shadow map
const list = (l) => ({ traverse: (f) => l.forEach(f), traverseVisible() {} });
const as = (o, m) => Object.create(o, { material: { value: m } });   // the same object with this one material

export function firstShaders({ renderer, scene }) {
  const draw = renderer.render, extra = []; let depth = 0, done = false;
  function first(s, camera) {   // stands in for renderer.render until the scene has been drawn on the screen once
    if (done) return draw.call(renderer, s, camera);
    if (!depth && s === scene && !scene.overrideMaterial) try { ask(camera); } catch (e) { console.warn('first shaders:', e); }
    depth++; try { return draw.call(renderer, s, camera); } finally { if (!--depth && s === scene && !renderer.getRenderTarget()) stop(); }
  }
  function stop() { if (done) return; done = true; if (renderer.render === first) renderer.render = draw; for (const m of extra) m.dispose(); extra.length = 0; }
  renderer.render = first;

  function ask(camera) {
    scene.updateMatrixWorld(); if (!camera.parent) camera.updateMatrixWorld();
    const seen = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    const all = [], back = [], known = new Map(), was = renderer.getRenderTarget(); let mirror = false;
    (function look(o, r) {   // what three.js is about to draw, each material once for each way it is drawn (r: a mirror shows it)
      if (!o.visible) return;
      if (o.isLOD && o.autoUpdate) o.update(camera);
      if (o.isReflector) { mirror = true; r = false; } else if (o.userData.noReflect) r = false;
      if (o.material && (o.isMesh || o.isLine || o.isPoints || o.isSprite) && o.layers.test(camera.layers)
        && (!o.frustumCulled || (o.isSprite ? seen.intersectsSprite(o) : seen.intersectsObject(o)))) for (const m of [].concat(o.material)) {
        if (!m || !m.visible) continue;
        let k = known.get(m); if (!k) known.set(m, k = new Set());
        const n = kind(o); if (k.has(n)) continue; k.add(n); const one = as(o, m); all.push(one); if (r) back.push(one);
      }
      for (const c of o.children) look(c, r);
    })(scene, true);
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
    renderer.getContext().flush();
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
  return { stop };
}
