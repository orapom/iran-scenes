// The 3D site map: a small renderer of its own with a see-through canvas on the panel's glass, drawn only when
// something moves. The panel (./panel.js) loads this file the first time the map opens in 3D and frees it on close.
//   const v = view3d(M, host, { theme, still, onHover(i, x, y), onPick(i, x, y, why), onFrame(v) })
//   v.setFloor(index | null)  a floor to look into, or null: the whole place standing; v.explode(on)
//   v.pose({ x, z, y, span, az, tilt }, seconds)  the camera: what it looks at, metres across, turned, tilted
import { WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Vector3, Vector2, Raycaster, Color, PCFShadowMap, SRGBColorSpace, Plane, LineSegments, LineBasicMaterial, BufferGeometry, Float32BufferAttribute } from 'three';
import { buildModel } from './model.js';
export { modelOf } from './model.js';
import { inPoly } from './region.js';
import { LOOK, tint } from './colours.js';
import { shaderWait } from '../../shader-wait.js';
import { holdBack, isPhone } from '../../fit.js';

const D = Math.PI / 180, FOV = 30, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function view3d(M, host, { theme = 'day', still = false, onHover, onPick, onFrame, model = buildModel(M) } = {}) {   // model: from modelOf(M), made beside the pictures
  // on a phone nothing is drawn with a shader that is not made yet: it is left out until it is, instead of holding the page (13 shaders of the map held it 1.6 s at once, 27 Dec 2026); the map shows itself when it is whole
  const canvas = document.createElement('canvas'), phone = isPhone(); if (phone) shaderWait(canvas);
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', stencil: false });   // throws when no context is to be had: the panel then draws the flat map
  const cv = renderer.domElement; cv.className = 'sm-3d'; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
  renderer.debug.checkShaderErrors = false;   // (asking for errors waits for the shader)
  renderer.outputColorSpace = SRGBColorSpace; renderer.setClearColor(0, 0); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new Scene(), camera = new PerspectiveCamera(FOV, 1, 1, 4000); scene.add(model.group); model.U.uHot.value = -9; model.U.uLift.value = 0;
  const hold = phone ? holdBack(renderer, scene) : null; if (hold) { hold.on = true; if (renderer.getContext().getExtension('KHR_parallel_shader_compile')) { host.style.opacity = 0; renderer.getContext().__waits?.hurry(true, 'map'); } }
  const hemi = new HemisphereLight(), sun = new DirectionalLight(); scene.add(hemi, sun, sun.target);
  const R = Math.hypot(...model.half), top = Math.max(20, model.tall);
  sun.position.set(-0.55, 1.05, -0.5).normalize().multiplyScalar(R + top); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.15 + R * 0.0022; sun.shadow.bias = -0.0006; sun.shadow.radius = 5; sun.shadow.intensity = 0.42;
  Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 2 * (R + top) + 50 });

  // ---------------------------------------------------------------- the camera
  const bigSpan = Math.max(model.half[0], model.half[1]) * 2, cam = { x: 0, y: 0, z: 0, span: bigSpan, az: 0, tilt: 50 }, want = { ...cam }; let ease = null, W = 1, H = 1, dirty = true, lost = false;
  const off = { x: 0, y: 0 };   // where the looked-at point sits on screen, off the middle (the corner map keeps you low)
  const turn = (a) => ((a + 540) % 360 + 360) % 360 - 180;
  function pose(p, secs = 0) {
    if (p.az != null) p = { ...p, az: want.az + turn(p.az - want.az) };
    Object.assign(want, p); want.tilt = clamp(want.tilt, 0, 82); want.span = clamp(want.span, 8, bigSpan * 2.2);
    if (!secs || still) { Object.assign(cam, want); ease = null; } else { const from = { ...cam }; ease = { from, t: 0, secs }; from.az = want.az + turn(cam.az - want.az); }
    dirty = true;
  }
  const dist = () => cam.span / (2 * Math.tan(FOV * D / 2) * Math.min(1, W / H));
  function place() {
    const d = dist(), t = cam.tilt * D, a = cam.az * D, h = Math.sin(t) * d;
    camera.position.set(cam.x - Math.sin(a) * h, cam.y + Math.cos(t) * d, cam.z + Math.cos(a) * h);
    camera.up.set(Math.sin(a), 0.0001, -Math.cos(a)); if (cam.tilt > 2) camera.up.set(0, 1, 0); camera.lookAt(cam.x, cam.y, cam.z);
    camera.near = Math.max(0.5, d * 0.12); camera.far = d + bigSpan * 2.2 + top * 2; camera.aspect = W / H;
    if (off.x || off.y) camera.setViewOffset(W, H, -off.x * W, -off.y * H, W, H); else camera.clearViewOffset();
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  const tallOnes = model.items.filter((it) => it.f > 0), storeys = [], gap = clamp(0.75 * Math.max(...tallOnes.map((it) => Math.max(it.in ? it.in.box.L : 0, it.box.L)), 8), 7, 40);
  for (const it of new Set([...tallOnes, ...tallOnes.map((t) => t.in).filter(Boolean)])) for (const p of it.P) { const [x, z] = model.toXZ(p); storeys.push([x, it.y, z, it.f], [x, it.y + it.h * (it.kids.length ? 0.3 : 1), z, it.f]); }
  // thin plumb lines between the floors when they are apart
  const plumb = new LineSegments(new BufferGeometry(), new LineBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })), plumbs = [];
  for (const b of new Set(tallOnes.map((t) => t.in || t))) { const up = tallOnes.filter((t) => (t.in || t) === b), f1 = Math.max(...up.map((t) => t.f)), y1 = Math.max(...up.map((t) => t.y)), { c, u, L, W: w } = b.box; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [x, z] = model.toXZ([c[0] + u[0] * L * i - u[1] * w * j, c[1] + u[1] * L * i + u[0] * w * j]); plumbs.push([x, z, b.y, y1, f1 - b.f]); } }
  plumb.geometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(plumbs.length * 6), 3)); plumb.frustumCulled = false; scene.add(plumb);
  const drawPlumb = (a) => { const P = plumb.geometry.attributes.position; plumbs.forEach((p, i) => { P.setXYZ(i * 2, p[0], p[2], p[1]); P.setXYZ(i * 2 + 1, p[0], p[3] + a * gap * p[4], p[1]); }); P.needsUpdate = true; plumb.visible = a > 0.02; plumb.material.opacity = 0.45 * a; };
  // the whole place in the frame, seen with a tilt and a turn: by the true spread of its corners on screen
  const hull = []; for (const it of model.items) for (const p of it.P) { const [x, z] = model.toXZ(p); hull.push([x, it.y, z], [x, it.y + it.h, z]); }
  if (model.land) { hull.length = 0; for (const p of model.land.corners) { const [x, z] = model.toXZ(p); hull.push([x, model.land.foot, z], [x, model.landAt(...p), z]); } hull.push(model.land.top); }
  // what the map opens on: all of it, or, where what is built is small in a wide surrounding, the built part
  { const box = (L) => { const x = L.flatMap((i) => i.P.map((p) => p[0])), y = L.flatMap((i) => i.P.map((p) => p[1])); return Math.max(Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)); }, B = model.items.filter((i) => i.a.built); if (!model.land && B.length && box(B) < 0.5 * box(model.items)) { hull.length = 0; for (const it of B) for (const p of it.P) { const [x, z] = model.toXZ(p); hull.push([x, it.y, z], [x, it.y + it.h, z]); } } }
  function fit(tilt = want.tilt, az = want.az, margin = 0.9, open = false, only = null) {   // open: the storeyed buildings alone, their floors pulled apart; only: these areas (indices)
    const pts = open ? storeys : only ? only.flatMap((i) => { const it = model.items[i]; return it.P.flatMap((p) => { const [x, z] = model.toXZ(p); return [[x, it.y, z, it.f], [x, it.y + it.h, z, it.f]]; }); }) : hull;
    const a = az * D, c = Math.cos(tilt * D), s = Math.sin(tilt * D), y = open && pts.length ? Math.min(...pts.map((q) => q[1])) : model.plateY, my = Math.tan(FOV * D / 2), mx = my * W / H, tz = my * Math.min(1, W / H);
    let u0 = 0, f0 = 0, span = bigSpan; const see = (dd) => { let l = 1e9, r = -1e9, b = 1e9, t = -1e9; for (const q of pts) { const X = q[0] - u0 * Math.cos(a) - f0 * Math.sin(a), Z = q[2] - u0 * Math.sin(a) + f0 * Math.cos(a), R = X * Math.cos(a) + Z * Math.sin(a), F = X * Math.sin(a) - Z * Math.cos(a), h = q[1] - y + (open ? q[3] * gap : 0), dep = Math.max(1, dd + F * s - h * c); const px = R / dep / mx, py = (F * c + h * s) / dep / my; l = Math.min(l, px); r = Math.max(r, px); b = Math.min(b, py); t = Math.max(t, py); } return [l, r, b, t]; };
    for (let i = 0; i < 24; i++) { const dd = span / (2 * tz), [l, r, b, t] = see(dd); u0 += (l + r) / 2 * dd * mx * 0.8; f0 += (b + t) / 2 * dd * my / Math.max(0.3, c) * 0.8; span *= Math.pow(Math.max((r - l) / 2, (t - b) / 2) / margin, 0.8); }
    return { x: u0 * Math.cos(a) + f0 * Math.sin(a), z: u0 * Math.sin(a) - f0 * Math.cos(a), y, span: clamp(span, 8, bigSpan * 3), tilt, az };
  }
  const home = () => { const f = fit(48, 0, 0.85); whole = f.span; };

  // ---------------------------------------------------------------- floors: which stand, which are glass, how far apart
  let floor = null, apart = 0, wantApart = 0, inside = null, hot = -9, lift = 0, wantLift = 0, shadowKey = '';
  const st = new Map(), S3 = model.layers;
  const setOp = (o, a, lines = 1) => {   // a mesh at opacity a: solid at 1, gone at 0, between them glass
    const seen = a > 0.012, full = a > 0.985; o.a = a; o.m.visible = seen; o.l.visible = seen; o.pre.visible = seen && !full;
    const m = o.m.material; if (m.transparent === full) { m.transparent = !full; m.needsUpdate = true; } m.opacity = a; m.depthWrite = true; o.m.castShadow = full && !(wantApart > 0 && o !== S3[0].out); o.l.material.opacity = Math.max(a, a > 0 ? 0.28 : 0) * lines * LOOK[theme].line;
  };
  function settle(dt) {   // → true while something still moves
    let moving = false; const k = still ? 1 : 1 - Math.exp(-dt * 8), go = (key, v) => { let c = st.has(key) ? st.get(key) : v; if (Math.abs(v - c) > 0.004) { c += (v - c) * k; moving = true; } else c = v; st.set(key, c); return c; };
    apart += (wantApart - apart) * k; if (Math.abs(wantApart - apart) > 0.002) moving = true; else apart = wantApart;
    lift += (wantLift - lift) * (still ? 1 : 1 - Math.exp(-dt * 14)); if (Math.abs(wantLift - lift) > 0.01) moving = true; else lift = wantLift;
    // how near the view is to a building it could look into: 0 inside it, 1 far off
    const nearOf = (c) => { const [x, z] = model.toXZ(c.c), q = Math.hypot(cam.x - x, cam.z - z); return floor != null ? 0 : inside && inPoly(c.P, ...inside) ? 0 : Math.max(smooth(2.3, 3.4, cam.span / c.r), smooth(1.3, 2.2, q / c.r), mini ? 0 : smooth(0.66, 0.9, cam.span / whole)); };
    let far = 1; for (const c of model.caps) { c.k = nearOf(c); far = Math.min(far, c.k); }
    S3.forEach((lay, i) => {
      const F = lay.floors, on = floor == null || F.includes(floor), above = floor != null && lay.f > floor, below = floor != null && !on && !above;
      const near = floor == null ? 1 - far : 1, alone = floor == null && !(wantApart > 0);
      let a = on ? 1 : above ? 0.16 : 0.42; if (alone && inside && lay.f > (autoFloor ?? 0)) a = 0.2;
      if (wantApart > 0) a = floor == null || on ? 1 : 0.34;
      const o = go('o' + i, a), n = go('i' + i, alone ? (lay.f === 0 || (autoFloor != null && F.includes(autoFloor)) ? 1 : 0.24 * near) : a);
      if (lay.out) setOp(lay.out, o); if (lay.inn) setOp(lay.inn, n);
      for (const t of lay.trees) { t.visible = o > 0.05; t.castShadow = o > 0.98; const m = t.material, full = o > 0.985; if (m.transparent === full) { m.transparent = !full; m.needsUpdate = true; } m.opacity = o; }
      if (lay.none) { const q = go('n' + i, alone && lay.f > 0 ? 0.4 : on ? 1 : 0.35); lay.none.m.material.uniforms.uA.value = q; lay.none.l.material.opacity = 0.85 * q; }
      lay.G.position.y = apart * gap * lay.f;
    });
    for (const c of model.caps) { const on = floor == null, w = wantApart > 0 ? 0.06 : on ? 0.1 + 0.9 * c.k : 0.1, a = go('c' + model.caps.indexOf(c), c.k > 0.97 && on && !(wantApart > 0) ? 1 : w); setOp(c, a, a < 0.98 ? 0.75 : 1); if (a < 0.98) c.pre.visible = false, c.m.material.depthWrite = false; }
    if (plumb.a !== apart) drawPlumb(plumb.a = apart);
    const key = S3.map((l) => [l.out?.a > 0.98, l.inn?.a > 0.98].join()).join('|') + model.caps.map((c) => c.a > 0.98).join() + apart.toFixed(2);
    if (key !== shadowKey) { shadowKey = key; renderer.shadowMap.needsUpdate = true; }
    model.U.uLift.value = lift; model.U.uHotK.value = clamp(lift / Math.max(0.01, liftBy), 0, 1); if (lift < 0.01 && wantLift === 0 && hotNext < 0) model.U.uHot.value = -9;
    return moving;
  }
  let mini = false, whole = bigSpan, autoFloor = null, liftBy = 1, hotNext = -9;
  function heat(i) { if (i === hot) return; hot = i; hotNext = i; if (i >= 0) { const it = model.items[i]; liftBy = clamp(0.012 * cam.span, 0.25, 6); if (it.kids.length || it.a.kind === 'hill') liftBy *= 0.4; model.U.uHot.value = i; lift = 0; wantLift = liftBy; } else wantLift = 0; dirty = true; }

  // ---------------------------------------------------------------- the pointer: what is under it
  const ray = new Raycaster(), ndc = new Vector2(), v3 = new Vector3(), ground = new Plane(new Vector3(0, 1, 0), 0);
  function hit(px, py) {   // canvas css px → { i: area index or -1, p: the point }
    ndc.set(px / W * 2 - 1, 1 - py / H * 2); place(); scene.updateMatrixWorld(); ray.setFromCamera(ndc, camera);
    const L = []; for (const m of model.meshes) if (m.visible && (m.material.uniforms ? m.material.uniforms.uA.value > 0.5 : m.material.opacity > 0.6)) L.push(m);
    if (model.land) L.push(model.land.mesh);
    const h = ray.intersectObjects(L, false)[0]; let p = h?.point || null;
    if (h && h.object !== model.land?.mesh) { const i = h.object.geometry.attributes.aPart.getX(h.face.a); if (i >= 0) return { i, p }; }
    if (!p) { ground.constant = -model.plateY; p = ray.ray.intersectPlane(ground, v3)?.clone() || null; if (!p) return { i: -1, p: null }; }
    const [e, n] = model.fromXZ(p.x, p.z), f = floor ?? 0; let b = null; for (const it of model.items) if (it.floors.includes(f) && (!b || it.A < b.A) && (it.ground || h?.object !== model.land?.mesh) && inPoly(it.P, e, n)) b = it;
    return { i: b ? b.i : -1, p };
  }
  function project(x, y, z) { v3.set(x, y, z).project(camera); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z < 1 && v3.z > -1]; }
  function onPlane(px, py, y = cam.y) { ndc.set(px / W * 2 - 1, 1 - py / H * 2); place(); ray.setFromCamera(ndc, camera); ground.constant = -y; const p = ray.ray.intersectPlane(ground, v3); return p && p.distanceTo(camera.position) < camera.far ? p.clone() : null; }

  // ---------------------------------------------------------------- drawing
  function setTheme(t) { theme = t; const L = LOOK[t]; model.paint(t); hemi.color.set(L.skyC); hemi.groundColor.set(L.ground); hemi.intensity = L.sky; sun.color.set(L.sunC); sun.intensity = L.sun; if (model.plate) { model.plate.material.color.copy(tint(t, 'plate')); model.plate.material.opacity = L.plate; model.plate.material.userData.gridC.value.set(t === 'night' ? '#8aa2c8' : '#8d8268'); } for (const l of S3) if (l.none) l.none.m.material.uniforms.uC.value.copy(tint(t, 'none')); plumb.material.color.copy(tint(t, 'line')); model.U.uHotC.value.set(t === 'night' ? '#f2c46b' : '#ffcf8f'); model.U.uSheen.value.set(t === 'night' ? '#a9d4f0' : '#ffffff'); model.U.uAOk.value = t === 'night' ? 0.8 : 1; dirty = true; }
  function resize() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; if (w !== W || h !== H) { W = w; H = h; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false); home(); dirty = true; } }
  const began = performance.now();
  let counted = false;   // three.js draws the shadows before it counts the lights: without this the shadows' shaders are made twice (src/engine.js)
  function draw() {
    if (!counted) { counted = true; renderer.compile({ traverse() {}, traverseVisible() {} }, camera, scene); }
    if (!hold) { renderer.render(scene, camera); return; }
    hold.now = 0; renderer.render(scene, camera); const lacks = hold.now + (hold.shade?.() ? 1 : 0); if (lacks) dirty = true; if (host.style.opacity === '0' && (!lacks || performance.now() - began > 4000)) { host.style.opacity = ''; renderer.getContext().__waits?.hurry(false, 'map'); }
  }
  // one step: → true when it drew. `dt` seconds since the last call
  function frame(dt, force) {
    if (lost) return false;
    if (ease) { ease.t = Math.min(1, ease.t + dt / ease.secs); const e = 1 - (1 - ease.t) ** 3; for (const k of Object.keys(cam)) cam[k] = ease.from[k] + (want[k] - ease.from[k]) * e; if (ease.t >= 1) ease = null; dirty = true; }
    if (settle(dt)) dirty = true;
    if (!dirty && !force) return false; dirty = !!ease;
    const hs = clamp(cam.span / 60, 0.6, 12); for (const l of S3) if (l.none) l.none.m.material.uniforms.uStep.value = hs * 0.9;
    place(); api.before?.(); draw(); onFrame?.(api); return true;
  }
  const ctxLost = (e) => { e.preventDefault(); lost = true; api.onlost?.(); }; cv.addEventListener('webglcontextlost', ctxLost);
  const api = {
    M, model, scene, camera, cam, want, off, canvas: cv, renderer, pose, fit, frame, resize, hit, project, onPlane, heat, setTheme, bigSpan, gap,
    get size() { return [W, H]; }, get theme() { return theme; }, get floor() { return floor; }, get apart() { return apart; }, get moving() { return !!ease; }, get dirty() { return dirty; }, touch() { dirty = true; },
    setFloor(i) { floor = i; dirty = true; }, explode(b) { wantApart = b ? 1 : 0; dirty = true; }, setInside(en, f, small) { mini = !!small; inside = en; autoFloor = f; dirty = true; },
    liftOf: (f) => apart * gap * f,
    dispose() { host.style.opacity = ''; cv.removeEventListener('webglcontextlost', ctxLost); model.dispose(); plumb.geometry.dispose(); plumb.material.dispose(); sun.shadow.map?.dispose(); renderer.dispose(); renderer.forceContextLoss(); cv.remove(); },
  };
  resize(); home(); setTheme(theme); return api;
}
