// The map in 3D: Iran and the lands round it with their real heights (ETOPO 2022) in true proportion of size (one
// equal-area projection), in nature's own colours drawn from data (land cover, vegetation, rock, snow, water), the
// heights raised by a factor that is always shown. Loaded only when someone opens 3D: this module, three.js and the
// terrain come in then. The map is usable at once on a coarse relief (~0.5 MB); Iran's fine data, then the region's,
// then the rivers arrive behind it and fade in. Everything is kept in the browser's cache between visits.
// Drag to move, right-drag (or two fingers, or Shift + arrows) to turn and tilt, wheel or pinch to zoom; buttons back to
// Iran and out to the region. Pins as on the flat map; the page (map.js) gives the tips, filters and list.
import { Vector3 } from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { createTerrain, loadGrid, loadCover, fetchCached } from '../map/terrain3d.js';
import { fwd, inv } from '../map/albers.js';
import { unproject } from '../map/project.js';
import { AREAS, areaIn, pathRings, inRings } from '../map/areas.js';

const FA = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EXAG0 = 10;   // the opening height factor: the closest to the look of a printed relief map
const EXAG_NEAR = 3; // close up (60 km) the factor eases down to this, so peaks keep their true shape better
const LOOK_KEY = 'map3d-look';
// zoomed out, names only for the built places and these few (of the world-famous ones); the rest appear on zooming in
const TOP = ['naqsh-e-jahan-square', 'imam-reza-shrine', 'pasargadae', 'hafezieh', 'bisotun-inscription'];

// natural features named when zoomed in (Persian and English); d: shown when the camera is closer than d km
const FEATURES = [
  // ranges
  { k: 'range', fa: 'البرز', en: 'Alborz', at: [51.6, 36.2], d: 2600 }, { k: 'range', fa: 'زاگرس', en: 'Zagros', at: [50.6, 31.6], d: 2600 },
  { k: 'range', fa: 'کپه‌داغ', en: 'Kopet Dag', at: [58.2, 37.9], d: 1800 }, { k: 'range', fa: 'هندوکش', en: 'Hindu Kush', at: [69.6, 35.7], d: 3200 },
  { k: 'range', fa: 'قفقاز', en: 'Caucasus', at: [44.6, 42.7], d: 3200 }, { k: 'range', fa: 'توروس', en: 'Taurus', at: [33.6, 37.2], d: 3200 },
  { k: 'range', fa: 'کوه‌های حجاز', en: 'Hejaz', at: [39.0, 25.2], d: 3200 }, { k: 'range', fa: 'پامیر', en: 'Pamir', at: [73.0, 38.4], d: 3200 },
  { k: 'range', fa: 'تفتان', en: 'Taftan', at: [61.13, 28.6], d: 450 }, { k: 'range', fa: 'دماوند', en: 'Damavand', at: [52.11, 35.95], d: 650 },
  { k: 'range', fa: 'سبلان', en: 'Sabalan', at: [47.82, 38.27], d: 500 }, { k: 'range', fa: 'دنا', en: 'Dena', at: [51.44, 30.95], d: 450 },
  // deserts
  { k: 'desert', fa: 'دشت کویر', en: 'Dasht-e Kavir', at: [54.6, 34.5], d: 2600 }, { k: 'desert', fa: 'دشت لوت', en: 'Dasht-e Lut', at: [58.9, 30.3], d: 2600 },
  { k: 'desert', fa: 'ربع‌الخالی', en: 'Empty Quarter', at: [50.0, 20.2], d: 5500 }, { k: 'desert', fa: 'نفود', en: 'Nafud', at: [41.6, 28.4], d: 3600 },
  { k: 'desert', fa: 'قره‌قوم', en: 'Karakum', at: [59.3, 39.6], d: 3600 }, { k: 'desert', fa: 'قزل‌قوم', en: 'Kyzylkum', at: [63.6, 42.2], d: 3600 },
  { k: 'desert', fa: 'بیابان سوریه', en: 'Syrian Desert', at: [39.8, 32.6], d: 3600 }, { k: 'desert', fa: 'ریگستان', en: 'Registan', at: [65.4, 30.7], d: 2600 },
  // lakes
  { k: 'lake', fa: 'دریاچهٔ ارومیه', en: 'Lake Urmia', at: [45.45, 37.6], d: 1500 }, { k: 'lake', fa: 'دریاچهٔ نمک', en: 'Namak Lake', at: [51.85, 34.75], d: 900 },
  { k: 'lake', fa: 'مهارلو', en: 'Maharlou', at: [52.8, 29.47], d: 450 }, { k: 'lake', fa: 'بختگان', en: 'Bakhtegan', at: [53.85, 29.4], d: 700 },
  { k: 'lake', fa: 'گاوخونی', en: 'Gavkhuni', at: [52.95, 32.2], d: 600 }, { k: 'lake', fa: 'هامون', en: 'Hamun', at: [61.3, 31.25], d: 900 },
  { k: 'lake', fa: 'جازموریان', en: 'Jazmurian', at: [58.9, 27.4], d: 700 }, { k: 'lake', fa: 'دریاچهٔ وان', en: 'Lake Van', at: [42.9, 38.65], d: 1500 },
  { k: 'lake', fa: 'سوان', en: 'Lake Sevan', at: [45.3, 40.35], d: 900 }, { k: 'lake', fa: 'دریای مرده', en: 'Dead Sea', at: [35.5, 31.5], d: 1500 },
  { k: 'lake', fa: 'دریاچهٔ آرال', en: 'Aral Sea', at: [59.6, 45.2], d: 3200 }, { k: 'lake', fa: 'قره‌بغازگل', en: 'Kara-Bogaz-Gol', at: [53.5, 41.3], d: 1800 },
  // rivers (on their course)
  { k: 'river', fa: 'کارون', en: 'Karun', at: [48.68, 31.32], d: 900 }, { k: 'river', fa: 'کرخه', en: 'Karkheh', at: [48.0, 31.9], d: 700 },
  { k: 'river', fa: 'دز', en: 'Dez', at: [48.42, 32.35], d: 500 }, { k: 'river', fa: 'سفیدرود', en: 'Sefid-Rud', at: [49.85, 37.3], d: 700 },
  { k: 'river', fa: 'ارس', en: 'Aras', at: [45.65, 38.95], d: 900 }, { k: 'river', fa: 'اترک', en: 'Atrak', at: [57.92, 37.4], d: 700 },
  { k: 'river', fa: 'زاینده‌رود', en: 'Zayandeh-Rud', at: [51.67, 32.64], d: 600 }, { k: 'river', fa: 'هیرمند', en: 'Helmand', at: [64.36, 31.6], d: 1200 },
  { k: 'river', fa: 'دجله', en: 'Tigris', at: [43.49, 34.93], d: 1500 }, { k: 'river', fa: 'فرات', en: 'Euphrates', at: [41.1, 34.42], d: 1500 },
  { k: 'river', fa: 'آمودریا', en: 'Amu Darya', at: [63.6, 39.1], d: 1800 }, { k: 'river', fa: 'سیردریا', en: 'Syr Darya', at: [65.5, 44.85], d: 1800 },
  { k: 'river', fa: 'سند', en: 'Indus', at: [67.86, 26.42], d: 1800 }, { k: 'river', fa: 'نیل', en: 'Nile', at: [31.18, 27.18], d: 2200 },
];

