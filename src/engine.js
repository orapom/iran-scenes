// The shared part of every scene: renderer, sky dome (day gradient or night with stars), drifting clouds, lights,
// a flock of birds that beat their wings and veer away from the pointer, the sun by day and the moon by night. A scene module adds the place itself; see src/scenes/README.md for its contract.
//
//   import { mount } from './engine.js';
//   const view = mount(element, sceneModule, { theme: 'day' | 'night', era: 'today' | 'complete' });
//   view.setTheme('night'); view.destroy();
// A scene that has two states exports `eras: ['today', 'complete']`; mount builds only the one asked for (ctx.era,
// its first era by default) and the view reports `eras` and `era`. Switching state means mounting again.
// Opt-in real sky (src/lib/sky.js): `mount(el, def, { sky: forPlace(place, { date, time }) })` hands the colours, light,
// sun, moon, stars and clouds to that clock (`ext` below: a few guarded calls); without `opts.sky` nothing changes.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Vector3, Vector2, Matrix4, Quaternion,
  Mesh, Points, Sprite, SphereGeometry, BufferGeometry, Float32BufferAttribute, ShaderMaterial, MeshStandardMaterial,
  SpriteMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, BackSide, NeutralToneMapping, SRGBColorSpace, Raycaster,
  MathUtils, AdditiveBlending,
} from 'three';
import './dark-lights.js';
import { sharedState } from './shared-state.js';
import { rng, noise2, fbm, moonLater, moonMap, cloudLater, cloudMap, glowTexture } from './tex.js';
import { birdMesh } from './bird.js';
import { bandAhead } from './lib/birds/band.js';
import { nightSky } from './sky.js';
import { behind, sceneSkyRadius } from './lib/sky/behind.js';
import { warmUp } from './warm.js';
import { mirrorPrograms } from './mirror-programs.js';
import { firstShaders } from './first-shaders.js';
import { fitFor } from './fit.js';
import { standStill } from './still.js';
import { noEmpty } from './empty.js';
import { darkLamps } from './dark-lamps.js';
import { later, pending, ready as allReady } from './lib/ready.js';
import { shaderWait } from './shader-wait.js';

// The two palettes. Scenes read these as `col.*` (three.js Colors) and get `night` easing 0 (day) → 1 (night).
export const PALETTES = {
  day: { sky1: '#5f93d3', sky2: '#9fc1e6', sky3: '#dbe6ee', hill1: '#d3dcc6', hill2: '#c3cfb3', bird: '#2b2a26', moon: '#e4e6e0' },
  night: { sky1: '#05080f', sky2: '#0b1424', sky3: '#13233a', hill1: '#0a111c', hill2: '#060a12', bird: '#cfd8e6', moon: '#e6e2cf' },
};
const KEYS = Object.keys(PALETTES.day);

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// A scene's build() may be a generator (`*build(ctx)`, a `yield` between its parts): opened alone it is run through at once;
// mountSoon() makes it in slices of a few ms, so that the view shown meanwhile goes on (the switch between two eras).
export function mount(host, sceneDef, opts) { const it = mountSteps(host, sceneDef, opts); for (;;) { const r = it.next(); if (r.done) return r.value; } }
// (scheduler.yield() comes back before anything else that waits: the answers of workers were left lying until the whole scene stood)
const turn = () => new Promise((f) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); f(); }; c.port2.postMessage(0); });
export async function mountSoon(host, sceneDef, opts, off = () => false) {   // off(): true when it is not wanted any more (then null)
  const it = mountSteps(host, sceneDef, opts);
  for (;;) {
    const t = performance.now(); let r, n = 0; do { const t1 = performance.now(); r = it.next(); const ms = performance.now() - t1; globalThis.__took?.('scene build', ms); if (ms > 0.5) n++; } while (!r.done && !r.value?.then && performance.now() - t < (opts.soon?.slice || 8));
    globalThis.__ld?.step?.(n);   // (the loading bar counts them; not the empty ones: Bishapur asks 740,000 times or twice as often whether its workers are done)
    if (r.done) return r.value; if (typeof r.value?.then === 'function') { await r.value; if (off()) { it.return(); return null; } continue; }   // (it waits for work beside the page: beside.js)
    await (opts.soon?.slice ? turn() : new Promise((f) => requestAnimationFrame(f))); if (off()) { it.return(); return null; }
  }
}

