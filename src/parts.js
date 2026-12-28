// Parts: a scene built from a registry of parts, and a viewer for one or a few of them on their own.
//
// A part is a module (or a wrapper round one) with a builder and a `meta` (see src/scenes/README.md, "Parts"):
//   { meta: { id, fa, en, about: { fa, en }, place: { centre: [x, y, z], size: [w, h, d] }, needs: ['id', ...],
//             sources: ['path#section', ...], cost: { ms, how, date }, frame?: { centre, size } },
//     build(env) => Object3D }
// A scene keeps its parts in a registry (an array, in the order they are built and added) and builds from it with
// buildParts(). The page's address picks what is shown:
//   (nothing)                the whole scene, exactly as it is
//   ?part=gate               only those parts (comma-separated ids) plus their `needs`, on a plain neutral ground
//   ?part=gate&solo=1        only those parts, not even their needs
//   ?parts=1                 the scene as usual, with a panel listing its parts and a link to open each alone
// In the part viewer the camera orbits the parts' centre, framed to fit them: drag to turn round it, wheel or pinch to
// go nearer or farther, right-drag or Shift-drag (two fingers on a phone) to move the centre, double-click to frame
// it again. The day/night switch still works. The scene passes the stage its own night look (floodlights and so on).
import { Group, Vector3, Mesh, CircleGeometry, MeshStandardMaterial, MathUtils, Color, Box3 } from 'three';

// what the address asks for
export function partsQuery(q = new URLSearchParams(location.search)) {
  const p = q.get('part');
  return { ids: p ? p.split(',').map((s) => s.trim()).filter(Boolean) : null, solo: q.get('solo') === '1', list: q.get('parts') === '1' };
}

// the ids to build for `ids` (with their needs, transitively, unless solo), in registry order; unknown ids are reported
export function resolveParts(registry, ids, solo = false) {
  const by = new Map(registry.map((p) => [p.meta.id, p]));
  const unknown = ids.filter((id) => !by.has(id)), want = new Set();
  const add = (id) => { if (want.has(id) || !by.has(id)) return; want.add(id); if (!solo) for (const n of by.get(id).meta.needs || []) add(n); };
  ids.forEach(add);
  return { want: registry.map((p) => p.meta.id).filter((id) => want.has(id)), main: ids.filter((id) => by.has(id)), unknown };
}

// build the parts (all of them, or only the ids in `only`), in registry order; times in ms per part
export function buildParts(...a) { const it = partSteps(...a); for (;;) { const r = it.next(); if (r.done) return r.value; } }
// the same with a pause after each part, for a build() that is a generator: `const B = yield* partSteps(PARTS, env)`
export function* partSteps(registry, env, only = null) {
  const out = {}, times = {};
  for (const p of registry) {
    if (only && !only.includes(p.meta.id)) continue;
    const t = performance.now(); out[p.meta.id] = p.build(env); times[p.meta.id] = Math.round(performance.now() - t); yield;
  }
  return { out, times };
}

// a quick check of a registry's metas (debug): every field there, ids unique, needs known
export function checkParts(registry) {
  const ids = new Set(), bad = [];
  for (const { meta: m, build } of registry) {
    if (!m || typeof build !== 'function') { bad.push('a part without meta or build'); continue; }
    if (ids.has(m.id)) bad.push(`${m.id}: id twice`); ids.add(m.id);
    for (const k of ['id', 'fa', 'en', 'about', 'place', 'sources', 'cost']) if (m[k] == null) bad.push(`${m.id}: no ${k}`);
    if (m.place && !(m.place.centre?.length === 3 && m.place.size?.length === 3)) bad.push(`${m.id}: place needs centre and size`);
  }
  for (const { meta: m } of registry) for (const n of m.needs || []) if (!ids.has(n)) bad.push(`${m.id}: needs unknown ${n}`);
  return bad;
}

// the box round the parts' places (meta.place), as centre and radius
// (meta.frame, when given, is the box the viewer opens on instead: the heart of a part that reaches far)
export function placeOf(metas, key = 'place') {
  const b = new Box3(), v = new Vector3();
  for (const m of metas) { const { centre: c, size: s } = m[key] || m.place; b.expandByPoint(v.set(c[0] - s[0] / 2, c[1] - s[1] / 2, c[2] - s[2] / 2)); b.expandByPoint(v.set(c[0] + s[0] / 2, c[1] + s[1] / 2, c[2] + s[2] / 2)); }
  return { box: b, centre: b.getCenter(new Vector3()), radius: b.getSize(new Vector3()).length() / 2 };
}