export async function open3d(box, ctx) {
  const { PLACES, SEAS } = ctx;
  box.innerHTML = `<div class="t3-load" role="status"><div class="bar"><i></i></div><span><span lang="fa">بارگیری پستی و بلندی</span> · Loading the terrain <b></b></span></div>`;
  const bar = box.querySelector('.bar i'), txt = box.querySelector('.t3-load b');
  const base = new URL('../terrain/', document.baseURI);
  const [V, C] = await Promise.all(['vectors.json', 'cover.json'].map(async (f) => (await fetch(new URL(f, base))).json()));
  const G = { ...V.grids, coarse: C.grids.coarse }, CG = C.grids;
  // what comes first (a coarse relief, ~0.2 MB), then the rest behind the open map: the region's cover, Iran's fine
  // heights and cover, the region's heights, the rivers
  const firstB = G.coarse.bytes, allB = firstB + CG.region.bytes + G.iran.bytes + CG.iran.bytes + G.region.bytes + 280000;
  let got = 0;
  const tick = (n) => {
    got += n;
    if (bar.isConnected) { bar.style.width = `${Math.min(100, (100 * got) / firstB).toFixed(1)}%`; txt.textContent = `${(got / 1048576).toFixed(1)} / ${(firstB / 1048576).toFixed(1)} MB`; }
    else if (sharp) { sharp.querySelector('b').textContent = `${(got / 1048576).toFixed(1)} / ${(allB / 1048576).toFixed(1)} MB`; }
  };
  let sharp = null;
  tick(0);
  const [coarse, R] = await Promise.all([loadGrid(new URL('coarse.bin', base), G.coarse, G.coarse.bytes, tick), ctx.loadRegion()]);
  if (ctx.dead()) return null;
  txt.textContent = '…';
  await new Promise((r) => requestAnimationFrame(r));

  let look = 'natural'; try { look = localStorage.getItem(LOOK_KEY) === 'relief' ? 'relief' : 'natural'; } catch {}
  const T = createTerrain(box, { V, C, region: { h: coarse, g: G.coarse } }, { theme: ctx.theme, exag: EXAG0, preserve: !!ctx.preserve, look });
  const { camera } = T, cv = T.canvas;
  box.querySelector('.t3-load').remove();
  sharp = document.createElement('div'); sharp.className = 't3-sharp'; sharp.setAttribute('role', 'status');
  sharp.innerHTML = '<i></i><span><span lang="fa">ریزه‌کاری‌ها در راه است</span> · Sharpening <b></b></span>'; box.append(sharp); tick(0);
  cv.tabIndex = 0; cv.setAttribute('role', 'application');
  cv.setAttribute('aria-label', 'Relief map of Iran and the region in 3D. Arrow keys move, Shift and arrows turn and tilt, plus and minus zoom.');

  // ------------------------------------------------------------------ the camera
  const controls = new MapControls(camera, cv);
  controls.zoomToCursor = true; controls.enableDamping = !REDUCED(); controls.dampingFactor = 0.12;
  controls.minDistance = 6; controls.maxDistance = 9500; controls.maxPolarAngle = (70 * Math.PI) / 180;
  controls.keyPanSpeed = 22; controls.listenToKeyEvents(cv);
  const P = (lon, lat) => { const [x, y] = fwd(lon, lat); return new Vector3(x, 0, -y); };
  const narrow = () => box.clientWidth < 600 && box.clientHeight > box.clientWidth;
  // views: a target, a span to fill, a tilt from straight down and a heading (0: north up). On a tall narrow phone the
  // Iran view fills the width with Iran (its far east and west just at the edges) and tilts more, so less of the
  // lands round it shows above and below.
  const VIEWS = {
    get iran() { return narrow() ? { t: P(54.2, 31.4), w: 1450, h: 1500, tilt: 30, head: 0 } : { t: P(53.2, 32.3), w: 2150, h: 1900, tilt: 16, head: 0 }; },
    region: { t: P(54.3, 29.4), w: 5500, h: 4000, tilt: 14, head: 0 },   // Egypt to India, Yemen to Kazakhstan
  };
  const fitD = (v) => {
    if (v.d) return v.d;
    const tv = Math.tan((camera.fov * Math.PI) / 360), th = tv * (camera.aspect || 1.6);
    return Math.max(v.w / 2 / th, v.h / 2 / tv) * 1.04;
  };
  function place(v) {
    const d = fitD(v), tl = (v.tilt * Math.PI) / 180, hd = (v.head * Math.PI) / 180;
    return { t: v.t.clone(), p: v.t.clone().add(new Vector3(Math.sin(hd) * Math.sin(tl) * d, Math.cos(tl) * d, Math.cos(hd) * Math.sin(tl) * d)) };
  }
  let fly = null;
  function flyTo(v, ms = 1300) {
    const to = place(v), from = { t: controls.target.clone(), p: camera.position.clone() };
    if (REDUCED()) ms = 0;
    fly = { from, to, t0: performance.now(), ms };
    wake();
  }
  // never under the ground, never lost in space: the target stays on the map, the camera above the ground
  const [rx0, ry0, rx1, ry1] = T.rect;
  function keep() {
    const t = controls.target;
    t.x = Math.min(rx1, Math.max(rx0, t.x)); t.z = Math.min(-ry0, Math.max(-ry1, t.z));
    const ex = T.exag * 0.001;
    t.y = Math.max(0, T.heightAt(t.x, -t.z)) * ex;
    const g = T.heightAt(camera.position.x, -camera.position.z) * ex, d = camera.position.distanceTo(t), min = g + Math.max(0.6, d * 0.04);
    if (camera.position.y < min) camera.position.y = min;
  }

  // ------------------------------------------------------------------ pins and names (DOM over the canvas)
  const layer = document.createElement('div'); layer.className = 't3-layer'; box.append(layer);
  const names = document.createElement('div'); names.className = 't3-names'; layer.append(names);
  const pinBox = document.createElement('div'); pinBox.className = 't3-pins'; layer.append(pinBox);
  const ex0 = () => T.exag * 0.001;
  const pins = PLACES.map((p) => {
    const [x, y] = fwd(p.lon, p.lat), h = Math.max(T.heightAt(x, y), 0);
    const b = document.createElement('button'); b.type = 'button';
    b.className = 't3-pin' + (p.built ? ' built' : '') + (p.imaginary ? ' imaginary' : '');
    b.innerHTML = '<i class="stem"></i><i class="dot"></i>';
    b.dataset.id = p.id; b.setAttribute('aria-label', `${p.en.place}${p.imaginary ? ' (imaginary)' : ''}`);
    pinBox.append(b);
    const lab = document.createElement('span'); lab.className = 't3-lab' + (p.built ? ' built' : '') + (p.imaginary ? ' imaginary' : ''); lab.lang = 'fa';
    lab.textContent = p.fa.place; lab.dataset.id = p.id; names.append(lab);
    const q = { p, x, y, h, b, lab, sx: 0, sy: 0, on: true, vis: false, off: null };
    b.addEventListener('click', (e) => ctx.pick(p, e, [q.sx, q.sy]));
    b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') ctx.hover(p, e); });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') ctx.unhover(); });
    b.addEventListener('focus', () => { const r = b.getBoundingClientRect(); ctx.hover(p, null, [r.left + r.width / 2, r.top + r.height / 2]); });
    b.addEventListener('blur', () => ctx.unhover());
    return q;
  });
  const reheight = () => { for (const q of pins) q.h = Math.max(T.heightAt(q.x, q.y), 0); lightsAt(); };
  // country, sea and feature names: the countries as the flat map names them (Natural Earth, Persian and English)
  const label = (fa, en, cls) => { const e = document.createElement('span'); e.className = 't3-name ' + cls; e.innerHTML = `<b lang="fa">${fa}</b><small>${en}</small>`; names.append(e); return e; };
  const hasPlaces = new Set(PLACES.map((p) => p.country || 'IR'));
  // each country: points over its land every 30 km, so its name can sit in the middle of the part in view
  const LAT = 30, cnames = R.countries.filter((c) => +c.a > 400 || c.iso === 'PS').map((c) => {
    const rings = pathRings(c.d).map((r) => r.map(([u, v]) => fwd(...unproject(u, v))));
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const r of rings) for (const [x, y] of r) { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); }
    const pts = [];
    for (let y = Math.ceil(by0 / LAT) * LAT; y <= by1; y += LAT) for (let x = Math.ceil(bx0 / LAT) * LAT; x <= bx1; x += LAT) if (x > rx0 + 260 && x < rx1 - 260 && y > ry0 + 260 && y < ry1 - 260 && inRings(rings, x, y)) pts.push([x, y]);
    const [lo, la] = unproject(...c.l), [x, y] = fwd(lo, la);
    if (!pts.length) pts.push([x, y]);
    return { x, y, x0: x, y0: y, pts, rings, el: label(c.fa, c.en, 'cty' + (c.iso === 'PS' ? ' ps' : '')), iso: c.iso, has: hasPlaces.has(c.iso) };
  });
  // seas and features: each has its own area (areas.js); the name is tried only at points inside it, nearest its own spot first
  const withArea = (n, key, step) => { const A = areaIn(AREAS[key], fwd); n.A = A; n.cand = A.pts(step); n.x0 = n.x; n.y0 = n.y; return n; };
  const snames = SEAS.map((s) => { const [x, y] = fwd(...(s.far3 || [s.lon, s.lat])); return withArea({ x, y, sea: true, key: s.en, must: s.en === 'Persian Gulf', el: label(s.fa, s.en, 'sea') }, s.en, 15); });
  const fnames = FEATURES.map((f) => { const [x, y] = fwd(...f.at); return withArea({ x, y, f, key: f.en, el: label(f.fa, f.en, 'feat ' + f.k) }, f.en, f.k === 'river' ? 6 : 8); });
  for (const n of cnames) n.key = n.iso;

  const v3 = new Vector3();
  function toScreen(x, y, h, out) {
    v3.set(x, h * ex0(), -y).project(camera);
    out.ok = v3.z < 1 && v3.x > -1.02 && v3.x < 1.02 && v3.y > -1.02 && v3.y < 1.05;
    out.sx = ((v3.x + 1) / 2) * W; out.sy = ((1 - v3.y) / 2) * H;
    return out;
  }
  let W = 1, H = 1, laidOut = false;
  // each frame: pins follow the ground; names keep the spot chosen for them at the last rest
  function placeDom() {
    for (const q of pins) {
      toScreen(q.x, q.y, q.h, q);
      q.vis = q.ok && q.on;
      q.b.style.transform = `translate(${q.sx.toFixed(1)}px,${q.sy.toFixed(1)}px)`;
      q.b.hidden = !q.vis;
      if (q.off && q.vis) q.lab.style.transform = `translate(${(q.sx + q.off[0]).toFixed(1)}px,${(q.sy + q.off[1]).toFixed(1)}px) translate(-50%,-50%)`;
      else q.lab.hidden = true;
      if (q.off && q.vis) q.lab.hidden = false;
    }
    for (const n of [...cnames, ...snames, ...fnames]) {
      toScreen(n.x, n.y, n.f ? Math.max(0, T.heightAt(n.x, n.y)) : 0, n);
      if (n.shown && n.ok) { n.el.hidden = false; n.el.style.transform = `translate(${(n.sx + (n.dx || 0)).toFixed(1)}px,${(n.sy + (n.dy || 0)).toFixed(1)}px) translate(-50%,-50%)`; } else n.el.hidden = true;
    }
  }
  // at rest: choose which names show, where, so none overlap one another, a pin, a button or the picture's edge
  const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const sv = { ok: false, sx: 0, sy: 0 };
  // is this screen spot over water? (a ray to sea level; the ground there lies below it)
  const ndc = new Vector3(), dir = new Vector3();
  function overWater(sx, sy) {
    ndc.set((sx / W) * 2 - 1, 1 - (sy / H) * 2, 0.5).unproject(camera); dir.copy(ndc).sub(camera.position);
    if (dir.y >= 0) return false;
    const t = -camera.position.y / dir.y, x = camera.position.x + dir.x * t, z = camera.position.z + dir.z * t;
    return T.heightAt(x, -z) < -5;
  }
  // the map point under a screen spot, on the level hy (world units); and whether a name there stands in its own area
  function groundAt(sx, sy, hy = 0) {
    ndc.set((sx / W) * 2 - 1, 1 - (sy / H) * 2, 0.5).unproject(camera); dir.copy(ndc).sub(camera.position);
    if (dir.y >= 0) return null;
    const t = (hy - camera.position.y) / dir.y;
    return [camera.position.x + dir.x * t, -(camera.position.z + dir.z * t)];
  }
  function ownAt(n, sx, sy, hy) {
    const g = groundAt(sx, sy, hy); if (!g) return false;
    return n.rings ? inRings(n.rings, g[0], g[1]) : n.A.has(g[0], g[1]);
  }
  function layout() {
    const boxes = [], phone = W < 600, B = box.getBoundingClientRect();
    for (const e of [ui, box.parentElement.querySelector('.modesw'), sharp?.isConnected ? sharp : null]) { if (!e) continue; const r = e.getBoundingClientRect(); boxes.push([r.left - B.left - 4, r.top - B.top - 4, r.right - B.left + 4, r.bottom - B.top + 4]); }
    const dist = camera.position.distanceTo(controls.target);
    const f = H / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const dots = pins.filter((q) => q.vis).map((q) => [q.sx - 8, q.sy - 28, q.sx + 8, q.sy + 1]);   // the dot stands on its stem, above the spot
    const pad = (b) => [b[0] - 4, b[1] - 2, b[2] + 4, b[3] + 2];
    const M = 10;
    const free = (b) => b[0] > M && b[1] > M && b[2] < W - M && b[3] < H - M && !boxes.some((o) => overlaps(pad(b), o)) && !dots.some((o) => overlaps(b, o));
    // a name's world spot must be well inside the map (not in the faded edge)
    const inside = (x, y) => x > rx0 + 200 && x < rx1 - 200 && y > ry0 + 200 && y < ry1 - 200;
    const tryAt = (n, shifts) => {
      const w = n.el.offsetWidth || 90, h = n.el.offsetHeight || 30;
      for (const [dx, dy] of shifts(w, h)) {
        const b = [n.sx + dx - w / 2, n.sy + dy - h / 2, n.sx + dx + w / 2, n.sy + dy + h / 2];
        if (free(b) && ownAt(n, n.sx + dx, n.sy + dy, 0)) { boxes.push(b); n.shown = true; n.dx = dx; n.dy = dy; return true; }
      }
      return false;
    };
    // a sea or a feature: at the point inside its area nearest its own spot (on screen) whose box is free; a sea's name
    // lies over its own water along its width too. If none: smaller; then over unbuilt pins; the Persian Gulf always shows.
    const builtDots = pins.filter((q) => q.vis && q.p.built).map((q) => [q.sx - 8, q.sy - 28, q.sx + 8, q.sy + 1]);
    const ex = ex0();
    const putArea = (n, hOf, wide) => {
      n.shown = false; n.el.classList.remove('tight', 'over');
      toScreen(n.x0, n.y0, hOf(n.x0, n.y0), sv); const ax = sv.sx, ay = sv.sy;
      const cs = [];
      for (const [x, y] of n.cand) { if (!inside(x, y)) continue; const hy = hOf(x, y); toScreen(x, y, hy, sv); if (sv.ok) cs.push([x, y, hy, sv.sx, sv.sy, Math.hypot(sv.sx - ax, sv.sy - ay)]); }
      if (!cs.length) return false;
      cs.sort((a, b) => a[5] - b[5]);
      // thin the list where the points crowd on screen
      const pick = []; for (const c of cs) { if (pick.length > 160) break; if (!pick.some((p) => Math.abs(p[3] - c[3]) < 6 && Math.abs(p[4] - c[4]) < 6)) pick.push(c); }
      n.el.hidden = false;
      // stages: [smaller, pins it must keep clear of, how far out from its middle the name must still be over its area (a
      // share of its width; 0: only its middle), may cover pins]
      const unbuilt = dots.filter((d) => !builtDots.some((o) => o[0] === d[0] && o[1] === d[1]));
      const E = wide ? 0.38 : 0, E2 = wide ? 0.2 : 0;
      const stages = [[false, dots, E, false], [true, dots, E, false], [true, dots, E2, false], [true, builtDots, E, true], [true, builtDots, E2, true], ...(n.must ? [[true, [], 0, true]] : [])];
      for (const [tight, ds, ends, cover] of stages) {
        n.el.classList.toggle('tight', tight);
        const w = n.el.offsetWidth || 90, h = n.el.offsetHeight || 30;
        let best = null;
        for (const [x, y, hy, sx, sy, d] of pick) {
          const b = [sx - w / 2, sy - h / 2, sx + w / 2, sy + h / 2];
          if (!(b[0] > M && b[1] > M && b[2] < W - M && b[3] < H - M) || boxes.some((o) => overlaps(pad(b), o)) || ds.some((o) => overlaps(b, o))) continue;
          if (ends && (!ownAt(n, sx - w * ends, sy, hy * ex) || !ownAt(n, sx + w * ends, sy, hy * ex))) continue;
          if (!cover) { best = [x, y, b]; break; }
          // covering pins: the spot that covers the fewest (built ones count most), then the nearest
          const cost = builtDots.filter((o) => overlaps(b, o)).length * 100 + unbuilt.filter((o) => overlaps(b, o)).length + d / 1000;
          if (!best || cost < best[3]) best = [x, y, b, cost];
        }
        if (best) {
          const [x, y, b] = best;
          boxes.push(b); n.shown = true; n.x = x; n.y = y; n.dx = 0; n.dy = 0;
          n.el.classList.toggle('over', cover && dots.some((o) => overlaps(b, o)));
          return true;
        }
      }
      n.el.classList.remove('tight');
      return false;
    };
    for (const n of snames) putArea(n, () => 0, true);
    // countries: at the middle of their land in view; those with places first, Palestine always tried
    const order = [...cnames].sort((a, b) => (b.iso === 'PS') - (a.iso === 'PS') || b.has - a.has);
    for (const n of order) {
      n.shown = false;
      let sx = 0, sy = 0, wx = 0, wy = 0, k = 0;
      for (const [x, y] of n.pts) { toScreen(x, y, 0, sv); if (sv.ok && sv.sx > W * 0.04 && sv.sx < W * 0.96 && sv.sy > H * 0.04 && sv.sy < H * 0.96) { sx += sv.sx; sy += sv.sy; wx += x; wy += y; k++; } }
      if (!k) continue;
      const cx = sx / k, cy = sy / k;
      n.x = wx / k; n.y = wy / k; toScreen(n.x, n.y, 0, n); if (!n.ok) continue;
      n.el.hidden = false; const px = (Math.sqrt(k) * LAT / dist) * f, w = n.el.offsetWidth || 80;
      if (px < w * 1.15 && n.iso !== 'PS' && !(n.has && px > w * 0.7)) continue;
      if (n.iso === 'IR' && dist < 2400) continue;   // Iran's own name only when zoomed out
      // the middle of its land in view first; if a pin or name is there, the nearest free spot still on its land
      const cand = [[0, 0], [0, -1], [0, 1]].map(([a, b]) => [a, b * (n.el.offsetHeight || 28)]);
      const land = [];
      for (const [x, y] of n.pts) { toScreen(x, y, 0, sv); if (sv.ok) land.push([sv.sx - n.sx, sv.sy - n.sy, Math.hypot(sv.sx - cx, sv.sy - cy)]); }
      land.sort((a, b) => a[2] - b[2]);
      const lim = n.iso === 'PS' ? 12 : 240, stp = Math.max(1, Math.floor(land.length / lim)); for (let i = 0; i < land.length && cand.length < lim + 3; i += stp) cand.push([land[i][0], land[i][1]]);
      tryAt(n, () => cand);
    }
    const hGround = (x, y) => Math.max(0, T.heightAt(x, y));
    for (const n of fnames) {
      n.shown = false; n.el.classList.remove('tight'); if (dist > n.f.d) continue;
      putArea(n, hGround, false);
    }
    boxes.push(...dots);
    // built first, then by importance (`imp`: 1 world-famous … 3)
    const rank = (p) => (p.built ? 0 : p.imp || 2);
    let vis = pins.filter((q) => q.vis).sort((a, b) => rank(a.p) - rank(b.p) || a.sy - b.sy);
    if (dist > 1500) vis = vis.filter((q) => q.p.built || TOP.includes(q.p.id));
    else if (dist > 800) vis = vis.filter((q) => rank(q.p) <= 2);
    if (phone) vis = vis.slice(0, dist > 2000 ? 8 : 12);
    const keepIds = new Set(vis.map((q) => q.p.id));
    for (const q of pins) if (!keepIds.has(q.p.id)) q.off = null;
    const dirs = [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
    const freeL = (b) => b[0] > M && b[1] > M && b[2] < W - M && b[3] < H - M && !boxes.some((o) => overlaps(pad(b), o));
    for (const q of vis) {
      q.lab.hidden = false; const w = q.lab.offsetWidth || q.lab.textContent.length * 7.5, h = q.lab.offsetHeight || 18;
      q.off = null;
      for (const r of [12, 22]) {
        for (const [dx, dy] of dirs) {
          const cx = q.sx + dx * (r - 2 + (dx ? w / 2 : 0)), cy = q.sy - 18 + dy * (r + (dy ? h / 2 : 0));
          const b = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
          if (freeL(b)) { boxes.push(b); q.off = [cx - q.sx, cy - q.sy]; break; }
        }
        if (q.off) break;
      }
    }
    laidOut = true; layer.classList.remove('moving');
    placeDom();
  }

  // ------------------------------------------------------------------ the buttons: Iran, region, look, height
  const ui = document.createElement('div'); ui.className = 't3-ui'; box.append(ui);
  ui.innerHTML = `<button type="button" class="btn" data-v="iran"><span lang="fa">ایران</span> · Iran</button><button type="button" class="btn" data-v="region"><span lang="fa">منطقه</span> · Region</button>
    <button type="button" class="btn t3-look" aria-pressed="false" title="The plain relief look (colour from height and slope only) · نمای ساده از روی بلندی و شیب"></button>
    <label class="t3-ex btn" title="Heights are raised by this factor; ×1 is true scale · ارتفاع‌ها این‌قدر بزرگ‌تر از واقعی‌اند؛ ×۱ اندازهٔ واقعی است"><span class="lab"><span lang="fa">ارتفاع <b class="fa"></b></span> · Height <b class="en"></b></span><input type="range" min="1" max="15" step="1" aria-label="Height factor (1 is true scale)"></label>`;
  ui.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { ctx.unpin(); flyTo(VIEWS[b.dataset.v]); }));
  const lookB = ui.querySelector('.t3-look');
  const paintLook = () => { const r = T.look === 'relief'; lookB.innerHTML = r ? '<span lang="fa">طبیعی</span> · Natural' : '<span lang="fa">برجسته</span> · Relief'; lookB.setAttribute('aria-pressed', String(r)); };
  lookB.addEventListener('click', () => { T.setLook(T.look === 'relief' ? 'natural' : 'relief'); try { localStorage.setItem(LOOK_KEY, T.look); } catch {} paintLook(); dirty = true; wake(); });
  paintLook();
  const rng = ui.querySelector('input'), exFa = ui.querySelector('b.fa'), exEn = ui.querySelector('b.en');
  const fmt = (x) => (Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1));
  const paintEx = (x) => { const s = fmt(x); exFa.textContent = `×${FA(s)}`; exEn.textContent = `×${s}${s === '1' ? ' (true)' : ''}`; rng.setAttribute('aria-valuetext', `Height ×${s}${s === '1' ? ', true scale' : ''}`); };
  rng.value = EXAG0; paintEx(EXAG0);
  // the camera keeps its height over the ground in proportion as the factor changes
  let needBake = false;
  function setEx(x, bake) {
    const k = x / T.exag; T.setExag(x, bake);
    controls.target.y *= k;
    needBake = !bake;
    paintEx(x); lightsAt(); keep(); dirty = true; wake();
  }
  // until the visitor chooses a factor, it eases from ×10 down to ×3 as the camera comes closer than 600 km
  let userEx = null;
  const autoEx = (d) => { if (d >= 600) return EXAG0; if (d <= 60) return EXAG_NEAR; const t = Math.log(d / 60) / Math.log(10), s = t * t * (3 - 2 * t); return EXAG_NEAR + (EXAG0 - EXAG_NEAR) * s; };
  function followEx() {
    if (userEx !== null) return;
    const want = Math.round(autoEx(camera.position.distanceTo(controls.target)) * 10) / 10;
    if (Math.abs(want - T.exag) >= 0.1) { setEx(want, false); rng.value = Math.round(want); }
  }
  rng.addEventListener('input', () => { userEx = +rng.value; setEx(userEx, false); });
  rng.addEventListener('change', () => { userEx = +rng.value; setEx(userEx, true); needBake = false; });
  // keys: + and − zoom; the controls do the arrows (Shift: turn and tilt)
  cv.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_') {
      const k = e.key === '+' || e.key === '=' ? 0.8 : 1.25, t = controls.target;
      const d = camera.position.clone().sub(t).multiplyScalar(k), L = d.length();
      if (L > controls.minDistance && L < controls.maxDistance) camera.position.copy(t).add(d);
      e.preventDefault(); dirty = true; wake();
    }
  });
  function lightsAt() { T.setLights(pins.filter((q) => q.on).map((q) => ({ x: q.x, y: q.y, h: q.h, big: q.p.built }))); }

  // ------------------------------------------------------------------ drawing only when something changes
  let raf = 0, dirty = true, restT = 0, dead = false;
  const fades = [];   // grids fading in: { k: 'rMix' | 'iMix', t0 }
  function frame(now) {
    raf = 0; if (dead) return;
    let moving = false;
    if (fly) {
      const k = fly.ms ? Math.min(1, (now - fly.t0) / fly.ms) : 1, e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      const dA = fly.from.p.distanceTo(fly.from.t), dB = fly.to.p.distanceTo(fly.to.t), d = Math.exp(Math.log(dA) + (Math.log(dB) - Math.log(dA)) * e);
      controls.target.lerpVectors(fly.from.t, fly.to.t, e);
      const dirA = fly.from.p.clone().sub(fly.from.t).normalize(), dirB = fly.to.p.clone().sub(fly.to.t).normalize();
      camera.position.copy(controls.target).add(dirA.lerp(dirB, e).normalize().multiplyScalar(d));
      if (k >= 1) fly = null;
      moving = true; dirty = true;
    }
    for (let i = fades.length - 1; i >= 0; i--) {
      const F = fades[i], k = REDUCED() ? 1 : Math.min(1, (now - F.t0) / 900);
      T.setMix(F.k, k * k * (3 - 2 * k)); dirty = true; moving = true;
      if (k >= 1) { fades.splice(i, 1); T.bakeLight(); reheight(); }
    }
    if (controls.update()) { moving = true; dirty = true; }
    if (dirty) {
      followEx();
      keep(); T.render(); placeDom(); dirty = false;
      if (!layer.classList.contains('moving') && laidOut) layer.classList.add('moving');
      restT = now;
    }
    if (moving || fly) raf = requestAnimationFrame(frame);
    else if (now - restT < 160) raf = requestAnimationFrame(frame);
    else { if (needBake) { T.bakeLight(); needBake = false; T.render(); } layout(); }
  }
  function wake() { if (!raf && !dead) raf = requestAnimationFrame(frame); }
  controls.addEventListener('change', () => { dirty = true; wake(); });
  controls.addEventListener('start', () => { ctx.unpin(); wake(); });
  for (const ev of ['pointerdown', 'wheel', 'keydown', 'touchstart']) cv.addEventListener(ev, wake, { passive: true });
  const ro = new ResizeObserver(() => {
    W = box.clientWidth; H = box.clientHeight; if (!W || !H) return;
    T.resize(W, H); dirty = true; wake();
  });
  ro.observe(box);
  W = box.clientWidth; H = box.clientHeight; T.resize(W, H);
  const start = place(ctx.view === 'region' ? VIEWS.region : VIEWS.iran);
  controls.target.copy(start.t); camera.position.copy(start.p); controls.update();
  followEx();
  lightsAt();
  wake();
  requestAnimationFrame(() => box.classList.add('ready'));

  // ------------------------------------------------------------------ the rest of the data, behind the open map
  const rest = (async () => {
    const coverR = await loadCover(new URL('cover-region.bin', base), CG.region, CG.region.bytes, tick);
    if (dead) return;
    T.setCover('region', coverR, CG.region); dirty = true; wake();
    const [iran, coverI] = await Promise.all([loadGrid(new URL('iran.bin', base), G.iran, G.iran.bytes, tick), loadCover(new URL('cover-iran.bin', base), CG.iran, CG.iran.bytes, tick)]);
    if (dead) return;
    T.setCover('iran', coverI, CG.iran); T.setIran(iran, G.iran); fades.push({ k: 'iMix', t0: performance.now() }); wake();
    const region = await loadGrid(new URL('region.bin', base), G.region, G.region.bytes, tick);
    if (dead) return;
    T.setRegion(region, G.region); fades.push({ k: 'rMix', t0: performance.now() }); wake();
    const rv = await fetchCached(new URL('rivers.json', base), CG.iran.bytes + CG.region.bytes, tick);
    if (dead) return;
    T.setRivers(JSON.parse(await rv.text())); dirty = true; wake();
    sharp.remove(); box.classList.add('sharp');
  })().catch((e) => { console.warn('3D map: the finer data did not load', e); sharp?.remove(); });

  return {
    T, controls, rest,
    setTheme(t) { T.setTheme(t); dirty = true; wake(); },
    setKind(shown) { for (const q of pins) { q.on = shown(q.p); q.b.classList.toggle('off', !q.on); } lightsAt(); dirty = true; wake(); },
    locate(p) { const [x, y] = fwd(p.lon, p.lat); const q = pins.find((z) => z.p.id === p.id); flyTo({ t: new Vector3(x, 0, -y), d: 520, tilt: 30, head: 0 }); return new Promise((r) => { const w = () => (fly ? requestAnimationFrame(w) : setTimeout(() => r([q.sx + box.getBoundingClientRect().left, q.sy + box.getBoundingClientRect().top]), 200)); w(); }); },
    go(v) { flyTo(VIEWS[v]); },
    look(lon, lat, d, tilt = 40, head = 0) { const [x, y] = fwd(lon, lat); flyTo({ t: new Vector3(x, 0, -y), d, tilt, head }, 0); },
    view(v) { const s = place(VIEWS[v]); controls.target.copy(s.t); camera.position.copy(s.p); controls.update(); dirty = true; wake(); },
    setExag(x) { rng.value = x; userEx = x; setEx(x, true); },
    // for the checks: the names on show, each with the map point under its middle (lon, lat)
    names() {
      const o = [];
      for (const n of [...cnames, ...snames, ...fnames]) {
        if (!n.shown || n.el.hidden) continue;
        const r = n.el.getBoundingClientRect(), B = box.getBoundingClientRect();
        const g = groundAt(r.left + r.width / 2 - B.left, r.top + r.height / 2 - B.top, n.f ? Math.max(0, T.heightAt(n.x, n.y)) * ex0() : 0);
        o.push({ kind: n.f ? n.f.k : n.sea ? 'sea' : 'country', key: n.key, at: g && inv(...g), tight: n.el.classList.contains('tight') });
      }
      return o;
    },
    get dist() { return camera.position.distanceTo(controls.target); },
    setLook(l) { T.setLook(l); paintLook(); dirty = true; wake(); },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); T.destroy(); box.innerHTML = ''; },
  };
}
