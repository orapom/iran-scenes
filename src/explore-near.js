// The near plane while flying in explore mode (src/explore.js). Walking needs a small one (0.05-0.3 m), but from high up
// that leaves too little depth precision and thin layers (paving on earth, joints, carpets) flicker. So in the air it is
// raised with the height above the ground, and held back by the distance to whatever is around, so a dome, a roof or a
// minaret flown past is never cut open. What is around is read from one top-down picture of the whole scene: the highest
// thing in each column of air, everything under it taken as solid (which can only make the plane smaller, never too big).
import { Color, OrthographicCamera, WebGLRenderTarget, ShaderMaterial, DoubleSide, BackSide, NearestFilter, Mesh, InstancedMesh, BufferGeometry, Float32BufferAttribute } from 'three';

const PER_METRE = 0.03, MOST = 4, SAFE = 0.5, OVER = 400;   // near = 0.03 x height, at most 4 m, at most half the distance to anything
// (the corner of a wide picture looks through the near plane 1.7 times as far off as its middle: half is on the safe side)

// the material both look-downs draw with (the ground's in explore.js too): the height of each point between y0 and y1, in 24 bits.
// One per renderer and kept: set its uniforms before each drawing
const KEPT = new WeakMap();
export function heights(renderer) {
  let mat = KEPT.get(renderer); if (mat) return mat;
  mat = new ShaderMaterial({ side: DoubleSide, uniforms: { y0: { value: 0 }, y1: { value: 1 } },
    vertexShader: `varying float vY; void main(){ vec4 p = vec4(position, 1.0);
      #ifdef USE_INSTANCING
      p = instanceMatrix * p;
      #endif
      p = modelMatrix * p; vY = p.y; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform float y0, y1; varying float vY; void main(){
      float v = floor(clamp((vY - y0) / (y1 - y0), 0.0, 1.0) * 16777215.0);
      float r = floor(v / 65536.0); float g = floor((v - r * 65536.0) / 256.0); float b = v - r * 65536.0 - g * 256.0;
      gl_FragColor = vec4(r / 255.0, g / 255.0, b / 255.0, 1.0); }` });
  KEPT.set(renderer, mat); return mat;
}
export const heightOf = (px, s, y0, y1) => y0 + ((px[s] * 65536 + px[s + 1] * 256 + px[s + 2]) / 16777215) * (y1 - y0);

// The page may ask the graphics card something (a picture back, the names in a shader) without waiting only when the card's queue is empty, between
// two pictures: at any other moment, however little it is, it waits for all that is queued (up to 100 ms). `f(ms)` is called at such moments until it
// gives true; a step a frame. A card that every picture keeps busy to the end never gets there: then the engine leaves out a picture or two
// (`resting`, asked for each frame), or where it cannot, one wait it is. `now()`: true when it is wanted at once.
const REST = new WeakMap(); export const resting = (renderer) => { const until = REST.get(renderer); if (!until) return false; if (performance.now() < until) return true; REST.delete(renderer); return false; };
// `soon()`: somebody stands waiting for it: then it is asked as soon as what this very job asked of the card is done, a picture or two later (a card that is
// never quiet cost 13 to 40 pictures each time, twice a floor: most of a minute before the first step on a phone, 25 Dec 2026).
export function* idle(renderer, f, now = () => false, soon = () => false) {
  const gl = renderer.getContext(); let frame = 0, dry = 0, sync = null, timer = 0, end = false, n = 0;
  const drop = () => { if (sync) gl.deleteSync(sync); sync = null; }, rest = (on) => { if (on) REST.set(renderer, performance.now() + 150); else REST.delete(renderer); };
  const calm = () => gl.__waits?.calm() ?? true, t0 = performance.now();   // (no shader is being linked: shader-wait.js; a reading would wait for it)
  const run = (ms) => { dry = 0; end = !!f(ms); };
  function look(k) {   // after a picture: is everything asked for done, before the next one begins?
    timer = 0; if (end || k !== frame) return;
    if (!sync) { sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } else if (gl.clientWaitSync(sync, 0, 0) !== gl.TIMEOUT_EXPIRED && calm()) { drop(); run(4); if (++n > 1 || end) rest(false); if (end) return; }
    timer = setTimeout(look, 1, k);
  }
  let mine = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
  try {
    while (!end) {
      if (!gl.fenceSync || now()) { while (!f(Infinity)); break; }
      if (soon()) { if ((!mine || gl.getSyncParameter(mine, gl.SYNC_STATUS) === gl.SIGNALED) && (calm() || performance.now() - t0 > 10000)) { run(12); if (end) break; } yield null; continue; }
      if (dry > 2) calm(); drop(); frame++; clearTimeout(timer); timer = setTimeout(look, 0, frame);
      yield null;
      if (!end && ++dry > 12) { if (dry > 40) { if (calm() || dry > 400) run(8); } else if (dry % 14 === 13) { n = 0; rest(true); } }
    }
  } finally { end = true; rest(false); clearTimeout(timer); drop(); if (mine) gl.deleteSync(mine); mine = null; }
}