// ------------------------------------------------------------------ the stage: a plain ground, an even light, an orbit
// stage(ctx, { metas, groundY, night: (col, n) => {}, view: [yaw, pitch] }) → { camera, update, applyColors, ground }
//   metas: the shown parts' metas (framing); groundY: the height of the neutral ground (below what stands on it);
//   view: the side it is first seen from (yaw about y from +z, radians; pitch up from level).
export function stage(ctx, opts) {
  const { scene, renderer, camera, lights } = ctx;
  const { box } = placeOf(opts.metas), { centre, radius, box: fbox } = placeOf(opts.metas, 'frame');
  const R = Math.max(radius, 2);
  // a wide plain disc of neutral grey, a hair under the lowest part
  const gy = opts.groundY ?? box.min.y;
  const ground = new Mesh(new CircleGeometry(Math.max(4000, R * 40), 96), new MeshStandardMaterial({ color: 0x8d8a84, roughness: 1, metalness: 0 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(centre.x, gy - 0.02, centre.z); ground.receiveShadow = true; ground.name = 'parts-ground';
  scene.add(ground);
  if (scene.fog) scene.fog.density = Math.min(scene.fog.density ?? 0, 0.00004);
  camera.near = Math.max(0.05, R / 400); camera.far = Math.max(20000, R * 60); camera.updateProjectionMatrix();

  // shadows from a soft key over the parts only
  const key = lights.key;
  if (key.castShadow) {
    const sc = key.shadow.camera, e = R * 1.15; sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = R * 6 + 50; sc.updateProjectionMatrix();
    key.shadow.normalBias = Math.min(0.12, R / 400);
  }
  const keyDir = new Vector3(-0.55, 0.75, 0.35).normalize();
  const aimKey = (dir) => { key.target.position.copy(centre); key.position.copy(centre).addScaledVector(dir, R * 3 + 20); key.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; };
  if (!key.target.parent) scene.add(key.target);
  aimKey(keyDir);

  // ------------------------------------------------------------------ the orbit (a pad over the canvas takes the pointer)
  const o = { yaw: opts.view?.[0] ?? -0.9, pitch: opts.view?.[1] ?? 0.32, dist: 0, tc: centre.clone(), c: centre.clone(), ty: 0, tp: 0, td: 0, fitted: true };
  o.ty = o.yaw; o.tp = o.pitch;
  // the distance at which the frame box's eight corners just fit the view (with a margin), from where it is seen now
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new Vector3(i & 1 ? fbox.max.x : fbox.min.x, i & 2 ? fbox.max.y : fbox.min.y, i & 4 ? fbox.max.z : fbox.min.z));
  const probe = camera.clone(), pv = new Vector3();
  const fit = (cam) => {
    probe.fov = cam.fov; probe.aspect = cam.aspect; probe.near = 0.01; probe.far = 1e7; probe.updateProjectionMatrix();
    const dir = new Vector3(Math.sin(o.ty) * Math.cos(o.tp), Math.sin(o.tp), Math.cos(o.ty) * Math.cos(o.tp));
    let lo = 0.1, hi = R * 40;
    for (let k = 0; k < 40; k++) {
      const d = (lo + hi) / 2; probe.position.copy(centre).addScaledVector(dir, d); probe.lookAt(centre); probe.updateMatrixWorld();
      let ok = true; for (const c of corners) { pv.copy(c).project(probe); if (pv.z > 1 || pv.z < -1 || Math.abs(pv.x) > 0.92 || Math.abs(pv.y) > 0.86) { ok = false; break; } }
      if (ok) hi = d; else lo = d;
    }
    return hi;
  };
  const host = renderer.domElement.parentElement;
  const pad = document.createElement('div'); pad.className = 'parts-pad';
  pad.style.cssText = 'position:absolute;inset:0;z-index:1;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab';
  host.append(pad); autoRemove(pad, renderer.domElement);
  const pts = new Map(); let two = null;
  const rel = (e) => { const b = pad.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const pan = (dx, dy) => {   // move the centre in the screen's plane, by pixels
    const k = o.td * Math.tan(MathUtils.degToRad(camera.fov) / 2) * 2 / (pad.clientHeight || 1);
    const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    o.tc.addScaledVector(right, -dx * k).addScaledVector(up, dy * k);
  };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pad.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { p: rel(e), b: e.button, s: e.shiftKey }); pad.style.cursor = 'grabbing';
    if (pts.size === 2) { const [a, b] = [...pts.values()].map((x) => x.p); two = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; } });
  pad.addEventListener('pointermove', (e) => {
    const s = pts.get(e.pointerId); if (!s) return;
    const cur = rel(e), dx = cur[0] - s.p[0], dy = cur[1] - s.p[1]; s.p = cur;
    if (pts.size >= 2 && two) {
      const [a, b] = [...pts.values()].map((x) => x.p), d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      o.td = MathUtils.clamp(o.td * two.d / d, R * 0.05, R * 12); pan(m[0] - two.m[0], m[1] - two.m[1]); two = { d, m }; o.fitted = false; return;
    }
    if (s.b === 2 || s.s || e.shiftKey) { pan(dx, dy); o.fitted = false; return; }
    o.ty -= dx * 0.006; o.tp = MathUtils.clamp(o.tp + dy * 0.005, -0.15, 1.5);
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) two = null; if (!pts.size) pad.style.cursor = 'grab'; };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', up);
  pad.addEventListener('wheel', (e) => { e.preventDefault(); const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; o.td = MathUtils.clamp(o.td * Math.exp(MathUtils.clamp(d, -120, 120) * 0.0025), R * 0.05, R * 12); o.fitted = false; }, { passive: false });
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
  pad.addEventListener('dblclick', (e) => { e.preventDefault(); o.tc.copy(centre); o.fitted = true; o.td = fit(camera); });

  const sph = new Vector3(), skyDome = scene.children.find((m) => m.isMesh && m.renderOrder === -10);
  function update(t, dt, cam) {
    if (!o.dist) { o.dist = o.td = fit(cam); }
    if (o.fitted) o.td = fit(cam);   // follow the window's shape until the visitor zooms
    const k = ctx.STILL ? 1 : 1 - Math.exp(-dt * 12);
    o.yaw += (o.ty - o.yaw) * k; o.pitch += (o.tp - o.pitch) * k; o.dist += (o.td - o.dist) * k; o.c.lerp(o.tc, k);
    sph.set(Math.sin(o.yaw) * Math.cos(o.pitch), Math.sin(o.pitch), Math.cos(o.yaw) * Math.cos(o.pitch));
    cam.position.copy(o.c).addScaledVector(sph, o.dist);
    if (cam.position.y < gy + 0.3) cam.position.y = gy + 0.3;
    cam.lookAt(o.c); cam.updateMatrixWorld();
    if (skyDome) skyDome.position.copy(cam.position);
  }

  // an even sky light by day; by night the moon, and whatever the scene lights itself (opts.night)
  const white = new Color(0xffffff), warm = new Color(0xfff4e6), moon = new Color(0x9fb4d8);
  const gDay = new Color(0x8d8a84), gNight = new Color(0x2a2c30);
  function applyColors(col, n) {
    lights.hemi.color.copy(col.sky1).lerp(white, 0.6); lights.hemi.groundColor.set(0x9a948a).lerp(new Color(0x141820), n);
    lights.hemi.intensity = MathUtils.lerp(1.9, 0.22, n);
    key.color.copy(warm).lerp(moon, n); key.intensity = MathUtils.lerp(1.5, 0.18, n);
    lights.back.intensity = MathUtils.lerp(0.5, 0.12, n);
    ground.material.color.copy(gDay).lerp(gNight, n);
    if (opts.night) opts.night(col, n);
  }

  return {
    camera: { pos: centre.clone().add(new Vector3(0, R * 0.4, R * 2.5)), look: centre.clone(), fov: opts.fov ?? 45 },
    update, applyColors, ground,
    orbit: { get: () => ({ yaw: +o.yaw.toFixed(3), pitch: +o.pitch.toFixed(3), dist: +o.dist.toFixed(2), centre: o.c.toArray().map((x) => +x.toFixed(2)) }),
      set(yaw, pitch, dist) { o.ty = o.yaw = yaw; o.tp = o.pitch = pitch; if (dist) { o.td = o.dist = dist; o.fitted = false; } } },
    dispose() { pad.remove(); },
  };
}

