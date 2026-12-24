// The room of the treasury: one thing alone in a soft light. By day the light comes from a high window on the left, by evening from a
// lamp on the right, as on the main page, where the shadows fall the other way at night. The room itself is the page's own stone
// (site/treasury.css): this canvas is clear and holds only the thing, the shadow it throws and a figure for scale. The light goes
// round with the visitor, so a thing is well lit from every side; a hanging thing keeps its wall and its light.
//   const room = makeRoom(canvas); await room.open(thing, module); room.night = 1; room.close();
import {
  WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, SpotLight, Color, Mesh, PlaneGeometry, BoxGeometry, SphereGeometry, ShadowMaterial, Group,
  MeshStandardMaterial, NeutralToneMapping, SRGBColorSpace, PCFShadowMap, PMREMGenerator, Vector3, Box3, Plane, Matrix4, OrthographicCamera, WebGLRenderTarget, MeshBasicMaterial, CanvasTexture, AdditiveBlending, CustomBlending, AddEquation, OneFactor, SrcAlphaFactor, ZeroFactor,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { partContext, countTris, sizeOf, paletteAt, partHooks } from '../lib/part.js';
import { ready } from '../lib/ready.js';
import { orbit } from './orbit.js';

const mix = (a, b, k) => a + (b - a) * k, R = Math.PI / 180, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DAY = { key: new Color('#fff1dc'), sky: new Color('#dfe9f2'), low: new Color('#a39c90') }, NIGHT = { key: new Color('#ffd6a0'), sky: new Color('#42567e'), low: new Color('#2b241c') };

function dispose(root) {
  root?.traverse((o) => {
    o.userData.dispose?.(); o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); o.shadow?.dispose?.();
    for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v && v.isTexture) v.dispose(); m.dispose?.(); }
  });
}

const painted = (k) => { const t = new CanvasTexture(k); t.colorSpace = SRGBColorSpace; return t; };
// a slab, a rug or a panel on the wall: the soft shade round a rectangle, on the side away from the light
function rectShade(w, h, s) { const K = 256, k = document.createElement('canvas'), W = w + 4 * s, H = h + 4 * s; k.width = K; k.height = Math.max(32, Math.min(1024, Math.round(K * H / W))); const g = k.getContext('2d'), u = K / W; g.filter = `blur(${Math.max(1, s * 0.75 * u).toFixed(1)}px)`; g.fillStyle = '#03080f'; g.fillRect(2 * s * u, 2 * s * u, w * u, h * u); const m = new Mesh(new PlaneGeometry(W, H), new MeshBasicMaterial({ map: painted(k), transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = -5; m.name = 'room'; m.userData.rect = s; return m; }
// triangles that lie wholly inside a box are left out (`cutout`): a thing hung before another thing
function cutOut(root, [a, b]) { const B = new Box3(new Vector3(...a), new Vector3(...b)), v = new Vector3(); root.updateMatrixWorld(true); root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh) return; const g = o.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, out = []; let cut = 0; for (let i = 0; i < n; i += 3) { let all = true; for (let j = 0; j < 3 && all; j++) all = B.containsPoint(v.fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(o.matrixWorld)); if (all) cut++; else for (let j = 0; j < 3; j++) out.push(ix ? ix.getX(i + j) : i + j); } if (cut) g.setIndex(out); }); }

// things of the palaces' rooms carry the light of a room of their own in their shader (white-palace/rooms/light.js): alone, they get this room's calm
// walls to mirror instead of a ceiling with a hard edge, and the eye where it really is
const WALLC = new Color('#9aa3aa'), CEILC = new Color('#a9b2b8');
function calm(root, camera) { const done = new Set(); root.traverse((o) => { for (const m of [].concat(o.material || [])) { if (!m.isMeshBasicMaterial || done.has(m) || !String(m.customProgramCacheKey?.()).startsWith('wpr:')) continue; done.add(m); const f = m.onBeforeCompile; m.onBeforeCompile = function (s, r) { f.call(this, s, r); Object.assign(s.uniforms, { uWallC: { value: WALLC }, uCeilC: { value: CEILC }, uEye: { value: camera.position } }); }; } }); }

