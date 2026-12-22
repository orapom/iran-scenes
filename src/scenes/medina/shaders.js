// The first picture's shaders asked for all together, before anything is drawn. three.js otherwise makes each one when the
// object that needs it is drawn and waits for it there, one after another; asked for together, the graphics driver makes
// them side by side. Only what the opening view draws, its shadows and
// its mirror image (whose shaders differ: no tone mapping there);
// the rest is left to the engine's warm-up (src/warm.js), which finds these made and does not make them twice.
import { Frustum, Matrix4, MeshDepthMaterial, WebGLRenderTarget, FrontSide, BackSide, DoubleSide } from 'three';

const SIDE = { [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide };   // the side three.js draws into a shadow map

// `roots`: what to look through. The scene asks twice: for its own things before the first frame, and for the rest (the sky, which
// knows only after its own first update what it shows) in the next; what is made already costs nothing.
export function firstShaders({ renderer, scene }, camera, roots, mirror) {
  scene.updateMatrixWorld(); camera.updateMatrixWorld();
  const seen = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), all = [], back = [], cast = [], kinds = new Set();
  const look = (o, reflected) => {
    if (!o.visible) return; const r = reflected && !o.userData.noReflect && !o.isSprite && !o.isBatchedMesh && !o.isReflector, m = o.material;
    if (m && m.visible !== false && o.layers.test(camera.layers) && (!o.frustumCulled || o.isSprite || seen.intersectsObject(o))) { all.push(o); if (r) back.push(o); }
    // the shadow map is drawn first, from everything that casts: one plain depth shader for each way an object is drawn
    if (o.castShadow && o.isMesh && m.visible !== false && o.layers.test(camera.layers)) {
      const own = o.customDepthMaterial, k = own ? own.uuid : [SIDE[m.side], !!o.isInstancedMesh, o.receiveShadow, m.alphaTest > 0 && m.uuid, Object.keys(o.geometry.attributes)].join();
      if (!kinds.has(k)) { kinds.add(k); if (own) own.side = SIDE[m.side]; cast.push(Object.create(o, { material: { value: own || new MeshDepthMaterial({ side: SIDE[m.side], alphaMap: m.alphaMap || null, alphaTest: m.alphaTest, map: m.map || null }) } })); }
    }
    for (const c of o.children) look(c, r);
  };
  for (const o of roots) look(o, true);
  const list = (l) => ({ traverse: (f) => l.forEach(f), traverseVisible() {} });
  const was = renderer.getRenderTarget(), into = new WebGLRenderTarget(1, 1);   // (the shadow pass knows no fog)
  // drawn into a texture, a shader leaves out the tone mapping
  renderer.setRenderTarget(into); renderer.compile(list(cast), camera, Object.create(scene, { fog: { value: null }, environment: { value: null } })); if (mirror) renderer.compile(list(back), camera, scene);
  renderer.setRenderTarget(was); into.dispose(); renderer.compile(list(all), camera, scene);
  renderer.getContext().flush();
}
