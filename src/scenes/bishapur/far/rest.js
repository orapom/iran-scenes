// While the eye stands still (the opening view most of all, and whoever stops to look): what stands behind walls, columns and hills is left out, and of the things set up many times only the copies
// that really stand in the picture are drawn (./set-cells.js, rest()). The picture stays the same: nothing that can be seen goes. Measured on the opening view at phone size, 26 Dec 2026: a quarter of the
// triangles of the cells in sight belonged to cells that nobody can see, and an upright picture cuts through cells that reach far beyond its sides.
// How it is found out, once for each stand: the large still meshes (land, walls, mountains, columns) are drawn alone into a small depth picture, without colour; then the graphics card is asked for
// every cell's box, made larger by what the eye's slow breathing can uncover, whether any point of it lies in front of that. The answers come some pictures later; until then all is drawn as before. People,
// beasts, leaves and stones never count as standing in front: they move, or have holes. Moving on or turning brings everything back in that same picture: what one moves with lies ready beside it.
import { FrontSide, Mesh, Quaternion, Scene, ShaderMaterial, Vector3, WebGLRenderTarget, Matrix4, Frustum, NearestFilter } from 'three';

const STILL = 450, NEAR = 0.09, TURN = 0.0015, ASK = 800, EACH = 260, NEXT = 3.5;   // ms until one counts as standing; metres and radians the eye may breathe; ms until the boxes are asked for; boxes a picture; metres off: the nearest thing that hides others
const P = new Matrix4(), v = new Vector3();

