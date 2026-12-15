// (copied from Masuleh)
// One static shadow map for the village. The sun (by night the moon) never moves and neither do the houses, so the
// houses' depth is drawn once, from the light, when the scene is built; then only the materials that need it (walls,
// roofs, windows, the ground) look it up, four taps each. Cheaper to start and to draw than the renderer's own shadow
// maps, which would rebuild every lit shader of the scene.
import { WebGLRenderTarget, DepthTexture, UnsignedIntType, OrthographicCamera, MeshBasicMaterial, Matrix4, Vector3, Vector2, NearestFilter } from 'three';

export function staticShadow(size = 4096) {
  const U = { uShTex: { value: null }, uShM: { value: new Matrix4() }, uShPx: { value: new Vector2(1 / size, 1 / size) }, uShBias: { value: 0.001 }, uShMin: { value: 0 } };
  // draw(...): the casters' depth from the light, fitted round box [[x0, y0, z0], [x1, y1, z1]]
  function draw(renderer, scene, casters, lightDir, box) {
  const rt = new WebGLRenderTarget(size, size, { depthBuffer: true });
  rt.depthTexture = new DepthTexture(size, size, UnsignedIntType);
  rt.depthTexture.minFilter = rt.depthTexture.magFilter = NearestFilter;
  // an orthographic camera looking along the light, fitted round the box [[x0, y0, z0], [x1, y1, z1]]
  const c = new Vector3((box[0][0] + box[1][0]) / 2, (box[0][1] + box[1][1]) / 2, (box[0][2] + box[1][2]) / 2);
  const cam = new OrthographicCamera(-1, 1, 1, -1, 1, 2);
  cam.position.copy(c).addScaledVector(lightDir, 800); cam.lookAt(c); cam.updateMatrixWorld();
  const q = new Vector3(), inv = cam.matrixWorldInverse;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, n = 1e9, f = -1e9;
  for (const x of [box[0][0], box[1][0]]) for (const y of [box[0][1], box[1][1]]) for (const z of [box[0][2], box[1][2]]) {
    q.set(x, y, z).applyMatrix4(inv); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); n = Math.min(n, -q.z); f = Math.max(f, -q.z);
  }
  Object.assign(cam, { left: x0, right: x1, bottom: y0, top: y1, near: n - 2, far: f + 2 }); cam.updateProjectionMatrix();
  const L = 7; for (const m of casters) m.layers.enable(L); cam.layers.set(L);
  const prevO = scene.overrideMaterial, prevBg = scene.background, prevFog = scene.fog;
  scene.overrideMaterial = new MeshBasicMaterial({ colorWrite: false }); scene.background = null; scene.fog = null;
  renderer.setRenderTarget(rt); renderer.clear(true, true, true); renderer.render(scene, cam); renderer.setRenderTarget(null);
  scene.overrideMaterial = prevO; scene.background = prevBg; scene.fog = prevFog;
  for (const m of casters) m.layers.disable(L);
  U.uShTex.value = rt.depthTexture; U.uShM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); U.uShBias.value = 0.35 / (cam.far - cam.near);
  }
  // patch(material, normalOffset): darkens the direct light (sun, moon) where the map says it is hidden
  function patch(material, off = 0.12) {
    const prev = material.onBeforeCompile;
    material.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uShM; varying vec3 vShP;')
        .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
          { vec3 shN = normalize(mat3(modelMatrix) * objectNormal); vec4 sp = uShM * (modelMatrix * vec4(transformed, 1.0) + vec4(shN * ${off.toFixed(3)}, 0.0)); vShP = sp.xyz * 0.5 + 0.5; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          uniform sampler2D uShTex; uniform vec2 uShPx; uniform float uShBias, uShMin; varying vec3 vShP;
          float shadowLook() {
            if (vShP.x < 0.0 || vShP.x > 1.0 || vShP.y < 0.0 || vShP.y > 1.0) return 1.0;
            vec2 t = vShP.xy / uShPx - 0.5, i = floor(t), fr = t - i; vec2 b = (i + 0.5) * uShPx;
            float z = vShP.z - uShBias;
            float a = step(z, texture2D(uShTex, b).r), bb = step(z, texture2D(uShTex, b + vec2(uShPx.x, 0.0)).r);
            float cc = step(z, texture2D(uShTex, b + vec2(0.0, uShPx.y)).r), d = step(z, texture2D(uShTex, b + uShPx).r);
            return mix(mix(a, bb, fr.x), mix(cc, d, fr.x), fr.y);
          }`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { float shv = mix(uShMin, 1.0, shadowLook()); reflectedLight.directDiffuse *= shv; reflectedLight.directSpecular *= shv; }`);
    };
    return material;
  }
  return { U, patch, draw };
}
