// The part viewer (/parts/): every module that exports `meta` + `build` (one thing per file; src/lib/README.md),
// listed by place and kind with its Persian and English names, and any one shown alone: orbit camera, day or night
// light, a ground grid, wireframe, a 1.8 m figure for scale, its measured size and triangle count beside its meta, and
// its sources. ?part=<meta.id> opens one; ?night=1 starts at night. The list comes from tools/build.mjs (parts:index),
// read from the sources at build time; a part's module is loaded only when it is shown.
import {
  WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Color, Mesh, PlaneGeometry, MeshStandardMaterial,
  GridHelper, CapsuleGeometry, SphereGeometry, BoxGeometry, Group, NeutralToneMapping, SRGBColorSpace, PCFSoftShadowMap, Vector3, Box3,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PARTS } from 'parts:index';
import { byId } from '../places.js';
import { partContext, countTris, sizeOf, validateMeta, paletteAt, partHooks } from '../lib/part.js';

const KIND = {
  building: ['ساختمان', 'Buildings'], 'building-part': ['بخش‌های ساختمان', 'Building parts'], statue: ['تندیس', 'Statues'], relief: ['نقش برجسته', 'Reliefs'],
  inscription: ['کتیبه', 'Inscriptions'], plant: ['گیاه', 'Plants'], tree: ['درخت', 'Trees'], prop: ['اشیا', 'Props'], person: ['مردم', 'People'],
  animal: ['جانوران', 'Animals'], material: ['مواد', 'Materials'], terrain: ['زمین', 'Ground'], water: ['آب', 'Water'], sky: ['آسمان', 'Sky'],
};
const KORDER = Object.keys(KIND);
const placeName = (id) => (id === 'shared' ? { fa: 'مشترک میان صحنه‌ها', en: 'Shared (src/lib)' } : { fa: byId(id)?.fa?.place || id, en: byId(id)?.en?.place || id });
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const $ = (s) => document.querySelector(s);
const q = new URLSearchParams(location.search);

// ---------------------------------------------------------------------------------------------- the list
const groupsEl = $('#groups');
function renderList(filter = '') {
  const f = filter.trim().toLowerCase();
  const match = (p) => !f || [p.meta.id, p.meta.name.fa, p.meta.name.en, p.meta.kind, p.file].some((s) => String(s).toLowerCase().includes(f));
  const byPlace = new Map();
  for (const p of PARTS) if (match(p)) { const k = p.meta.place; if (!byPlace.has(k)) byPlace.set(k, []); byPlace.get(k).push(p); }
  const places = [...byPlace.keys()].sort((a, b) => (a === 'shared') - (b === 'shared') || a.localeCompare(b));
  let html = '';
  for (const pl of places) {
    const n = placeName(pl);
    html += `<h2><span lang="fa" dir="rtl">${esc(n.fa)}</span><span>${esc(n.en)}</span></h2>`;
    const list = byPlace.get(pl);
    for (const k of KORDER) {
      const items = list.filter((p) => p.meta.kind === k); if (!items.length) continue;
      html += `<h3>${esc(KIND[k][1])} · <span lang="fa">${esc(KIND[k][0])}</span></h3>`;
      for (const p of items) {
        const bad = validateMeta(p.meta).length ? ' bad' : '';
        html += `<a href="?part=${encodeURIComponent(p.meta.id)}" data-id="${esc(p.meta.id)}" class="${bad}"><span class="en">${esc(p.meta.name.en)}</span><span class="fa" lang="fa" dir="rtl">${esc(p.meta.name.fa)}</span></a>`;
      }
    }
  }
  groupsEl.innerHTML = html || '<p style="color:var(--mute);padding:8px">No parts match. · <span lang="fa">قطعه‌ای پیدا نشد.</span></p>';
  markCurrent();
}
function markCurrent() { for (const a of groupsEl.querySelectorAll('a')) a.setAttribute('aria-current', a.dataset.id === current?.meta.id ? 'true' : 'false'); }
groupsEl.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-id]'); if (!a) return;
  e.preventDefault(); document.body.classList.remove('open'); show(a.dataset.id);
});
$('#q').addEventListener('input', (e) => renderList(e.target.value));
$('#menu').addEventListener('click', () => document.body.classList.toggle('open'));