export function resting(renderer) {
  const eye = new Vector3(1e9, 0, 0), q = new Quaternion(), proj = new Float64Array(3), frame = new Frustum(); let px = 0, since = 0, hides = null, run = null, drops = 0, dead = false, asked = 0, last = 0, again = 0;
  // on: one stands still; stand: number of this standing place; mask: number of the last hiding that holds (none after a change); id: goes up when more is known about it; free: sets that may be laid anew in this picture; frame: what the picture holds, a little widened
  const R = { on: false, stand: 0, id: 0, mask: 1, free: 0, frame, eye, off: false };
  const moved = (keep) => { R.id++; R.mask++; hides = null; stop(); if (!keep) { R.stand++; drops = again = 0; since = performance.now(); R.on = false; } };
  const stop = () => { if (!run) return; run.dead = true; for (const o of run.list) if (o.q) renderer.getContext().deleteQuery(o.q); run.depth?.dispose(); run = null; };

  // each picture, before anything is chosen. now: at once, without waiting (the first picture)
  R.look = (camera, S, now = false) => {
    if (R.off || dead) { R.on = false; return; } const e = camera.projectionMatrix.elements; v.setFromMatrixPosition(camera.matrixWorld);
    const same = v.distanceTo(eye) < NEAR && 2 * Math.acos(Math.min(1, Math.abs(q.dot(camera.quaternion)))) < TURN && Math.abs(e[0] / proj[0] - 1) < 1e-4 && Math.abs(e[5] / proj[1] - 1) < 1e-4 && Math.abs(e[8] - proj[2]) < 1e-4 && Math.abs(S.px / px - 1) < 0.07;
    if (!same) {  eye.copy(v); q.copy(camera.quaternion); proj[0] = e[0]; proj[1] = e[5]; proj[2] = e[8]; px = S.px; moved(); }
    else if (hides && hides.some((h) => h.e.view !== h.view || h.view.stale || !shown(h.e.m))) { moved(true); if (++drops > 4) hides = null; }   // (what stood in front has gone or changed)
    R.free = now ? 1e9 : 2; S.prep = performance.now() - since > 1500 ? 1 : 0; if (!R.on && (now || performance.now() - since > STILL)) { R.on = true; P.copy(camera.projectionMatrix); P.elements[0] *= 0.98; P.elements[5] *= 0.98; frame.setFromProjectionMatrix(P.multiply(camera.matrixWorldInverse)); }
  };
  const shown = (m) => { for (let p = m; p; p = p.parent) if (!p.visible) return false; return true; };

  const calm = () => renderer.getContext().__waits?.calm() ?? true;   // (while shaders are being linked every question to the card would wait for them: src/shader-wait.js)
  // after a picture: known, sets: what ./index.js has (its meshes in cells; all views of things set up many times)
  R.ask = (camera, known, sets) => {
    // who stands and looks gets the pictures too: shaders nobody waits for come as slowly as while one walks (one in 1.2 s), those of things in the picture and of a part waited for at once as before. (The engine says walk(false) before
    // each picture of a stand, this comes after it: so it holds between two pictures, when the next shader is begun. All at once they halved the pictures for some 25 s after each jump, 26 Dec 2026)
    renderer.getContext().__waits?.walk?.(true);
    if (!R.on || dead) return; if (run) { if (run.step) run.step(); else answers(); return; } const t = performance.now(); let many = sets.length; for (const e of known.values()) if (e.view) many++; if (drops > 4 || t - since < ASK || (hides && (many === asked || t - last < 3000 || again > 6))) return; if (!calm()) return; if (hides) again++; asked = many; last = t;   // (once more when new parts have come)
    // (the boxes are gathered a few ms a picture: the first time every corner is looked at)
    const list = [], meshes = [...known.values()].filter((e) => e.view?.light && e.view.k && !e.view.stale && shown(e.m)), all = [...meshes, ...sets]; let at = 0;
    run = { list, step: () => { for (const t0 = performance.now(); at < all.length;) { const o = all[at++]; if (o.m) { if (o.view?.light && !o.view.stale) o.view.boxes(o.m, list, frame); } else o.boxes(list, frame); if (performance.now() - t0 > 4) return; } start(camera, known, list); } };
  };
  const start = (camera, known, list) => {
    const front = []; for (const e of known.values()) { const { m, view } = e; if (view?.light && view.k && !view.stale && !m.isInstancedMesh && m.material.side === FrontSide && still(m) && m.geometry === e.g && shown(m)) front.push({ e, view }); }
    if (!front.length || !list.length) { hides = []; run = null; return; }
    const cam = camera.clone(); cam.matrixWorld.copy(camera.matrixWorld); cam.matrixWorldInverse.copy(camera.matrixWorldInverse); cam.matrixWorldAutoUpdate = cam.matrixAutoUpdate = false;
    run = { front, list, cam, at: 0, depth: null, stand: R.stand }; const mine = run; setTimeout(() => { if (!mine.dead && !dead) picture(mine); });
  };
  const still = (m) => { const t = m.material; return !t.transparent && !t.alphaTest && !t.alphaHash && t.depthWrite && !t.isShaderMaterial && !m.userData.moves && !t.userData.moves && !t.userData.holes; };

  let plain = null, prog = null, vao = null, uM, uL, uH;
  function picture(r) {   // the still things' depth alone
    plain ??= new ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'void main() { gl_FragColor = vec4(1.); }', side: FrontSide, colorWrite: false });
    const s = new Scene(), c = renderer.domElement, f = renderer.getPixelRatio() > 1.4 ? 0.5 : 1; s.matrixWorldAutoUpdate = false; r.depth = new WebGLRenderTarget(Math.ceil(c.width * f), Math.ceil(c.height * f), { minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false, depthBuffer: true });
    for (const { e, view } of r.front) { const m = new Mesh(view.light, [plain]); m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.matrixWorld.copy(e.m.matrixWorld); m.frustumCulled = false; s.add(m); }
    const was = renderer.getRenderTarget(), sm = renderer.shadowMap, need = sm.needsUpdate, auto = sm.autoUpdate, clear = renderer.autoClear; sm.needsUpdate = sm.autoUpdate = false; renderer.autoClear = true; renderer.setRenderTarget(r.depth); renderer.render(s, r.cam); renderer.setRenderTarget(was); renderer.autoClear = clear; sm.needsUpdate = need; sm.autoUpdate = auto;
  }
  function boxes(r) {   // some hundred boxes against it
    const gl = renderer.getContext(); if (!prog) {
      const part = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }; prog = gl.createProgram();
      gl.attachShader(prog, part(gl.VERTEX_SHADER, '#version 300 es\nuniform mat4 M; uniform vec3 lo, hi; const int id[36] = int[36](0,1,2,2,1,3,4,6,5,5,6,7,0,4,1,1,4,5,2,3,6,6,3,7,0,2,4,4,2,6,1,5,3,3,5,7); void main() { int c = id[gl_VertexID]; gl_Position = M * vec4(mix(lo, hi, vec3(c & 1, (c >> 1) & 1, (c >> 2) & 1)), 1.); }'));
      gl.attachShader(prog, part(gl.FRAGMENT_SHADER, '#version 300 es\nprecision mediump float; out vec4 o; void main() { o = vec4(1.); }')); gl.linkProgram(prog); vao = gl.createVertexArray(); return; }   // (looked at in the next picture)
    if (!uM) { if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('rest: no box program'); R.off = true; stop(); return; } uM = gl.getUniformLocation(prog, 'M'); uL = gl.getUniformLocation(prog, 'lo'); uH = gl.getUniformLocation(prog, 'hi'); }
    const was = renderer.getRenderTarget(); renderer.setRenderTarget(r.depth); P.multiplyMatrices(r.cam.projectionMatrix, r.cam.matrixWorldInverse); gl.useProgram(prog); gl.bindVertexArray(vao); gl.uniformMatrix4fv(uM, false, P.elements);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.colorMask(false, false, false, false); for (const k of [gl.CULL_FACE, gl.BLEND, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.POLYGON_OFFSET_FILL]) gl.disable(k);
    const end = Math.min(r.list.length, r.at + EACH), lo = new Float32Array(3), hi = new Float32Array(3); v.setFromMatrixPosition(r.cam.matrixWorld);
    for (; r.at < end; r.at++) {
      const b = r.list[r.at], [x0, y0, z0, x1, y1, z1] = b.box, dx = Math.max(x0 - v.x, v.x - x1, 0), dy = Math.max(y0 - v.y, v.y - y1, 0), dz = Math.max(z0 - v.z, v.z - z1, 0), d = Math.hypot(dx, dy, dz), g = 0.2 + (d + Math.hypot(x1 - x0, y1 - y0, z1 - z0)) * NEAR / NEXT;
      if (d < g + r.cam.near + 1) continue;   // (one stands in it, or nearly)
      lo[0] = x0 - g; lo[1] = y0 - g; lo[2] = z0 - g; hi[0] = x1 + g; hi[1] = y1 + g; hi[2] = z1 + g; b.q = gl.createQuery(); gl.uniform3fv(uL, lo); gl.uniform3fv(uH, hi); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, b.q); gl.drawArrays(gl.TRIANGLES, 0, 36); gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE);
    }
    gl.depthMask(true); gl.colorMask(true, true, true, true); gl.bindVertexArray(null); renderer.resetState(); renderer.setRenderTarget(was);
  }
  function answers() {   // asked for picture by picture; none is waited for
    const r = run, gl = renderer.getContext(); if (!r.depth || r.wait) return; if (!calm()) return; if (r.at < r.list.length) { r.wait = true; setTimeout(() => { r.wait = false; if (!r.dead && !dead) boxes(r); }); return; }
    r.seen ??= 0; for (; r.seen < r.list.length; r.seen++) { const b = r.list[r.seen]; if (!b.q) continue; if (!gl.getQueryParameter(b.q, gl.QUERY_RESULT_AVAILABLE)) return; b.hid = !gl.getQueryParameter(b.q, gl.QUERY_RESULT); }
    let n = 0; for (const b of r.list) { const w = b.view; if (w.turn !== b.turn) continue; if (w.hidRun !== r) { w.hidRun = r; w.hidAt = R.mask; w.hid = new Uint8Array(w.n ?? w.cells.length); } if (b.hid) { w.hid[b.i] = 1; n++; } }
    R.found = [n, r.list.length]; hides = r.front; stop(); R.id++;
  }
  R.front = () => (hides || []).map(({ e }) => `${e.m.name || e.m.parent?.name} [${e.m.material.name || e.m.material.type}]`);   // (for looking into it)
  R.gone = () => { stop(); dead = true; R.on = false; plain?.dispose(); if (prog) { const gl = renderer.getContext(); gl.deleteProgram(prog); gl.deleteVertexArray(vao); } };
  return R;
}