// glows are added to what is behind them; this canvas is clear, so they must leave its clearness alone, or a black disc stands round every lamp by night
function glows(root) { root.traverse((o) => { for (const m of [].concat(o.material || [])) if (m.blending === AdditiveBlending) Object.assign(m, { blending: CustomBlending, blendEquation: AddEquation, blendSrc: m.premultipliedAlpha ? OneFactor : SrcAlphaFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor }); }); }

// the soft shade under something small whose own shadow cannot be drawn
function blob() { const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(14,24,34,1)'); q.addColorStop(0.35, 'rgba(14,24,34,.62)'); q.addColorStop(1, 'rgba(14,24,34,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: painted(k), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -5; m.name = 'room'; m.userData.blob = true; return m; }

export function makeRoom(canvas, { still = false, el = canvas, dpr = Math.min(devicePixelRatio || 1, 2) } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr); renderer.setClearColor(0x000000, 0); renderer.toneMapping = NeutralToneMapping; renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.localClippingEnabled = true;
  const pm = new PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.12).texture; pm.dispose();
  const camera = new PerspectiveCamera(26, 1, 0.05, 1000), hand = orbit(camera, el, { still }), col = paletteAt(0);
  let night = 0, goalNight = 0, view = null, turn = 0, T = 0, last = 0, raf = 0, insets = [0, 0, 0, 0], lampOn = false, dirty = true, W = 1, H = 1, lit = null;

  // ------------------------------------------------------------------ the light
  function light() {
    const v = view; if (!v) return; const { key, hemi, scene, c, r, lamp } = v, n = night, dim = lampOn ? mix(0.2, 0.1, n) : 1;
    const yaw = v.hung ? hand.home.yaw : hand.now.yaw, az = yaw + mix(-0.72, 0.8, n) * (v.hung ? 1.1 : 1), up = mix(0.86, 0.72, n) * (v.hung ? 0.8 : v.t.under ? -0.9 : 1);
    key.position.set(Math.sin(az) * Math.cos(up), Math.sin(up), Math.cos(az) * Math.cos(up)).multiplyScalar(r * 4).add(c); key.target.position.copy(c);
    key.color.lerpColors(DAY.key, NIGHT.key, n); key.intensity = mix(3.1, 2.5, n) * dim * v.gain; hemi.color.lerpColors(DAY.sky, NIGHT.sky, n); hemi.groundColor.lerpColors(DAY.low, NIGHT.low, n);
    hemi.intensity = mix(0.62, 0.42, n) * (lampOn ? 0.35 : 1) * v.gain; scene.environmentIntensity = mix(0.34, 0.24, n) * (lampOn ? 0.35 : 1);
    v.catchers.forEach((m) => { if (m.isSprite || m.userData.blob) { m.material.opacity = mix(0.4, 0.6, n); return; } if (m.userData.rect) { m.material.opacity = mix(0.42, 0.7, n); shade(v); return; } m.material.opacity = mix(0.34, 0.5, n) * (lampOn ? (v.hung ? 0.22 : 0.4) : 1); m.material.color.set(n > 0.5 ? 0x01030a : 0x1b2c3c); });
    if (lamp) lamp.visible = lampOn; paletteAt(n, col); renderer.shadowMap.needsUpdate = true; lit = yaw;
  }
  // the soft shade of a slab leans away from what lights it: the window, the evening lamp, or the lamp in the visitor's hand
  function shade(v) { const m = v.catchers.find((q) => q.userData.rect); if (!m) return; const s = m.userData.rect, F = v.face, x = lampOn ? -Math.sign(at.u || 1) * Math.min(1, 0.4 + Math.abs(at.u)) : mix(0.8, -0.8, night), y = lampOn ? -at.v * 0.7 - 0.3 : -0.8; m.position.copy(v.c).addScaledVector(F.n, -F.d / 2 - Math.max(0.003, v.r * 0.004)).addScaledVector(F.x, x * s).addScaledVector(F.y, y * s); }
  // the lamp one moves over a relief: u, v from -1 to 1 over its face
  const at = { u: -0.72, v: 0.42 };
  function lampTo(u, v) {
    const w = view; if (!w?.lamp) return; at.u = Math.max(-1.25, Math.min(1.25, u)); at.v = Math.max(-1.2, Math.min(1.2, v)); const f = w.face, h = Math.max(0.1, Math.min(f.w, f.h) * 0.34);
    w.lamp.position.copy(f.c).addScaledVector(f.x, at.u * f.w / 2).addScaledVector(f.y, at.v * f.h / 2).addScaledVector(f.n, f.d / 2 + h);
    w.lamp.target.position.copy(f.c).addScaledVector(f.x, at.u * f.w * 0.27).addScaledVector(f.y, at.v * f.h * 0.27); w.lamp.intensity = 26 * Math.pow(Math.max(f.h, Math.min(f.w, f.h * 2.4)) * 0.62, 2) / 4 * (w.t.lamp[2] ?? 1); renderer.shadowMap.needsUpdate = dirty = true; shade(w);
  }

  // ------------------------------------------------------------------ the frame
  function fit(v = view) {   // how far the eye stands so that the whole thing is in the free part of the picture
    const [t, r, b, l] = insets, w = Math.max(80, W - l - r), h = Math.max(80, H - t - b), tan = Math.tan(camera.fov * R / 2) * h / H;
    camera.setViewOffset(W, H, (r - l) / 2, (b - t) / 2, W, H); const s = v.span; return Math.max(s.h / 2 / tan, s.w / 2 / (tan * w / h)) * (v.t.room || (v.t.under ? 1.32 : 1.1)) + s.d / 2;
  }
  function resize(w = el.clientWidth, h = el.clientHeight, i = insets) { insets = i; if (!w || !h) return; W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (view) { hand.refit(fit()); hand.place(); } dirty = true; }
  function lens() { const d = hand.now.dist; camera.near = Math.max(0.004, d * 0.02); camera.far = d + view.r * 14 + 5; camera.updateProjectionMatrix(); }

  // ------------------------------------------------------------------ bringing a thing in
  async function open(t, make) {
    const my = ++turn; close(true); const scene = new Scene(); scene.environment = env;
    const ctx = partContext({ renderer, scene, camera, night: goalNight, still, place: t.place }); ctx.lights.hemi.intensity = 0; if (t.era) ctx.era = t.era;
    let out = await make(ctx); if (my !== turn) { if (out?.isObject3D) dispose(out); return null; }
    if (out?.isMaterial) out = panel(out, t);
    if (!out?.isObject3D) throw new Error('nothing was built');
    calm(out, camera); glows(out); if (t.mirror) out.traverse((o) => { for (const m of [].concat(o.material || [])) if (m.isMeshStandardMaterial && m.metalness > 0.7) { m.envMap = env; m.envMapIntensity = t.mirror; } }); if (t.cutout) cutOut(out, t.cutout); const root = new Group(); root.add(out); if (t.lay === 'hang') { root.rotation.x = Math.PI / 2; } if (t.lay === 'hang-y') { root.rotation.set(Math.PI / 2, 0, Math.PI / 2, 'YXZ'); } scene.add(root); root.updateMatrixWorld(true);
    if (t.only || t.hide) { const on = t.only && new RegExp(t.only), off = t.hide && new RegExp(t.hide); keepOnly(out, on, off); }
    const hooks = partHooks(root); camera.position.set(0, 1.5, 12); camera.lookAt(0, 1, 0); camera.updateMatrixWorld();
    // things that come late: their own promise, or the shared list (src/lib/ready.js); an inscription is fetched when it is first drawn
    const settle = async () => { for (let i = 0; i < 3; i++) { hooks.update(T, 0.016, camera); hooks.applyColors(col, goalNight); frameFor(root); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); await wait(30); } const own = []; root.traverse((o) => { if (o.userData.ready?.then) own.push(o.userData.ready); }); await Promise.race([Promise.all([...own, wait(60).then(ready)]), wait(20000)]); };
    try { await settle(); } catch (e) { if (my === turn) throw e; } if (my !== turn) { dispose(scene); return null; }
    if (t.only || t.hide) keepOnly(out, t.only && new RegExp(t.only), t.hide && new RegExp(t.hide));
    const v = view = stand(t, scene, root, hooks, ctx); hand.set(v.set); at.u = t.lamp?.[0] ?? -0.72; at.v = t.lamp?.[1] ?? 0.42; lampOn = !!t.lamp; hand.refit(fit(v)); if (still && v.set.walk) hand.back(); night = goalNight; if (v.lamp) lampTo(at.u, at.v); light(); hand.place(); lens();
    try { await Promise.race([renderer.compileAsync(scene, camera), wait(6000)]); } catch { /* made when first drawn */ } if (my !== turn) return null;
    draw(0.016); await wait(0); draw(0.016); return v;
  }
  function frameFor(root) { const s = sizeOf(root); if (s.box.isEmpty()) return; const c = s.box.getCenter(new Vector3()), r = s.box.getSize(new Vector3()).length() / 2; camera.position.copy(c).add(new Vector3(0, 0, r * 2.6 + 0.2)); camera.lookAt(c); camera.near = r * 0.01; camera.far = r * 8 + 10; camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
  // only the meshes under a name are shown (`only`), or all but some (`hide`); a thing that is one of many in its file
  function keepOnly(out, on, off) { const under = (o, q) => { for (; o && o !== out.parent; o = o.parent) if (q.test(o.name)) return true; return false; }; out.traverse((o) => { if (!(o.isMesh || o.isLine || o.isPoints || o.isSprite)) return; if ((on && !under(o, on)) || (off && under(o, off))) o.visible = false; }); }
  // a material is shown as a panel of its real size, set in a plain frame
  function panel(m, t) { const { w = 2, h = 2 } = t.panel || {}, g = new Group(), p = new Mesh(t.panel?.ball ? new SphereGeometry(w / 2, 128, 96) : new PlaneGeometry(w, h, 1, 1), m); p.receiveShadow = true; p.castShadow = true; g.add(p); if (m.userData?.applyColors) g.userData.applyColors = m.userData.applyColors; if (m.userData?.update) g.userData.update = m.userData.update; return g; }

  function boundsOf(root) { const box = new Box3(), b = new Box3(), M = new Matrix4(); root.updateWorldMatrix(true, true); root.traverse((o) => { if (!o.isMesh || !o.geometry || !o.visible || o.userData.noSize) return; for (let p = o.parent; p; p = p.parent) if (!p.visible && !p.parent?.isLOD) return; if (o.isInstancedMesh) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); b.copy(o.geometry.boundingBox).applyMatrix4(M); if (Math.abs(M.determinant()) > 1e-12) box.union(b.applyMatrix4(o.matrixWorld)); } } else { b.setFromObject(o, false); if (isFinite(b.min.x)) box.union(b); } }); return box; }
  // a bird or a fish takes its posture in the shader: its true bounds are read off two flat pictures of it, from the front and from the side
  function seenBox(root, scene) {
    const b = boundsOf(root), c = b.getCenter(new Vector3()), R = b.getSize(new Vector3()).length() * 0.75, N = 256, rt = new WebGLRenderTarget(N, N), cam = new OrthographicCamera(-R, R, R, -R, 0.01, R * 4), px = new Uint8Array(N * N * 4), out = [];
    for (const side of [0, 1]) {
      cam.position.copy(c).add(side ? new Vector3(R * 2, 0, 0) : new Vector3(0, 0, R * 2)); cam.lookAt(c); cam.updateMatrixWorld(); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); renderer.setRenderTarget(null);
      let x0 = N, x1 = 0, y0 = N, y1 = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (px[(y * N + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } if (x1 <= x0) { rt.dispose(); return b; } const m = (v) => (v / N * 2 - 1) * R; out.push([m(x0), m(x1), m(y0), m(y1)]);
    }
    rt.dispose(); const [f, s] = out; return new Box3(new Vector3(c.x + f[0], c.y + Math.min(f[2], s[2]), c.z - s[1]), new Vector3(c.x + f[1], c.y + Math.max(f[3], s[3]), c.z - s[0]));
  }
  function stand(t, scene, root, hooks, ctx) {
    const box = t.seen ? seenBox(root, scene) : boundsOf(root); if (t.box) { const q = new Box3(new Vector3(...t.box[0]), new Vector3(...t.box[1])); box.intersect(q); const P = [[1, 0, 0, -q.min.x], [-1, 0, 0, q.max.x], [0, 1, 0, -q.min.y], [0, -1, 0, q.max.y], [0, 0, 1, -q.min.z], [0, 0, -1, q.max.z]].map(([x, y, z, w]) => new Plane(new Vector3(x, y, z), w)); root.traverse((o) => { for (const m of [].concat(o.material || [])) { m.clippingPlanes = P; m.clipShadows = true; } }); }
    if (box.isEmpty()) box.set(new Vector3(-1, 0, -1), new Vector3(1, 2, 1));
    const c = box.getCenter(new Vector3()), s = box.getSize(new Vector3()), r = Math.max(0.05, s.length() / 2), hung = !!t.hung, yaw = (t.yaw || 0) * R, side = Math.abs(Math.sin(yaw)) > 0.7, fw = side ? s.z : s.x, fd = side ? s.x : s.z;
    root.traverse((o) => { if (!o.isMesh) return; if (!o.castShadow && !o.receiveShadow && !hung) o.receiveShadow = true; if (t.seen) o.castShadow = false; else if (!hung && !o.material?.transparent) o.castShadow = true; });
    const hemi = new HemisphereLight(0xffffff, 0x888888, 1), key = new DirectionalLight(0xffffff, 2); key.castShadow = true; const q = key.shadow.camera; q.left = q.bottom = -r * 1.25; q.right = q.top = r * 1.25; q.near = r; q.far = r * 8; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = r * 0.004; key.shadow.radius = 5; scene.add(hemi, key, key.target);
    const catchers = [], F = { x: new Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), y: new Vector3(0, 1, 0), n: new Vector3(Math.sin(yaw), 0, Math.cos(yaw)), w: fw, h: s.y, d: fd, c };
    const hold = (m) => { m.receiveShadow = true; m.renderOrder = -5; m.name = 'room'; scene.add(m); catchers.push(m); };
    const slab = hung && (!!t.slab);
    if (slab && !t.free) { const m = rectShade(fw, s.y, Math.min(fw, s.y) * 0.035 + Math.min(fd, 0.12) * 0.25); m.rotation.y = yaw; scene.add(m); catchers.push(m); }
    else if (hung) { const m = new Mesh(new PlaneGeometry(fw * 3 + 2, s.y * 3 + 2), new ShadowMaterial({ depthWrite: false })); m.position.copy(c).addScaledVector(F.n, -fd / 2 - Math.max(0.004, r * 0.006)); m.rotation.y = yaw; if (!t.free) hold(m); }
    else if (t.seen && !t.free) { const q = blob(); q.scale.set(s.x * 1.5, s.z * 1.25, 1); q.position.set(c.x, box.min.y - r * 0.001, c.z); scene.add(q); catchers.push(q); }
    else if (!t.free && !t.under && !t.hang) { const m = new Mesh(new PlaneGeometry(r * 14, r * 14), new ShadowMaterial({ depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(c.x, box.min.y - r * 0.001, c.z); hold(m); }
    let lamp = null; if (t.lamp) { lamp = new SpotLight('#ffdca8', 1, 0, 1.5, 0.5, 1.7); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = r * 0.002; lamp.shadow.camera.near = r * 0.02; lamp.shadow.camera.far = r * 5; scene.add(lamp, lamp.target); }
    const rr = Math.hypot(s.x, s.z) / 2, span = hung ? { w: fw, h: s.y, d: fd } : { w: Math.min(rr * 2, Math.max(s.x, s.z) * 1.16), h: s.y * 1.02 + rr * 0.2, d: 0 }, tris = countTris(root);
    const v = { t, scene, root, hooks, ctx, c, r, box, size: { w: fw, d: fd, h: s.y }, hung, key, hemi, lamp, catchers, face: F, span, tris, gain: t.gain || 1, figure: null };
    const tb = box.clone(), e = t.walk ? Math.max(0, fw / 2 - s.y * 1.1) : 0, walk = e ? { dist: Math.min(1, t.walk === true ? s.y * 3.2 / fw : t.walk), a: c.clone().addScaledVector(F.x, t.walkFrom === 'left' ? -e : e), b: c.clone().addScaledVector(F.x, t.walkFrom === 'left' ? e : -e), secs: Math.max(12, fw * 4) } : null; v.set = { walk, target: t.look ? new Vector3(...t.look) : c.clone(), dist: 5, yaw: yaw + (hung ? 0 : (t.turn ?? 24) * R), pitch: (t.pitch ?? (hung ? 0 : t.under ? -42 : t.hang ? -4 : 7)) * R, hung, front: !!t.front, box: tb, root, near: Math.max(0.05, Math.min(0.5, r * 0.07)), far: 100, low: t.under ? -1.5 : t.free || t.hang ? -1.2 : 0.005, high: t.under ? 0.4 : 1.45, hits: tris < 1.2e6 }; return v;
  }

  // ------------------------------------------------------------------ the figure for scale: a person of our own library in plain clay, or a hand
  async function figure(on, kind = 'person') {
    const v = view; if (!v) return; if (v.figure) { v.figure.visible = on; renderer.shadowMap.needsUpdate = dirty = true; if (on) refitFigure(v); else { v.span = v.span0 || v.span; again(); } return; } if (!on) return;
    const { scaleFigure } = await import('./figure.js'), f = await scaleFigure(kind); if (v !== view) { dispose(f); return; }
    v.figure = f; f.name = 'figure'; const b = new Box3().setFromObject(f), fw = b.max.x - b.min.x, gap = Math.max(fw * 0.35, Math.min(0.5, v.r * 0.12)), F = v.face, side = v.hung ? 0 : hand.home.yaw, x = v.hung ? F.x : new Vector3(Math.cos(side), 0, -Math.sin(side)), n = v.hung ? F.n : new Vector3(Math.sin(side), 0, Math.cos(side)), half = v.hung ? F.w / 2 : Math.hypot(v.size.w, v.size.d) / 2;
    f.position.set(v.c.x, v.hung && kind === 'person' && !v.t.high ? Math.min(v.box.min.y, v.box.min.y) : v.box.min.y, v.c.z).addScaledVector(x, -(half + gap + fw / 2)).addScaledVector(n, v.hung ? 0.25 * (kind === 'person') : 0); f.rotation.y = v.hung ? Math.atan2(n.x, n.z) + 0.35 : side + 0.35;
    f.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); v.scene.add(f); v.figSpan = { w: v.span.w + 2 * (gap + fw), h: Math.max(v.span.h, 2 * (b.max.y - v.size.h / 2)), d: v.span.d }; refitFigure(v);
  }
  function refitFigure(v) { v.span0 ||= v.span; v.span = v.figSpan; again(); }
  function again() { const d = fit(), near = hand.goal.dist < hand.home.dist * 0.8; hand.home.dist = d; if (!near) hand.goal.dist = d; hand.far = d * 1.7; renderer.shadowMap.needsUpdate = dirty = true; }

  // ------------------------------------------------------------------ drawing
  function draw(dt) { const v = view; if (!v) return; T += dt; v.hooks.update(T, dt, camera); v.hooks.applyColors(col, night); renderer.render(v.scene, camera); }
  function frame(now) {
    raf = requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; if (!view || view.broken || document.hidden) return;
    let go = hand.update(dt) || dirty; if (night !== goalNight) { const s = still ? 1 : dt / 0.9; night = goalNight > night ? Math.min(goalNight, night + s) : Math.max(goalNight, night - s); light(); go = true; }
    if (go) { lens(); if (!view.hung && Math.abs(hand.now.yaw - lit) > 0.004) light(); }
    if (!go && !view.moves) return; dirty = false; try { draw(dt); api.ondraw?.(); } catch (e) { console.error(e); view.broken = true; }
  }
  function close(keep) { if (!keep) { turn++; cancelAnimationFrame(raf); raf = 0; } if (view) { dispose(view.scene); view = null; renderer.renderLists.dispose(); } }
  const api = {
    renderer, camera, hand, open, close, resize, figure, lampTo, at, ondraw: null, get view() { return view; }, get night() { return goalNight; }, set night(n) { goalNight = n; if (still || !view) { night = n; if (view) light(); } dirty = true; }, get lampOn() { return lampOn; }, set lampOn(o) { lampOn = o; light(); dirty = true; },
    // where the lamp is in the picture, in the canvas' own pixels
    lampAt() { const w = view; if (!w?.lamp) return null; const p = w.lamp.position.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; },
    lampFrom(x, y) { const w = view, f = w.face, n = new Vector3((x / W) * 2 - 1, 1 - (y / H) * 2, 0.5).unproject(camera).sub(camera.position).normalize(), o = f.c.clone().addScaledVector(f.n, f.d / 2 + Math.max(0.1, Math.min(f.w, f.h) * 0.34)), k = o.sub(camera.position).dot(f.n) / n.dot(f.n), p = camera.position.clone().addScaledVector(n, k).sub(f.c); lampTo(p.dot(f.x) / (f.w / 2), p.dot(f.y) / (f.h / 2)); },
    run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }, touch() { dirty = true; renderer.shadowMap.needsUpdate = true; }, draw,
    leave() { close(); hand.dispose(); env.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
  return api;
}