// ---------------------------------------------------------------------------------------------- the view
const stage = $('#stage');
const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: q.get('debug') === '1' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = NeutralToneMapping; renderer.outputColorSpace = SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
renderer.domElement.className = 'scene3d';
stage.append(renderer.domElement);
const camera = new PerspectiveCamera(45, 1, 0.05, 5000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.08;

let night = q.get('night') === '1' || document.documentElement.dataset.theme === 'night' ? 1 : 0, wire = false, figOn = true;
let current = null, view = null, token = 0;
const col = paletteAt(night);

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); new ResizeObserver(resize).observe(stage);

function dispose(root) {
  root?.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v && v.isTexture) v.dispose(); m.dispose(); }
  });
}

// a plain 1.8 m figure: legs and body in one capsule, the head a ball; it casts a shadow like the part
function figure() {
  const g = new Group(), m = new MeshStandardMaterial({ color: 0xd2643a, roughness: 0.7 });
  const body = new Mesh(new CapsuleGeometry(0.19, 1.17, 6, 12), m); body.position.y = 0.775; body.scale.z = 0.7;
  const head = new Mesh(new SphereGeometry(0.115, 16, 12), m); head.position.y = 1.8 - 0.115;
  for (const o of [body, head]) { o.castShadow = true; g.add(o); }
  g.name = 'figure 1.8 m';
  return g;
}

const niceStep = (L) => { const s = [0.1, 0.25, 0.5, 1, 2, 5, 10, 25, 50, 100]; return s.find((x) => L / x <= 40) || 100; };

