// A map of the highest surface seen from straight above, around the camera: where rain and snow land, and what is
// under a roof (a surface lower than the top surface over it is sheltered: no snow, no rain, a dry floor under an
// arcade or a bridge's arches). Rendered once with an orthographic camera looking down (and again only when the
// camera has moved far, in explore mode). Heights are packed into 16 bits of an ordinary RGBA8 target (no float
// extension needed, works on phones): r = high byte, g = low byte, over [lo, hi] of the scene's bounds.
//
//   const sh = makeShelter(renderer); sh.update(scene, camera, force) → true when re-rendered
//   sh.U: { uHMap, uHMapBox (x0, z0, size, one cell), uHMapY (lo, hi) } for shaders; GLSL in HMAP_GLSL
import { Vector3, WebGLRenderTarget, OrthographicCamera, ShaderMaterial, Vector4, Vector2, Box3, Sphere, NearestFilter, LinearFilter, Color, DoubleSide } from 'three';

export const HMAP_GLSL = `
  uniform sampler2D uHMap; uniform vec4 uHMapBox; uniform vec2 uHMapY; uniform float uHMapFloor;
  // the top surface's height at world (x, z); far below everything outside the map
  float topAt(vec2 xz){
    vec2 uv = (xz - uHMapBox.xy) / uHMapBox.z;
    if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return -1e5;
    uv.y = 1.0 - uv.y;   // the map was drawn looking down with screen-up = world -z
    vec4 c = texture(uHMap, uv);
    float v = (c.r * 255.0 * 256.0 + c.g * 255.0) / 65535.0;
    return c.a < 0.5 ? -1e5 : max(uHMapFloor, mix(uHMapY.x, uHMapY.y, v));
  }
  // 0 under a roof, 1 open to the sky (soft over ~0.6 m); outside the map: open
  // up: the surface's own slope (its normal's y): on a steep one the next cell of the map stands higher, not a roof
  float openSky(vec3 wp, float up){
    float t = topAt(wp.xz); if (t < -1e4) return 1.0;
    float b = min(uHMapBox.w * sqrt(max(1.0 - up * up, 0.0)) / max(up, 0.12), 5.0);
    return smoothstep(-0.9 - b, -0.3 - b, wp.y - t);
  }`;

const heightMat = () => new ShaderMaterial({
  side: DoubleSide,
  uniforms: { lo: { value: 0 }, hi: { value: 1 } },
  vertexShader: `varying float vY; void main(){ vec4 p = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    vec4 w = modelMatrix * p; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform float lo, hi; varying float vY; void main(){
    float v = clamp((vY - lo) / (hi - lo), 0.0, 1.0) * 65535.0;
    float hb = floor(v / 256.0), lb = v - hb * 256.0;
    gl_FragColor = vec4(hb / 255.0, floor(lb) / 255.0, 0.0, 1.0); }`,
});