// what was drawn into `rt` back into `out` (4 bytes a pixel) while the view goes on: first copied on the card, then fetched in strips
export function* readBack(renderer, rt, nx, nz, out, now = () => false, soon = () => false) {
  const gl = renderer.getContext(), size = nx * nz * 4, STRIP = 1 << 20;
  if (!gl.fenceSync || now()) { renderer.readRenderTargetPixels(rt, 0, 0, nx, nz, out); return; }
  const was = renderer.getRenderTarget(), pbo = gl.createBuffer(); let at = 0;
  renderer.setRenderTarget(rt); renderer.state.bindFramebuffer(gl.FRAMEBUFFER, renderer.properties.get(rt).__webglFramebuffer);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, size, gl.STREAM_READ); gl.readPixels(0, 0, nx, nz, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  renderer.setRenderTarget(was);
  try {
    yield* idle(renderer, (ms) => {
      const t0 = performance.now(); let more = ms > 4 ? 8 : 0; gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo);   // (once it has waited, at least 8 strips)
      do { const n = ms === Infinity ? size - at : Math.min(STRIP, size - at); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, at, out, at, n); at += n; } while (at < size && (performance.now() - t0 < ms || --more > 0));
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); return at >= size;
    }, now, soon);
  } finally { gl.deleteBuffer(pbo); }
}

// have the shaders of an override material made beside the page, for plain and for instanced meshes drawn into `rt`; false until
// they are there (otherwise the first drawing waits for them, a tenth of a second and more)
export function* shadersOf({ scene, renderer }, mat, cam, rt, soon) {
  if (!renderer.getContext().getExtension('KHR_parallel_shader_compile')) return;
  const g = new BufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, new Float32BufferAttribute(new Float32Array(9), 3));
  const two = [new Mesh(g, mat), new InstancedMesh(g, mat, 1)], was = renderer.getRenderTarget();
  renderer.setRenderTarget(rt); try { for (const o of two) renderer.compile({ traverse: (f) => f(o), traverseVisible() {} }, cam, scene); } finally { renderer.setRenderTarget(was); }
  const P = [...(renderer.properties.get(mat).programs?.values() || [])];
  const W = renderer.getContext().__waits;
  try { for (let n = 0; n < 300 && P.some((p) => p.program && !p.isReady()); n++) { W?.hurry(!!soon?.(), P); yield false; } } finally { W?.hurry(false, P); }
  yield* idle(renderer, () => { const p = P.pop(); if (p?.program) p.getUniforms(); return !P.length; }, undefined, soon);
  two[1].dispose(); g.dispose();
}