// ------------------------------------------------------------------ the list: a panel over the page (?parts=1), and a
// small bar naming the parts shown in the viewer (?part=...), with links between them
const FA_DIGITS = (x) => String(x).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const linkTo = (params) => { const q = new URLSearchParams(location.search); for (const k of ['part', 'solo', 'parts']) q.delete(k); for (const [k, v] of Object.entries(params)) q.set(k, v); const s = q.toString(); return location.pathname + (s ? `?${s}` : ''); };

// the engine removes its canvas when the scene goes (another place, another state): take our overlays with it
function autoRemove(el, canvas) {
  if (!canvas) return;
  const t = setInterval(() => { if (!canvas.isConnected || !el.isConnected) { clearInterval(t); el.remove(); } }, 1000);
}

export function partsPanel(registry, { shown = null, solo = false, total = null, canvas = null } = {}) {
  addStyle();
  const el = document.createElement('div');
  if (shown) {   // the viewer: which parts, and the way back
    const metas = registry.filter((p) => shown.includes(p.meta.id)).map((p) => p.meta);
    el.className = 'parts-bar'; el.setAttribute('lang', 'fa'); el.dir = 'rtl';
    el.innerHTML = `<b>بخش: ${metas.map((m) => esc(m.fa)).join('، ')}</b><span lang="en" dir="ltr">${metas.map((m) => esc(m.en)).join(', ')}</span>`
      + `<nav><a href="${esc(linkTo({ parts: 1 }))}">همهٔ بخش‌ها</a>`
      + (solo ? `<a href="${esc(linkTo({ part: shown.join(',') }))}">با پایه‌ها</a>` : (metas.some((m) => m.needs?.length) ? `<a href="${esc(linkTo({ part: shown.join(','), solo: 1 }))}">تنها، بی پایه</a>` : ''))
      + `<a href="${esc(linkTo({}))}">همهٔ صحنه</a></nav>`;
  } else {       // the list
    el.className = 'parts-panel'; el.setAttribute('lang', 'fa'); el.dir = 'rtl'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'بخش‌های صحنه / Parts of the scene');
    const ms = (c) => (c?.ms != null ? `${c.ms.toFixed(1)}` : '?');
    el.innerHTML = `<header><h2>بخش‌های صحنه <span lang="en" dir="ltr">Parts of the scene</span></h2><a class="x" href="${esc(linkTo({}))}" aria-label="بستن / Close">×</a></header>`
      + `<ol>${registry.map(({ meta: m }) => `<li>
        <a class="open" href="${esc(linkTo({ part: m.id }))}"><b>${esc(m.fa)}</b> <span lang="en" dir="ltr">${esc(m.en)}</span></a>
        <p>${esc(m.about.fa)}</p><p lang="en" dir="ltr">${esc(m.about.en)}</p>
        <small>هزینهٔ فریم ${FA_DIGITS(ms(m.cost))} میلی‌ثانیه${m.needs?.length ? ` · پایه: ${m.needs.map((n) => esc(registry.find((p) => p.meta.id === n)?.meta.fa || n)).join('، ')}` : ''}</small>
        <small lang="en" dir="ltr">${ms(m.cost)} ms a frame${m.needs?.length ? ` · needs ${m.needs.map(esc).join(', ')}` : ''} · <code>?part=${esc(m.id)}</code></small>
      </li>`).join('')}</ol>`
      + (total != null ? `<footer>همهٔ صحنه با هم ${FA_DIGITS(total.toFixed(1))} میلی‌ثانیه <span lang="en" dir="ltr">· the whole scene ${total.toFixed(1)} ms</span></footer>` : '');
  }
  document.body.append(el); setTimeout(() => autoRemove(el, canvas), 0);
  return el;
}