function* mountSteps(host, sceneDef, opts = {}) {
  const own_ = !opts.preserve && globalThis.__ahead?.take() || document.createElement('canvas'); own_.style.display = 'block';   // (site/ahead.js: the page has made it already, and the first picture's shaders are in the making on it)
  shaderWait(own_);   // (shader-wait.js: shaders waited for without a stop on cards that cannot say when one is ready)
  const renderer = new WebGLRenderer({ canvas: own_, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
  const mirrors = mirrorPrograms(renderer);   // (mirror-programs.js: what a mirror shows has no shader of its own)
  renderer.extensions.has('WEBGL_multi_draw');   // three.js asks at its first drawing, when all shaders are queued, and the answer comes after them (5 s and more on a Mali phone); it remembers this one
  // three.js asks each new shader for its error log, and the answer waits for all the card has to do (20 to 600 ms each): visitors are spared it; ?debug=1 (every test tool) and ?shaders=1 ask, ?shaders=0 never
  if (typeof location !== 'undefined') { const q = new URLSearchParams(location.search); renderer.debug.checkShaderErrors = (q.get('shaders') ?? q.get('debug')) === '1'; }
  const STILL = opts.still ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = renderer.domElement; cv.className = 'scene3d'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;background:#000;opacity:0;transition:opacity .9s ease';   // (black behind: soft leaf edges let the page through)
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.append(cv);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.autoClear = false;

  // ------------------------------------------------------------------ colours
  const col = Object.fromEntries(KEYS.map((k) => [k, new Color()]));
  const target = Object.fromEntries(KEYS.map((k) => [k, new Color()]));
  let night = 0, nightTarget = 0, easing = 0, ready = false, ext = null;
  let last = 0, acc = 0, t = 0, raf = 0, dead = false, asleep = !!opts.asleep, pace = 0; const t0 = performance.now();
  function setTheme(theme, snap) {
    const pal = PALETTES[theme === 'night' ? 'night' : 'day'];
    for (const k of KEYS) { target[k].set(pal[k]); if (snap) col[k].copy(target[k]); }
    nightTarget = theme === 'night' ? 1 : 0;
    if (ext && !snap) { ext.jump(theme); return; }
    if (snap) night = nightTarget; else easing = 1.2;
    kick();
  }

  // ------------------------------------------------------------------ the sky
  const scene = new Scene(), fit = fitFor(renderer, scene, opts);   // (fit.js: what a phone can carry)
  noEmpty(renderer);
  const camera = new PerspectiveCamera(42, 1, 0.1, 1200);
  scene.fog = new Fog(new Color(), 30, 330);
  const skyMat = new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { top: { value: col.sky1 }, mid: { value: col.sky2 }, bot: { value: col.sky3 }, glow: { value: col.moon }, glowDir: { value: new Vector3(0, 0.3, -1).normalize() }, night: { value: 0 }, lens: { value: 1 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 top, mid, bot, glow, glowDir; uniform float night, lens; varying vec3 vDir;
      void main(){
        float e = asin(clamp(vDir.y, -1.0, 1.0));
        float t = clamp(1.0 - (e + 0.02) / 0.42, 0.0, 1.0);   // 0 at the top of the view, 1 at the horizon
        vec3 c = t < 0.55 ? mix(top, mid, t / 0.55) : mix(mid, bot, (t - 0.55) / 0.45);
        float g = 1.0 - smoothstep(0.0, 0.75 * lens, acos(clamp(dot(vDir, glowDir), -1.0, 1.0)));
        c = mix(c, glow * mix(vec3(1.0), vec3(0.55, 0.66, 0.9), night), mix(0.3, 0.05, night) * g * g * g); // the sun's (or moon's) light in the sky around it
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const skyDome = new Mesh(new SphereGeometry(900, 48, 24), skyMat); skyDome.renderOrder = -10;
  scene.add(skyDome);

  // the sky's depth: everything in it is drawn behind every scene object (src/lib/sky/behind.js); set after build()
  const skyDist = { value: 0 };
  const sky = nightSky(scene, rng);   // stars, the Milky Way and the odd shooting star (src/sky.js)

  const clouds = [], arts = [];   // arts: pictures painted when first seen, or bit by bit after the first frames (tex.js, `later`)
  { const r = rng(5);
    for (let i = 0; i < 4; i++) {   // a few clouds, not a sky full of them
      const art = cloudLater(100 + i), m = new SpriteMaterial({ map: cloudMap(art), transparent: true, depthWrite: false, fog: false, opacity: 0.7 }); behind(m, skyDist);
      const sp = new Sprite(m), w = 70 + r() * 90;
      sp.scale.set(w, w * 0.36, 1); sp.position.set(-260 + r() * 520, 55 + r() * 70, -330 - r() * 120);
      sp.userData.v = 0.6 + r() * 0.9; clouds.push(sp); arts.push([sp, art, m.map]); scene.add(sp);
    }
  }

  const hemi = new HemisphereLight(0xffffff, 0x888888, 1.6); scene.add(hemi);
  const back = new DirectionalLight(0xfff1dc, 1.4); back.position.set(-20, 30, -80); scene.add(back);
  const key = new DirectionalLight(0xffffff, 1.0); key.position.set(30, 40, 40); scene.add(key);
  darkLamps(sceneDef.id, { back, key });

  setTheme(opts.theme || 'day', true);

  // ------------------------------------------------------------------ the place
  const eras = Array.isArray(sceneDef.eras) && sceneDef.eras.length ? sceneDef.eras.slice() : null;
  const era = eras ? (eras.includes(opts.era) ? opts.era : eras[0]) : undefined;
  let first = null;
  // ctx.soon: made in slices, so build() may `yield` a promise and is called again once it is kept (beside.js)
  // ctx.opened(): the first picture is on the screen (`calm` ms ago). Until then only what is in it is made: on a slow phone every helper's own clock (1 s, 3 s) runs out
  // under the loading bar, and what is for later stood in the card's queue before the first picture (3 of 20 s, 26 Dec 2026)
  let shownAt = 0, held = false; const opened = (calm = 0) => { if (first && !first.done) return false; shownAt ||= performance.now(); return performance.now() - shownAt >= calm; };
  // ctx.shown: a promise of the same moment, for what a scene builds by its own clock: `await ctx.shown` before it draws, reads back or asks for shaders (sooner when a visitor's own place is made ready before the picture: ctx.hurry(), explore.js prepare)
  let tell; const shown = new Promise((f) => { tell = f; }), hurry = () => { tell?.(); tell = null; };
  let warm = null;   // ctx.warm(object): a promise, kept once a part made later has its shaders (show it then, and nothing stops). ctx.grade(object): the hour's colour into its materials now, for who asks for shaders by themselves before it hangs in the scene
  const own = sharedState(sceneDef.shared); own.claim();   // (shared-state.js)
  let place, made = false;
  try { place = sceneDef.build({ soon: !!opts.soon, later, opened, shown, hurry, claim: () => own.claim(), unseen: () => (fit?.hold.on ? fit.hold.last + (warm?.needed() || 0) : null), press: () => warm?.press(), grade: (o) => ext?.prepare?.(o), peek: (glance) => peek(glance), warm: (o, soon) => (warm ? warm.ahead(o, soon) : Promise.resolve()), scene, camera, col, rng, noise2, fbm, STILL, renderer, era, lights: { hemi, back, key } });
    if (typeof place?.next === 'function') { const it = place; for (;;) { own.claim(); const r = it.next(); if (r.done) { place = r.value; break; } yield r.value; } } made = true;
  } finally { if (!made) { own.release(); renderer.dispose(); renderer.forceContextLoss(); cv.remove(); } }
  skyDist.value = sceneSkyRadius(scene) * 0.98;   // a scene's own depth-writing sky sphere: the bodies just in front of it
  const camBase = place.camera.pos, lookBase = place.camera.look; camera.fov = place.camera.fov || 42;
  const cross = bandAhead(camBase, lookBase, camera.fov, place.flock), band = cross.band;   // across the view, whichever way it looks

  // ------------------------------------------------------------------ the flock
  let W = host.clientWidth || innerWidth, H = host.clientHeight || innerHeight;
  const N = STILL ? 18 : Math.round(MathUtils.clamp(W * H / 50000, 14, 34));
  const flock = birdMesh(N, col.bird);
  flock.position.set(cross.x, 0, cross.z); flock.rotation.y = cross.turn; scene.add(flock);
  const rnd = rng(Date.now() & 0xffff);
  const R = (a, b) => a + rnd() * (b - a);
  const birds = Array.from({ length: N }, () => ({
    p: new Vector3(R(-80, 80), R(band.yMin + 1, band.yMax - 2), R(band.zMin + 5, band.zMax - 3)), v: new Vector3(R(2.2, 3.6), R(-0.2, 0.2), R(-0.3, 0.3)),
    ph: R(0, Math.PI * 2), f: R(3.6, 5.2), glide: 0, s: R(0.75, 1.25), out: !STILL,
  }));
  // Birds are occasional: the flock crosses the view now and then (every 25-70 s), then the sky is empty again.
  let pass = R(3, 9);
  const flapAttr = flock.geometry.attributes.aFlap;
  const halfW = (z) => Math.tan(MathUtils.degToRad(camera.fov / 2)) * (cross.camZ - z) * camera.aspect;

  const ray = new Raycaster(), ndc = new Vector2(9, 9), ptr = { x: 0, y: 0, tx: 0, ty: 0, on: false };
  const onMove = (e) => { const b = host.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ptr.tx = MathUtils.clamp(ndc.x, -1, 1); ptr.ty = MathUtils.clamp(ndc.y, -1, 1); ptr.on = true; };
  const onLeave = () => { ptr.on = false; ptr.tx = ptr.ty = 0; };
  addEventListener('pointermove', onMove); document.addEventListener('mouseleave', onLeave);

  // ------------------------------------------------------------------ zoom
  // A real zoom: the camera stays where the scene put it and renders a smaller part of its own frame at the canvas's
  // full resolution (camera.setViewOffset), so nothing blurs as the browser's own pinch zoom did. 1x to 6x; pinch,
  // trackpad pinch, mouse wheel and + / - / 0; drag pans while zoomed; double-click or double-tap resets. Everything else
  // (sun, moon, birds, scene probes) keeps seeing the scene's base view: the offset is on only while the frame is drawn.
  const ZMAX = 6, zm = { z: 1, x: 0, y: 0, tz: 1, tx: 0, ty: 0 };   // x, y: top-left of the shown part, in CSS px of the base frame
  const clampZ = () => { zm.tz = MathUtils.clamp(zm.tz, 1, ZMAX); const w = W / zm.tz, h = H / zm.tz; zm.tx = MathUtils.clamp(zm.tx, 0, W - w); zm.ty = MathUtils.clamp(zm.ty, 0, H - h); };
  function zoomAt(f, sx, sy) {   // multiply the zoom by f, keeping the base-frame point under screen point (sx, sy) in place
    const px = zm.tx + sx / zm.tz, py = zm.ty + sy / zm.tz;
    zm.tz *= f; clampZ(); zm.tx = px - sx / zm.tz; zm.ty = py - sy / zm.tz; clampZ(); kick();
  }
  const rel = (e) => { const b = host.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const onWheel = (e) => {
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    zoomAt(Math.exp(-MathUtils.clamp(d, -120, 120) * (e.ctrlKey ? 0.01 : 0.0025)), ...rel(e));
  };
  const pts = new Map(); let pinch = null, lastTap = 0;
  const onDown = (e) => {
    pts.set(e.pointerId, rel(e));
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1 }; }
    if (e.pointerType !== 'mouse' && pts.size === 1) { const now = performance.now(); if (now - lastTap < 300) reset(); lastTap = now; }
  };
  const onDrag = (e) => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId), cur = rel(e); pts.set(e.pointerId, cur);
    if (pts.size >= 2 && pinch) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      zoomAt(d / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch.d = d;
      zm.tx -= (cur[0] - prev[0]) / 2 / zm.tz; zm.ty -= (cur[1] - prev[1]) / 2 / zm.tz; clampZ();
    } else if (pts.size === 1 && zm.tz > 1.001 && (e.pointerType !== 'mouse' || e.buttons & 1)) {
      zm.tx -= (cur[0] - prev[0]) / zm.tz; zm.ty -= (cur[1] - prev[1]) / zm.tz; clampZ(); kick();
    }
  };
  const onUp = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  function reset() { zm.tz = 1; zm.tx = zm.ty = 0; kick(); }
  const onKey = (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === '+' || e.key === '=') zoomAt(1.25, W / 2, H / 2); else if (e.key === '-') zoomAt(0.8, W / 2, H / 2); else if (e.key === '0') reset();
  };
  const noGesture = (e) => e.preventDefault();   // Safari's own pinch
  cv.style.touchAction = 'none';
  cv.addEventListener('wheel', onWheel, { passive: false });
  cv.addEventListener('pointerdown', onDown); addEventListener('pointermove', onDrag); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  cv.addEventListener('dblclick', reset); addEventListener('keydown', onKey);
  for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, noGesture, { passive: false });
  function easeZoom(dt) {
    const k = STILL ? 1 : 1 - Math.exp(-dt * 16);
    zm.z += (zm.tz - zm.z) * k; zm.x += (zm.tx - zm.x) * k; zm.y += (zm.ty - zm.y) * k;
    if (Math.abs(zm.tz - zm.z) < 1e-4) { zm.z = zm.tz; zm.x = zm.tx; zm.y = zm.ty; }
  }

  const tmp = new Vector3(), coh = new Vector3(), ali = new Vector3(), sep = new Vector3(), toRay = new Vector3();
  function stepFlock(dt) {
    if (ptr.on) { ray.setFromCamera(ndc, camera); if (cross.turn) { flock.updateMatrixWorld(); ray.ray.applyMatrix4(m4.copy(flock.matrixWorld).invert()); } }
    if (!STILL && (pass -= dt) <= 0) {
      pass = R(25, 70); const y0 = R(band.yMin + 2, band.yMax - 3), z0 = R(band.zMin + 6, band.zMax - 4);
      for (const b of birds) if (b.out) {
        b.p.set(0, y0 + R(-2.5, 2.5), z0 + R(-4, 4)); b.p.x = -halfW(b.p.z) - 6 - R(0, 14);
        b.v.set(R(2.6, 3.4), R(-0.1, 0.1), R(-0.2, 0.2)); b.out = false;
      }
    }
    for (const b of birds) {
      if (b.out) continue;
      coh.set(0, 0, 0); ali.set(0, 0, 0); sep.set(0, 0, 0); let n = 0;
      for (const o of birds) {
        if (o === b || o.out) continue;
        tmp.subVectors(o.p, b.p); const d2 = tmp.lengthSq();
        if (d2 < 64) { coh.add(o.p); ali.add(o.v); n++; if (d2 < 3) sep.addScaledVector(tmp, -1 / Math.max(0.2, d2)); }
      }
      if (n) { coh.multiplyScalar(1 / n).sub(b.p).multiplyScalar(0.12); ali.multiplyScalar(1 / n).sub(b.v).multiplyScalar(0.5); b.v.addScaledVector(coh, dt).addScaledVector(ali, dt); }
      b.v.addScaledVector(sep, dt * 1.6);
      b.v.x += (3.0 - b.v.x) * 0.25 * dt;
      if (b.p.y < band.yMin) b.v.y += (band.yMin - b.p.y) * 0.8 * dt; if (b.p.y > band.yMax) b.v.y -= (b.p.y - band.yMax) * 0.8 * dt;
      if (b.p.z < band.zMin) b.v.z += 0.8 * dt; if (b.p.z > band.zMax) b.v.z -= 0.8 * dt;
      if (ptr.on) {
        tmp.subVectors(b.p, ray.ray.origin); const along = tmp.dot(ray.ray.direction);
        toRay.copy(ray.ray.direction).multiplyScalar(along).add(ray.ray.origin).sub(b.p).negate(); const d = toRay.length();
        if (d < 7) { b.v.addScaledVector(toRay.normalize(), (7 - d) * 2.4 * dt); b.glide = 0; b.f = Math.min(6.2, b.f + dt * 2); }
      }
      const sp = b.v.length(), max = 5.2, min = 1.8;
      if (sp > max) b.v.multiplyScalar(max / sp); else if (sp < min) b.v.multiplyScalar(min / sp);
      b.p.addScaledVector(b.v, dt);
      const hw = halfW(b.p.z) + 6;
      if (b.p.x > hw || b.p.x < -hw - 30) { b.out = true; continue; }   // gone: waits for the next pass
      if (b.glide > 0) b.glide -= dt; else if (rnd() < dt * 0.06) b.glide = R(0.6, 1.6);
      b.f += (R(3.6, 5.2) - b.f) * 0.002;
      b.ph += b.f * Math.PI * 2 * dt * (b.glide > 0 ? 0.15 : 1);
    }
  }
  const qb = new Quaternion(), Zax = new Vector3(0, 0, 1), m4 = new Matrix4(), q = new Quaternion(), fwd = new Vector3(), up = new Vector3(), right = new Vector3(), Y = new Vector3(0, 1, 0), sc = new Vector3();
  function placeFlock() {
    for (let i = 0; i < N; i++) {
      const b = birds[i];
      fwd.copy(b.v).normalize(); right.crossVectors(Y, fwd).normalize(); up.crossVectors(fwd, right);
      const bank = MathUtils.clamp(-b.v.z * 0.12, -0.5, 0.5);
      m4.makeBasis(right, up, fwd); q.setFromRotationMatrix(m4);
      q.multiply(qb.setFromAxisAngle(Zax, bank));
      m4.compose(b.p, q, sc.setScalar(b.out ? 0 : b.s * 0.9));
      flock.setMatrixAt(i, m4);
      flapAttr.array[i] = b.glide > 0 ? 0.08 + Math.sin(b.ph) * 0.04 : 0.12 + Math.sin(b.ph) * 0.62;
    }
    flock.instanceMatrix.needsUpdate = true; flapAttr.needsUpdate = true;
  }

  // ------------------------------------------------------------------ the sun by day, the moon by night
  // Real bodies in the sky, about as big as they look (sun ~1.2°, moon ~2° across, a little over life size for screens): high up and off to one side (the scene may say where, as a point on screen), always the
  // same distance from the camera so they never shift, behind mountains and clouds, in front of the sky.
  const skyAt = Object.assign({ ndc: [-0.4, 0.66] }, place.sky);
  const D = 700, bodyDir = new Vector3(0, 0.3, -1).normalize();
  const sunCol = new Color(0xfff1d6), glowC = new Color();
  skyMat.uniforms.glow.value = glowC; skyMat.uniforms.glowDir.value = bodyDir;
  const moonArt = moonLater();
  const moonMat = new MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: moonMap(moonArt), roughness: 1, metalness: 0, transparent: true, fog: false, depthWrite: false });
  const rimU = { value: new Color() };
  moonMat.onBeforeCompile = (sh) => { // a soft bright rim, as a full moon has in a clear sky
    sh.uniforms.rimColor = rimU;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rimColor;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fr = pow(1.0 - clamp(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 2.5);\ntotalEmissiveRadiance += rimColor * fr;');
  };
  const moon = new Mesh(new SphereGeometry(D * Math.tan(MathUtils.degToRad(1.0)), 64, 48), moonMat);
  moon.rotation.set(0.25, -0.6, 0.1); moon.renderOrder = -9; arts.unshift([moon, moonArt, moonMat.emissiveMap]);
  const glowTex = glowTexture();
  const moonHalo = new Sprite(new SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending }));
  const sunDisc = new Mesh(new SphereGeometry(D * Math.tan(MathUtils.degToRad(0.6)), 32, 16), new MeshBasicMaterial({ color: 0xfffbf2, transparent: true, fog: false, toneMapped: false, depthWrite: false }));
  const sunGlare = new Sprite(new SpriteMaterial({ map: glowTex, color: 0xfff0cf, transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, toneMapped: false }));
  const sunWide = new Sprite(new SpriteMaterial({ map: glowTex, color: 0xffe2b0, transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, toneMapped: false }));
  for (const o of [moonHalo, sunWide, sunGlare, sunDisc, moon]) { o.renderOrder = -9; o.frustumCulled = false; behind(o.material, skyDist); scene.add(o); }
  function aimBodies() { // the direction through the chosen point on screen, from the scene's own view
    camera.position.copy(camBase); camera.lookAt(lookBase); camera.updateMatrixWorld();
    bodyDir.set(skyAt.ndc[0], skyAt.ndc[1], 0.5).unproject(camera).sub(camera.position).normalize();
  }
  function placeBodies(t) {
    if (ext) return ext.bodies(t);
    // a long lens (small fov) would magnify the sun, the moon and their glow: keep them the same size on screen as at fov 44
    const lens = MathUtils.clamp(Math.tan(MathUtils.degToRad(camera.fov / 2)) / Math.tan(MathUtils.degToRad(22)), 0.35, 1);
    skyMat.uniforms.lens.value = lens; sunDisc.scale.setScalar(lens); moon.scale.setScalar(lens);
    const p = tmp.copy(bodyDir).multiplyScalar(D).add(camera.position);
    for (const o of [moonHalo, sunWide, sunGlare, sunDisc, moon]) o.position.copy(p);
    moon.rotation.y = -0.6 + t * 0.004;
    const gl = 0.5 - 0.5 * Math.cos(t / 6 * Math.PI * 2), day = 1 - night;
    moonMat.opacity = night; moon.visible = night > 0.01; moonHalo.visible = moon.visible;
    moonHalo.scale.setScalar(D * 0.1 * lens * (1 + 0.08 * gl)); moonHalo.material.opacity = 0.32 * night;
    sunDisc.material.opacity = day; sunDisc.visible = sunGlare.visible = sunWide.visible = day > 0.01;
    sunGlare.scale.setScalar(D * 0.05 * lens); sunGlare.material.opacity = 0.9 * day;
    sunWide.scale.setScalar(D * 0.4 * lens); sunWide.material.opacity = 0.08 * day;
  }

  if (opts.sky) ext = opts.sky.attach({ scene, camera, renderer, col, place, skyDome, clouds, lights: { hemi, back, key }, rng, STILL, debug: opts.debug,
    bodies: { sunDisc, sunGlare, sunWide, moon, moonMat, moonHalo }, bodyDir, camBase, lookBase, D, oldStars: sky, kick: () => kick() });
  if (moon.material !== moonMat) behind(moon.material, skyDist);   // the sky's own moon (src/lib/sky.js) behind everything too

  function applyColors(dt) {
    if (ext) night = ext.colors(dt);
    else if (easing > 0) { const k = 1 - Math.exp(-dt * 4); for (const kk of KEYS) col[kk].lerp(target[kk], k); night += (nightTarget - night) * k; easing -= dt; if (easing <= 0) { for (const kk of KEYS) col[kk].copy(target[kk]); night = nightTarget; } }
    scene.fog.color.copy(col.sky3);
    skyMat.uniforms.night.value = night;
    hemi.color.copy(col.sky1).lerp(new Color(0xffffff), 0.5); hemi.groundColor.copy(col.hill2);
    hemi.intensity = MathUtils.lerp(1.7, 0.9, night);
    back.color.set(night > 0.5 ? 0xbcd0ff : 0xffe7c4).lerp(col.moon, 0.2); back.intensity = MathUtils.lerp(1.5, 0.7, night);
    key.intensity = MathUtils.lerp(0.9, 0.25, night);
    ext?.lights();
    place.applyColors(col, night, ext?.state);
    flock.material.color.copy(col.bird); flock.material.emissive.copy(col.bird).multiplyScalar(0.35 * night);
    for (const c of clouds) c.material.color.copy(col.sky1).lerp(new Color(0xffffff), 0.6 - night * 0.5), c.material.opacity = MathUtils.lerp(0.75, 0.16, night);
    moonMat.emissive.copy(col.moon).multiplyScalar(0.78);
    rimU.value.copy(col.moon).lerp(new Color(0xffffff), 0.5).multiplyScalar(0.35);
    moonHalo.material.color.copy(col.moon).multiplyScalar(0.6);
    glowC.copy(sunCol).lerp(col.moon, night);
    ext?.afterColors();
  }

  // ------------------------------------------------------------------ size, camera, render
  function resize() {
    W = host.clientWidth || innerWidth; H = host.clientHeight || innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = (place.camera.fov || 42) * (W / H < 0.8 ? 1.3 : 1); // narrow screens see a bit more
    camera.updateProjectionMatrix(); aimBodies(); clampZ();
    sky.setPixelRatio(renderer.getPixelRatio());
    kick();
  }
  const ro = new ResizeObserver(resize); ro.observe(host);

  const look = new Vector3(); let part = 1;   // the part of the canvas drawn into (fit/size.js): the rest hangs out of the host's top and right
  function showPart(s) { part = s; const w = s === 1 ? '100%' : `${100 / s}%`; host.style.overflow = 'hidden'; Object.assign(cv.style, s === 1 ? { inset: '0', width: w, height: w } : { inset: 'auto auto 0 0', width: w, height: w, maxWidth: 'none' }); sky.setPixelRatio(renderer.getPixelRatio() * s); }
  // in the air on a phone the shadow map is drawn anew at most once in SHADE ms: scenes let it follow the look, and from high up each turn of the head asked for it again and again, with the whole
  // place in it (Alaeddin: 7 of the 8 million triangles of such a picture, 17-35 pictures a second on a real phone, 27 Dec 2026). Till then the one that is there stays, in its own place. ?shade=0: as before
  const SHADE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('shade') === '0' ? 0 : 800; let shadeAt = -1e9;
  function shadeLater() { const m = renderer.shadowMap, n = performance.now(); if (!m.enabled || m.autoUpdate || !m.needsUpdate) return false; if (SHADE && place.aloft?.() && n - shadeAt < SHADE) { m.needsUpdate = false; return true; } shadeAt = n; return false; }
  function render(t, dt) {
    const t1 = performance.now(); own.claim();
    applyColors(dt);
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 2.5); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 2.5);
    const pz = 1 / zm.z;
    camera.position.set(camBase.x + ptr.x * 0.9 * pz, camBase.y + ptr.y * 0.35 * pz + Math.sin(t * 0.13) * 0.08, camBase.z);
    look.set(lookBase.x + ptr.x * 2.2 * pz, lookBase.y + ptr.y * 1.2 * pz, lookBase.z); camera.lookAt(look);
    skyDome.position.copy(camera.position);
    const t3 = performance.now(); place.update(t, dt, camera); globalThis.__took?.('scene update', performance.now() - t3); if (ext) ext.update(t, dt, camera); else sky.update(t, dt, night, camera);
    if (!ext) for (const c of clouds) { c.position.x += c.userData.v * dt; if (c.position.x > 330) c.position.x = -330; }
    placeFlock(); placeBodies(t);
    for (let i = arts.length; i--;) { const [o, art] = arts[i]; if (o.visible) art.finish(); painted(i); }
    if (fit) { const s = fit.size.now(camera, dt); if (s !== part) showPart(s); renderer.getContext().__waits?.walk(fit.size.moves); }
    renderer.setViewport(0, 0, W * part, H * part); renderer.clear();
    easeZoom(dt); const zoomed = zm.z > 1.0005;
    if (zoomed) camera.setViewOffset(W, H, zm.x, zm.y, W / zm.z, H / zm.z);
    const later = fit && shadeLater(); renderer.render(scene, camera); if (later) renderer.shadowMap.needsUpdate = true;
    if (zoomed) camera.clearViewOffset();
    if (tell && opened()) { setTimeout(tell, 250); tell = null; }
    if (fit) { const t4 = performance.now(); if (opened(700)) fit.frame(); globalThis.__took?.('fit', performance.now() - t4); fit.size.done(performance.now() - t1); }
  }

  // The scene from where the camera stands now, small and drawn over at once by the picture itself: what it still lacks (a shader, a picture on the card) is asked for and counted; null where nothing is
  // ever left out (a computer). Explore mode looks so at the place one is on the way to (explore.js). Shadow maps are left as they are.
  // glance: hardly anything is drawn, only for what a scene notes of the eye as a picture is drawn (onBeforeRender)
  function peek(glance) {
    const h = fit?.hold; if (h?.on !== true) return null; const P = camera.projectionMatrix, w = P.elements[0], v = P.elements[5], was = h.now, m = renderer.shadowMap, need = m.needsUpdate, auto = m.autoUpdate; h.now = 0; m.needsUpdate = m.autoUpdate = false; if (glance) { P.elements[0] = P.elements[5] = 1e5; } else h.first = true; ext?.came?.();
    try { renderer.setViewport(0, 0, W * part / 4, H * part / 4); renderer.render(scene, camera); return h.now + (warm?.needed() || 0); } finally { h.now = was; h.first = false; P.elements[0] = w; P.elements[5] = v; m.autoUpdate = auto; m.needsUpdate = m.needsUpdate || need; }
  }

  function painted(i) { if (!arts[i][1].ready) return; arts[i][2].needsUpdate = true; arts.splice(i, 1); }   // (a mirror may have drawn it empty)
  function paintAhead() {   // the moon and the soft clouds, while nobody waits for them
    if (dead || !arts.length) return;
    if (!asleep && !document.hidden) { arts[0][1].step(3); painted(0); }
    setTimeout(paintAhead, 20);
  }

  function loop(now) {
    raf = 0;
    if (dead || asleep || document.hidden) { last = 0; return; }
    if (held) { raf = requestAnimationFrame(loop); return; }   // the first picture is being made ready: nothing else is worked on, no update() either (what a scene makes for later hangs on it)
    if (pace && last && now - last < pace) { raf = requestAnimationFrame(loop); return; }   // slowed (setPace): something covers the scene
    if (bad && gaveUp && now - last < 500) { raf = requestAnimationFrame(loop); return; }   // nothing but throws: tried again now and then
    if (place.resting?.() && last) { raf = requestAnimationFrame(loop); return; }   // a picture left out (src/explore-near.js, readBack)
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60; last = now;
    acc += dt; t += dt;
    try { while (acc >= 1 / 60) { stepFlock(1 / 60); acc -= 1 / 60; } render(t, dt); bad = 0; } catch (e) { threw(e); }
    if (!STILL) raf = requestAnimationFrame(loop);
  }
  // A throw costs its one picture, not the scene (until 27 Dec 2026 the next one was then never asked for). Said once in the console, with its stack; a page under
  // test (?debug=1, ?numbers=1) has it as an error of the page at once, any other when nothing but throws came for 3 s: then the loading page says that it failed, as before
  let bad = 0, gaveUp = false; const said = new Set(), test = typeof location !== 'undefined' && /[?&](debug|numbers)=1/.test(location.search);
  function threw(e) {
    const n = performance.now(), k = String(e?.message || e), fresh = !said.has(k); bad ||= n; acc = 0; if (fresh && said.size < 50) said.add(k);
    const long = !gaveUp && n - bad > 3000; if (long) gaveUp = true; if (long || fresh && test) globalThis.reportError?.(e); else if (fresh) console.error('a picture failed:', e);
    try { renderer.setRenderTarget(null); } catch { /* the next picture says so itself */ }
  }
  function kick() {
    if (dead || asleep || !ready) return;
    if (STILL) { t = 4.2; easing = 0; for (const k of KEYS) col[k].copy(target[k]); night = nightTarget; render(t, 0); return; }
    if (!raf) raf = requestAnimationFrame(loop);
  }
  const onVis = () => { if (!document.hidden) kick(); };
  document.addEventListener('visibilitychange', onVis);

  // sharper textures at a slant, which zooming in shows: every texture the scene made gets the GPU's best anisotropy (up to 8)
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  scene.traverse((o) => { for (const m of [].concat(o.material || [])) for (const k of ['map', 'normalMap', 'roughnessMap', 'bumpMap', 'aoMap', 'emissiveMap', 'metalnessMap']) { const tx = m[k]; if (tx && tx.anisotropy < aniso) { tx.anisotropy = aniso; tx.needsUpdate = true; } } });

  // three.js draws the shadow map before it counts the lights, so the first frame made the shadow shaders for no lights and
  // the next shadow (often the first step into explore mode) made them all again: count the lights first
  renderer.compile({ traverse() {}, traverseVisible() {} }, camera, scene);
  if (place.warm !== false && opts.warm !== false) {
    warm = warmUp({ renderer, scene, camera, mirrors, prepare: (o) => ext?.prepare?.(o), may: () => opened() });   // shaders of what is not drawn yet, ahead of need (warm.js)
    first = firstShaders({ renderer, scene, mirrors, hold: fit?.hold });   // those of the first picture, all together (first-shaders.js)
  }
  const still = fit && standStill(scene, renderer);   // (still.js)
  ready = true; setTimeout(paintAhead, 700);
  resize();
  if (!asleep) requestAnimationFrame(() => { cv.style.opacity = '1'; });
  kick();

  const api = {
    canvas: cv, renderer, scene, sky, fit, still, keeps: !!sceneDef.shared, eras, era, warm, clock: ext?.clock || null, skyState: ext?.state || null,
    pending, get ready() { return allReady(); },   // parts still on their way, by name; a promise kept when there are none (lib/ready.js)
    setTheme: (th) => setTheme(th, false),
    firstReady: async () => { if (dead || !first) return; held = true; try { await first.ahead(camera); } finally { held = false; } },   // what the first picture needs, made ready without stopping the page (first-shaders.js)
    // asleep: nothing is drawn, and it is out of the page (opts.asleep: made so); awake again it fades in on top
    // sleep(true, true): the last picture stays in the page
    sleep(on, stay) {
      if (dead) return; const was = asleep; asleep = !!on;
      if (on) { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; if (!stay) { cv.remove(); cv.style.opacity = '0'; } return; }
      if (!was) return;
      host.append(cv); last = 0; kick(); requestAnimationFrame(() => requestAnimationFrame(() => { cv.style.transition = 'opacity .9s ease'; cv.style.opacity = '1'; }));
    },
    // asleep and waiting for a place still being fetched (src/explore.js, prepare): the scene's update() as if the eye were there, nothing drawn
    tick(p) { if (dead || !asleep) return; own.claim(); camera.position.copy(p); camera.updateMatrixWorld(); place.update(t, 0, camera); },
    setPace(ms) { pace = ms || 0; kick(); },   // draw at most every `ms` milliseconds (0: every frame), e.g. behind the full site map
    setZoom(z, sx = W / 2, sy = H / 2) { zm.tz = 1; zm.tx = zm.ty = 0; zoomAt(z, sx, sy); zm.z = zm.tz; zm.x = zm.tx; zm.y = zm.ty; },
    zoomNow: () => ({ ...zm }),   // to hand to another view of the same size: view.takeZoom(other.zoomNow())
    takeZoom(o) { Object.assign(zm, o); kick(); },
    frame() { const a = performance.now(); stepFlock(1 / 60); render(t, 1 / 60); renderer.getContext().readPixels(0, 0, 1, 1, renderer.getContext().RGBA, renderer.getContext().UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - a; },
    destroy() {
      dead = true; own.release(); place.gone?.(); fit?.dispose(); warm?.stop(); if (raf) cancelAnimationFrame(raf); ro.disconnect(); ext?.dispose();
      removeEventListener('pointermove', onMove); document.removeEventListener('mouseleave', onLeave); document.removeEventListener('visibilitychange', onVis);
      removeEventListener('pointermove', onDrag); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); removeEventListener('keydown', onKey);
      for (const g of ['gesturestart', 'gesturechange']) document.removeEventListener(g, noGesture);
      // losing the context frees all its GPU memory at once; dispose first so three.js logs no "Context Lost"
      renderer.dispose(); renderer.forceContextLoss(); cv.remove();
    },
  };
  return api;
}