// top(x, z)... of the scene over the box [x0, z0, x1, z1] (world metres), seen from `y1` down to `y0`; `skip`: objects left out
// Made a few milliseconds at a time (a generator: call next() once a frame until done), as sending everything to the
// graphics card at once would stop the picture for a second; what comes back is null until then.
export function* skyline({ scene, renderer }, [x0, z0, x1, z1], y0, y1, layer, skip = [], ms = 4) {
  const W = x1 - x0, D = z1 - z0, px = Math.max(0.25, Math.max(W, D) / 1024), nx = Math.ceil(W / px), nz = Math.ceil(D / px);
  const cam = new OrthographicCamera(-nx * px / 2, nx * px / 2, nz * px / 2, -nz * px / 2, 0, y1 - y0 + OVER);   // (from well above y1: what stands taller than that counts as y1, instead of being cut open)
  cam.position.set(x0 + nx * px / 2, y1 + OVER, z0 + nz * px / 2); cam.up.set(0, 0, -1); cam.lookAt(cam.position.x, y0, cam.position.z); cam.layers.set(layer); cam.updateMatrixWorld();
  const mat = heights(renderer);
  const todo = [], none = () => {};
  scene.traverseVisible((o) => {
    if (!o.isMesh || skip.includes(o) || o.layers.isEnabled(layer)) return;
    const m = [].concat(o.material); if (m.every((q) => !q || q.visible === false || q.side === BackSide || (q.transparent && !q.depthWrite))) return;   // skies, glows, unseen copies
    todo.push(o);
  });
  const rt = new WebGLRenderTarget(nx, nz, { minFilter: NearestFilter, magFilter: NearestFilter }), out = new Uint8Array(nx * nz * 4), calls = todo.length;
  let clear = true, n = 4;
  try {
    for (const _ of shadersOf({ scene, renderer }, mat, cam, rt)) yield null;
    while (todo.length) {
      const t0 = performance.now();
      do {
        const some = todo.splice(0, n), hooks = [], t1 = performance.now();
        for (const o of some) { o.layers.enable(layer);
          if (Object.getOwnPropertyDescriptor(o, 'onBeforeRender')?.writable) { hooks.push([o, o.onBeforeRender]); o.onBeforeRender = none; } }   // (mirrors, levels of detail: not for this picture; an accessor, as the people's, is left alone)
        const was = { rt: renderer.getRenderTarget(), ov: scene.overrideMaterial, cc: renderer.getClearColor(new Color()), ca: renderer.getClearAlpha(), ac: renderer.autoClear, au: renderer.shadowMap.autoUpdate, nu: renderer.shadowMap.needsUpdate, hook: scene.onBeforeRender, bg: scene.background, mu: scene.matrixWorldAutoUpdate };
        renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = renderer.autoClear = scene.matrixWorldAutoUpdate = false; mat.uniforms.y0.value = y0; mat.uniforms.y1.value = y1; scene.overrideMaterial = mat; scene.onBeforeRender = none; scene.background = null;
        try { renderer.setRenderTarget(rt); if (clear) { renderer.setClearColor(0, 0); renderer.clear(); clear = false; } renderer.render(scene, cam); }
        finally {
          renderer.setRenderTarget(was.rt); renderer.setClearColor(was.cc, was.ca); renderer.autoClear = was.ac; scene.overrideMaterial = was.ov; scene.onBeforeRender = was.hook; scene.background = was.bg; scene.matrixWorldAutoUpdate = was.mu; renderer.shadowMap.autoUpdate = was.au; renderer.shadowMap.needsUpdate = was.nu;
          for (const o of some) o.layers.disable(layer); for (const [o, f] of hooks) o.onBeforeRender = f;
        }
        n = performance.now() - t1 < ms / 3 ? Math.min(256, n * 2) : Math.max(1, n >> 1);
      } while (todo.length && performance.now() - t0 < ms);
      yield null;
    }
    yield* readBack(renderer, rt, nx, nz, out);
  } finally { rt.dispose(); }
  // the highest in each square of about 2 m; a column where nothing at all was seen counts as solid to the top
  const k = Math.max(1, Math.round(2 / px)), c = k * px, mx = Math.ceil(nx / k), mz = Math.ceil(nz / k), top = new Float32Array(mx * mz).fill(-Infinity);
  for (let r = 0; r < nz; r++) { const j = ((nz - 1 - r) / k) | 0; for (let i = 0; i < nx; i++) {
    const s = (r * nx + i) * 4, y = out[s + 3] ? heightOf(out, s, y0, y1) : Infinity, q = j * mx + ((i / k) | 0); if (y > top[q]) top[q] = y;
  } }
  return { x0, z0, cell: c, nx: mx, nz: mz, top, calls };
}

// the distance from (x, y, z) to the nearest thing in the skyline, looked for as far as `far` metres (then: far)
export function clearance(M, x, y, z, far) {
  const c = M.cell, i0 = Math.floor((x - far - M.x0) / c), i1 = Math.floor((x + far - M.x0) / c), j0 = Math.floor((z - far - M.z0) / c), j1 = Math.floor((z + far - M.z0) / c);
  if (i0 < 0 || j0 < 0 || i1 >= M.nx || j1 >= M.nz) return 0;   // past the edge: nothing known
  let best = far * far;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const t = M.top[j * M.nx + i], dy = y > t ? y - t : 0; if (dy * dy >= best) continue;
    const cx = M.x0 + i * c, cz = M.z0 + j * c, dx = Math.max(cx - x, 0, x - cx - c), dz = Math.max(cz - z, 0, z - cz - c), d = dx * dx + dy * dy + dz * dz;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

// the near plane at (x, y, z), `up` metres above the ground
export function nearAt(M, x, y, z, up) {
  const want = Math.min(MOST, up * PER_METRE); if (!(want > 0)) return 0;
  return Math.min(want, SAFE * clearance(M, x, y, z, want / SAFE));
}