async function show(id) {
  const entry = PARTS.find((p) => p.meta.id === id);
  if (!entry) { $('#empty').hidden = false; return; }
  const my = ++token;
  current = entry; markCurrent();
  const u = new URL(location.href); u.searchParams.set('part', id); history.replaceState(null, '', u.href.replace(/%2F/g, '/'));
  $('#empty').hidden = true; info({ loading: true });
  let mod;
  try { mod = await entry.load(); } catch (e) { if (my === token) info({ error: e }); console.error(e); return; }
  if (my !== token) return;

  if (view) dispose(view.scene); view = null;
  const scene = new Scene();
  const ctx = partContext({ renderer, scene, camera, night, place: entry.meta.place, era: q.get('era') || undefined });
  const t0 = performance.now();
  let out, err = null;
  try { out = await mod.build(ctx); } catch (e) { err = e; console.error(e); }   // (a part may return a promise: one whose mesh is fetched)
  if (my !== token) { if (out?.isObject3D) dispose(out); return; }
  const buildMs = performance.now() - t0;
  if (err || !out) { view = { scene, root: new Group(), hooks: partHooks(new Group()) }; info({ error: err || new Error('build returned nothing') }); return; }

  // a material is shown on a ball and a block
  let root = out, isMat = false;
  if (out.isMaterial) {
    isMat = true; root = new Group();
    const ball = new Mesh(new SphereGeometry(1, 96, 64), out); ball.position.set(-1.3, 1, 0);
    const blk = new Mesh(new BoxGeometry(1.6, 1.6, 1.6), out); blk.position.set(1.3, 0.8, 0);
    for (const o of [ball, blk]) { o.castShadow = o.receiveShadow = true; root.add(o); }
    if (out.userData.applyColors) root.userData.applyColors = out.userData.applyColors;
  }
  scene.add(root);
  root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.castShadow === false && o.receiveShadow === false) o.receiveShadow = true; });
  const sky = entry.meta.kind === 'sky', late = root.userData.ready;   // (a part whose mesh is fetched after build: userData.ready, a promise)
  if (late?.then && !countTris(root)) { await Promise.race([late, new Promise((r) => setTimeout(r, 15000))]).catch(() => {}); if (my !== token) { dispose(root); return; } }   // (nothing there yet: measured when it has come)
  const sz = sky ? { w: 0, d: 0, h: 0, box: new Box3(new Vector3(-15, 0, -15), new Vector3(15, 10, 15)) } : sizeOf(root);
  const box = sz.box.isEmpty() ? new Box3(new Vector3(-1, 0, -1), new Vector3(1, 2, 1)) : sz.box.clone();
  const c = box.getCenter(new Vector3()), r = Math.max(1, box.getSize(new Vector3()).length() / 2);

  // ground, grid and the figure
  const L = Math.max(box.max.x - box.min.x, box.max.z - box.min.z, 4) * 1.6 + 6, step = niceStep(L);
  const N = Math.ceil(L / step / 2) * 2, gsize = N * step;
  const ground = new Mesh(new PlaneGeometry(gsize * 3, gsize * 3), new MeshStandardMaterial({ color: 0x9c978c, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(c.x, Math.min(0, box.min.y) - 0.01, c.z); ground.receiveShadow = true; scene.add(ground);
  const grid = new GridHelper(gsize, N, 0x444444, 0x777777); grid.position.set(c.x, ground.position.y + 0.004, c.z);
  grid.material.transparent = true; grid.material.opacity = 0.45; grid.material.depthWrite = false; scene.add(grid);
  const fig = figure(); fig.position.set(box.min.x - 1.0, ground.position.y, Math.min(box.max.z, c.z + 2)); fig.visible = figOn; scene.add(fig);

  // light: a sun (or the moon) and the sky's light, the shadow fitted round the part
  const hemi = new HemisphereLight(0xffffff, 0x888888, 1); scene.add(hemi);
  const sun = new DirectionalLight(0xffffff, 2); sun.castShadow = true;
  sun.position.copy(c).add(new Vector3(0.55, 0.8, 0.45).normalize().multiplyScalar(r * 3 + 20)); sun.target.position.copy(c);
  const sc = sun.shadow.camera; sc.left = sc.bottom = -r * 1.3; sc.right = sc.top = r * 1.3; sc.near = 1; sc.far = r * 6 + 60;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02 * Math.max(1, r / 20);
  scene.add(sun, sun.target);
  ctx.lights.hemi.intensity = 0;

  // the camera: in front of the part, a little above, the whole of it in view
  camera.near = Math.max(0.02, r / 2000); camera.far = Math.max(3000, r * 60);
  if (sky) { camera.position.set(0, 1.7, 0.01); controls.target.set(0, 8, -30); }
  else { const fit = Math.min(1, camera.aspect) , d = r / Math.sin((camera.fov * Math.PI / 180) / 2) / fit * 1.15; camera.position.copy(c).add(new Vector3(0.45, 0.32, 1).normalize().multiplyScalar(d)); controls.target.copy(c); }
  camera.updateProjectionMatrix(); controls.update();

  view = { scene, root, hemi, sun, ground, grid, fig, ctx, hooks: partHooks(root), mod, entry, sz, isMat, buildMs, tris: countTris(root) };
  setWire(wire); applyLight();
  info(); const mine = view;
  late?.then?.(() => { if (view !== mine) return; view.sz = sizeOf(root); view.tris = countTris(root); setWire(wire); applyLight(); info(); }, () => {});
}

function applyLight() {
  if (!view) return;
  paletteAt(night, col);
  const { scene, hemi, sun, ground } = view;
  scene.background = new Color(night ? 0x0a101c : 0xc9d6e3);
  hemi.color.set(night ? 0x24304c : 0xdde8f5); hemi.groundColor.set(night ? 0x2a2016 : 0x8a8070); hemi.intensity = night ? 0.45 : 1.1;
  sun.color.set(night ? 0x8ea6d6 : 0xfff3e2); sun.intensity = night ? 0.45 : 2.6;
  ground.material.color.set(night ? 0x2a2a2e : 0x9c978c);
  sun.shadow.needsUpdate = true;
}

function setWire(on) {
  wire = on;
  view?.root.traverse((o) => { for (const m of [].concat(o.material || [])) if ('wireframe' in m && !m.isSpriteMaterial) m.wireframe = on; });
}

function info(st = {}) {
  const el = $('#info'); el.hidden = !$('#inf').matches('[aria-pressed=true]');
  const m = current?.meta; if (!m) return;
  const pn = placeName(m.place), k = KIND[m.kind] || [m.kind, m.kind];
  let h = `<b lang="fa" dir="rtl">${esc(m.name.fa)}</b><br><b>${esc(m.name.en)}</b><div class="id">${esc(m.id)} · ${esc(current.file)}</div>`;
  if (st.loading) { el.innerHTML = h + '<p>Loading… · <span lang="fa">در حال بارگذاری…</span></p>'; return; }
  if (st.error) { el.innerHTML = h + `<p class="warn">Could not show it alone: ${esc(st.error.message || st.error)}<br><span lang="fa" dir="rtl">این قطعه به‌تنهایی ساخته نشد.</span></p>`; return; }
  const v = view, s = v?.sz, ms = m.size;
  const fmt = (x) => (x >= 10 ? x.toFixed(1) : x.toFixed(2));
  const rows = [
    ['Kind', `${esc(k[1])} · <span lang="fa">${esc(k[0])}</span>`],
    ['Place', `${esc(pn.en)} · <span lang="fa">${esc(pn.fa)}</span>`],
    ['Made', esc(m.made) + (m.generator ? ` (${esc(m.generator)})` : '')],
  ];
  if (s && !v.isMat && m.kind !== 'sky') rows.push(['Size', `${fmt(s.w)} × ${fmt(s.d)} × ${fmt(s.h)} m (w × d × h)` + (ms ? `<br><span style="color:var(--mute)">meta: ${ms.w} × ${ms.d} × ${ms.h} m</span>` : '')]);
  if (v) {
    const over = m.budget?.tris && v.tris > m.budget.tris;
    rows.push(['Triangles', `<span class="${over ? 'warn' : ''}">${v.tris.toLocaleString('en')}</span>` + (m.budget?.tris ? ` / budget ${m.budget.tris.toLocaleString('en')}` : '')]);
    rows.push(['Build', `${v.buildMs.toFixed(0)} ms`]);
  }
  h += '<table>' + rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('') + '</table>';
  h += `<div style="margin-top:4px;color:var(--mute)">Sources · <span lang="fa">منابع</span></div><ul>${(m.sources || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const probs = validateMeta(m);
  if (probs.length) h += `<div class="warn">Meta: ${probs.map(esc).join('; ')}</div>`;
  el.innerHTML = h;
}

// buttons
const press = (b, on) => b.setAttribute('aria-pressed', on ? 'true' : 'false');
$('#night').addEventListener('click', (e) => { night = night ? 0 : 1; press(e.currentTarget, night); document.documentElement.dataset.theme = night ? 'night' : 'day'; applyLight(); });
$('#wire').addEventListener('click', (e) => { setWire(!wire); press(e.currentTarget, wire); });
$('#fig').addEventListener('click', (e) => { figOn = !figOn; press(e.currentTarget, figOn); if (view?.fig) view.fig.visible = figOn; });
$('#inf').addEventListener('click', (e) => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; press(e.currentTarget, on); $('#info').hidden = !on || !current; });
press($('#night'), night); document.documentElement.dataset.theme = night ? 'night' : 'day';

// the loop
let last = performance.now(), T = 0;
function frame() {
  const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; T += dt;
  controls.update();
  if (view && !view.broken) {
    try { view.hooks.update(T, dt, camera); view.hooks.applyColors(col, night); renderer.render(view.scene, camera); }
    catch (e) { console.error(e); view.broken = true; info({ error: e }); }
  }
  requestAnimationFrame(frame);
}
resize(); renderList(); requestAnimationFrame(frame);
const first = q.get('part');
if (first) show(first);
else if (innerWidth <= 760) document.body.classList.add('open');

if (q.get('debug') === '1') window.__parts = { PARTS, show, camera, controls, get view() { return view; }, renderer, frame: () => { if (!view || view.broken) return -1; const t = performance.now(); try { renderer.render(view.scene, camera); } catch (e) { view.broken = true; info({ error: e }); return -1; } renderer.getContext().finish(); return performance.now() - t; } };