function addStyle() {
  if (document.getElementById('parts-style')) return;
  const st = document.createElement('style'); st.id = 'parts-style';
  st.textContent = `
.parts-panel,.parts-bar{position:fixed;z-index:30;color:#f3f1ea;background:rgba(14,18,24,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
  font:400 14px/1.55 Vazirmatn,Vazir,Tahoma,"Geeza Pro",system-ui,sans-serif;border-radius:14px;box-shadow:0 4px 24px rgba(0,0,0,.25)}
.parts-panel{top:64px;right:16px;width:min(380px,calc(100vw - 32px));max-height:calc(100vh - 140px);overflow:auto;padding:10px 0 6px}
.parts-panel header{display:flex;align-items:center;justify-content:space-between;padding:0 16px 6px}
.parts-panel h2{margin:0;font-size:16px;font-weight:700}.parts-panel h2 span{font-weight:400;opacity:.7;font-size:13px;margin-inline-start:6px}
.parts-panel .x{color:inherit;text-decoration:none;font-size:22px;line-height:1;padding:2px 6px;opacity:.8}
.parts-panel ol{list-style:none;margin:0;padding:0}
.parts-panel li{padding:8px 16px;border-top:1px solid rgba(255,255,255,.1)}
.parts-panel .open{color:#ffd9a0;text-decoration:none}.parts-panel .open:hover b{text-decoration:underline}
.parts-panel .open span{color:#e9e4da;opacity:.75;font-size:13px}
.parts-panel p{margin:2px 0;font-size:13px}.parts-panel p[lang=en]{opacity:.7;font-size:12px;text-align:left}
.parts-panel small{display:block;opacity:.75;font-size:12px}.parts-panel small[lang=en]{text-align:left}.parts-panel code{font-size:11px}
.parts-panel footer{padding:8px 16px 4px;border-top:1px solid rgba(255,255,255,.1);font-size:12px;opacity:.8}
.parts-bar{top:64px;right:16px;max-width:calc(100vw - 32px);padding:8px 14px;display:flex;flex-direction:column;gap:2px}
.parts-bar span{opacity:.75;font-size:12px}.parts-bar nav{display:flex;gap:14px;flex-wrap:wrap}.parts-bar a{color:#ffd9a0;font-size:13px}
@media (max-width:600px){.parts-panel{top:auto;bottom:12px;right:12px;width:calc(100vw - 24px);max-height:58vh}.parts-bar{top:72px;right:12px}}`;
  document.head.append(st);
}