export function makeShelter(renderer, { size = 512, span = 420 } = {}) {
  const rt = new WebGLRenderTarget(size, size, { minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: true, generateMipmaps: false });
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  const mat = heightMat();
  const U = { uHMap: { value: rt.texture }, uHMapBox: { value: new Vector4(0, 0, 1, 0) }, uHMapY: { value: new Vector2(0, 1) }, uHMapFloor: { value: -1e5 } };   // uHMapFloor: a waterline nothing falls below
  const box = new Box3(), ball = new Sphere(), at = new Vector2(1e9, 1e9), clearC = new Color(0, 0, 0);
  let bounds = null, done = false, warm = 0;
  // what does not stop rain: the sky, the air, glows, sprites, lines and points, see-through sheets with no cut-out
  const skip = (o) => {
    if (o.isPoints || o.isLine || o.isSprite || o.userData?.noShelter) return true;
    if (!o.isMesh) return false;
    if (o.renderOrder < 0) return true;
    const ms = [].concat(o.material || []);
    return ms.every((m) => !m || m.visible === false || m.side === 1 /* BackSide */ || (m.transparent && !(m.alphaTest > 0)) || m.depthWrite === false || m.blending === 2 /* Additive */ || m.colorWrite === false);
  };
  function render(scene, center) {
    scene.updateMatrixWorld();
    if (!bounds) {
      // only the heights count. A shape known already is taken as known, and one whose known ball lies between the heights found so far cannot change them: measuring every
      // shape of a scene anew held the page 6-8 s at the first rain after a long walk (arrays let go are read back from the card for it)
      box.makeEmpty(); const rest = [];
      const take = (g, o) => { const b = g.boundingBox.clone().applyMatrix4(o.matrixWorld); if (isFinite(b.min.y) && b.max.y - b.min.y < 5000) box.union(b); };
      scene.traverse((o) => { if (!o.isMesh || skip(o)) return; const g = o.geometry; if (g.boundingBox) take(g, o); else rest.push(o); });
      const radius = (o) => o.geometry.boundingSphere?.radius || 0; rest.sort((a, b) => radius(b) - radius(a));   // the largest first: they set the heights, the many small ones are then inside
      for (const o of rest) {
        const g = o.geometry; if (!g.boundingBox) { if (g.boundingSphere) { ball.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (ball.center.y - ball.radius >= box.min.y && ball.center.y + ball.radius <= box.max.y) continue; } g.computeBoundingBox?.(); }
        if (g.boundingBox) take(g, o);
      }
      bounds = { lo: Math.max(-2000, box.min.y - 1), hi: Math.min(4000, box.max.y + 2) };
    }
    const half = span / 2;
    // the map snaps to its own texels, so a re-render after a move does not shimmer
    const px = span / size, cx = Math.round(center.x / px) * px, cz = Math.round(center.z / px) * px;
    cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half;
    cam.position.set(cx, bounds.hi + 5, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, bounds.lo - 5, cz);
    cam.near = 1; cam.far = bounds.hi - bounds.lo + 12; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    // looking down with up = -z: screen x → world +x, screen up → world -z (topAt flips v back)
    scene.updateMatrixWorld();
    mat.uniforms.lo.value = bounds.lo; mat.uniforms.hi.value = bounds.hi;
    const hidden = [];
    scene.traverse((o) => { if (o.visible && skip(o)) { o.visible = false; hidden.push(o); } });
    const prevO = scene.overrideMaterial, prevRT = renderer.getRenderTarget(), prevFog = scene.fog, prevBg = scene.background;
    const prevClear = renderer.getClearColor(new Color()), prevA = renderer.getClearAlpha(), prevAuto = renderer.autoClear;
    scene.overrideMaterial = mat; scene.fog = null; scene.background = null;
    renderer.setRenderTarget(rt); renderer.setClearColor(clearC, 0); renderer.autoClear = true; renderer.clear();
    renderer.render(scene, cam);
    renderer.setRenderTarget(prevRT); renderer.setClearColor(prevClear, prevA); renderer.autoClear = prevAuto;
    scene.overrideMaterial = prevO; scene.fog = prevFog; scene.background = prevBg;
    for (const o of hidden) o.visible = true;
    // texture v = 0 at the bottom of the render = world z = cz + half (screen bottom is +z with up = -z)
    U.uHMapBox.value.set(cx - half, cz - half, span, px);
    U.uHMapY.value.set(bounds.lo, bounds.hi);
    at.set(cx, cz); done = true;
  }
  return {
    U, rt, mat,
    // the map's centre follows the point the view looks at (a fixed view: once); re-render when that has moved a quarter
    update(scene, center, force) {
      // the first draws may come out empty while the GPU still compiles the height shader: draw a few frames over
      if (!force && done && warm >= 4 && Math.hypot(center.x - at.x, center.z - at.y) < span * 0.22) return false;
      warm++;
      render(scene, center); return true;
    },
    // how far the view's subject stands: rays through the middle of the frame marched over the map's heights (read back
    // once); a ray that leaves the map over the land counts as `far`; the sky's rays do not count. null: nothing hit
    subject(camera, far = 600) {
      if (!done || warm < 4) return null;
      const px = new Uint8Array(size * size * 4); renderer.readRenderTargetPixels(rt, 0, 0, size, size, px);
      const { x: x0, y: z0 } = U.uHMapBox.value, lo = U.uHMapY.value.x, hi = U.uHMapY.value.y, d = new Vector3(), o = camera.position, ds = [];
      const top = (x, z) => { const i = Math.floor((x - x0) / span * size), j = size - 1 - Math.floor((z - z0) / span * size); if (i < 0 || j < 0 || i >= size || j >= size) return null; const k = (j * size + i) * 4; return px[k + 3] < 128 ? -1e5 : lo + (hi - lo) * (px[k] * 256 + px[k + 1]) / 65535; };
      for (const nx of [-0.6, -0.3, 0, 0.3, 0.6]) for (const ny of [-0.3, -0.12, 0.05, 0.2]) {
        d.set(nx, ny, 0.5).unproject(camera).sub(o).normalize(); let hit = null, t = 3;
        for (; t < span; t += Math.max(0.4, t * 0.01)) { const h = top(o.x + d.x * t, o.z + d.z * t); if (h == null) break; if (o.y + d.y * t < h) { hit = t; break; } }
        if (hit != null) ds.push(hit); else if (d.y < 0.02) ds.push(far);
      }
      if (!ds.length) return null; ds.sort((a, b) => a - b); return ds[Math.floor(ds.length * 0.6)];
    },
    reset() { bounds = null; done = false; warm = 0; },
    dispose() { rt.dispose(); mat.dispose(); },
  };
}