// A part made when a visitor first comes near, and drawn only then (from the opening view it costs nothing): `nearPart(build, (camera) => near?)` gives a build for the
// registry. After a jump on the map many come near at once: they wait in one queue for each scene and are made a few milliseconds a picture, so that the page never
// stands still longer than the longest single step; the shadow picture is drawn anew with each that comes. `build` may be a generator with a `yield` between its steps (each under ~10 ms on a desk computer is right).
const QUEUES = new WeakMap(), PART = 10;   // ms of making in one picture
// { rest: 60 }: let go again (its shapes, on the card and in memory) when nobody was near for so many seconds, and made anew when one comes back; materials and sheets stay, they are shared (28 Dec 2026)
export const nearPart = (make, near, { rest = 0 } = {}) => (ctx) => {
  const g = new Group(); let o = null, asked = false, seen = 0; if (!QUEUES.has(ctx)) QUEUES.set(ctx, { list: [], at: -1, again: 0 }); const Q = QUEUES.get(ctx);
  g.userData.update = (t, dt, cam) => {
    const on = near(cam); g.visible = on; if (on && !o && !asked) { asked = true; Q.list.push({ g, make, near, done(x) { o = x; g.add(x); shade(ctx); Q.again = performance.now() + 500; } }); }
    if (Q.list.length && performance.now() - Q.at > 3) { work(Q, ctx, cam); Q.at = performance.now(); }   // (the first of them to be updated in a picture does the work for all; by the real clock: the scene's stands still for who wants no motion)
    if (Q.again && performance.now() > Q.again) { Q.again = 0; shade(ctx); }   // (once more when all has settled: trees choose their level a picture or two later)
    if (on) { seen = performance.now(); o?.userData.update?.(t, dt, cam); } else if (rest && o && performance.now() - seen > rest * 1000) { const was = o; o = null; asked = false; g.remove(was); was.traverse((m) => { m.geometry?.dispose(); if (m.isInstancedMesh || m.isBatchedMesh) m.dispose(); }); }
  };
  return g;
};
const shade = (ctx) => { if (ctx.renderer) ctx.renderer.shadowMap.needsUpdate = true; };
function work(Q, ctx, cam) {
  const t0 = performance.now();
  do {
    let i = Q.list.findIndex((q) => q.near(cam)); if (i < 0) i = 0; const q = Q.list[i];   // what is near now comes first
    if (!q.it) { const x = q.make(ctx); if (typeof x?.next !== 'function') { Q.list.splice(i, 1); q.done(x); continue; } q.it = x; }
    const r = q.it.next(); if (r.done) { Q.list.splice(i, 1); q.done(r.value); }
  } while (Q.list.length && (ctx.STILL || performance.now() - t0 < PART));   // (a still view is drawn once: all at once there)
}
