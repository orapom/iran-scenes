// The map in 3D: Iran and the lands round it with their real heights (ETOPO 2022) in true proportion of size (one
// equal-area projection), the heights raised by a factor that is always shown. Loaded only when someone opens 3D: this
// module, three.js and the terrain (about 4 MB for Iran, 3 MB more for the region) come in then, with a progress bar.
// Drag to move, right-drag (or two fingers, or Shift + arrows) to turn and tilt, wheel or pinch to zoom; buttons back to
// Iran and out to the region. Pins as on the flat map; the page (map.js) gives the tips, filters and list.
import { Vector3 } from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { createTerrain, loadGrid } from '../map/terrain3d.js';
import { fwd } from '../map/albers.js';
import { unproject } from '../map/project.js';

const FA = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EXAG0 = 10;   // the opening height factor: the closest to the look of a printed relief map

export async function open3d(box, ctx) {
  const { PLACES, SEAS } = ctx;
  box.innerHTML = `<div class="t3-load" role="status"><div class="bar"><i></i></div><span><span lang="fa">بارگیری پستی و بلندی</span> · Loading the terrain <b></b></span></div>`;
  const bar = box.querySelector('.bar i'), txt = box.querySelector('.t3-load b');
  const base = new URL('./terrain/', document.baseURI);
  const V = await (await fetch(new URL('vectors.json', base))).json();
  const total = V.grids.iran.bytes + V.grids.region.bytes; let got = 0;
  const tick = (n) => { got += n; bar.style.width = `${Math.min(100, (100 * got) / total).toFixed(1)}%`; txt.textContent = `${(got / 1048576).toFixed(1)} / ${(total / 1048576).toFixed(1)} MB`; };
  tick(0);
  // Iran first (it is what the first view shows), the region with it
  const [iran, region, R] = await Promise.all([loadGrid(new URL('iran.bin', base), V.grids.iran, tick), loadGrid(new URL('region.bin', base), V.grids.region, tick), ctx.loadRegion()]);
  if (ctx.dead()) return null;
  txt.textContent = '…';
  await new Promise((r) => requestAnimationFrame(r));

  const T = createTerrain(box, { V, iran, region }, { theme: ctx.theme, exag: EXAG0, preserve: !!ctx.preserve });
  const { camera } = T, cv = T.canvas;
  box.querySelector('.t3-load').remove();
  cv.tabIndex = 0; cv.setAttribute('role', 'application');
  cv.setAttribute('aria-label', 'Relief map of Iran and the region in 3D. Arrow keys move, Shift and arrows turn and tilt, plus and minus zoom.');

  // ------------------------------------------------------------------ the camera
  const controls = new MapControls(camera, cv);
  controls.zoomToCursor = true; controls.enableDamping = !REDUCED(); controls.dampingFactor = 0.12;
  controls.minDistance = 6; controls.maxDistance = 9500; controls.maxPolarAngle = (70 * Math.PI) / 180;
  controls.keyPanSpeed = 22; controls.listenToKeyEvents(cv);
  const P = (lon, lat) => { const [x, y] = fwd(lon, lat); return new Vector3(x, 0, -y); };
  // views: a target, a distance, a tilt from straight down and a heading (0: north up)
  const VIEWS = {
    iran: { t: P(53.2, 32.3), w: 2150, h: 1900, tilt: 16, head: 0 },
    region: { t: P(54.3, 29.4), w: 5500, h: 4000, tilt: 14, head: 0 },   // Egypt to India, Yemen to Kazakhstan
  };
  // the distance at which a span w x h km fills the view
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
  // country and sea names: the countries as the flat map names them (Natural Earth, Persian and English)
  const label = (fa, en, cls) => { const e = document.createElement('span'); e.className = 't3-name ' + cls; e.innerHTML = `<b lang="fa">${fa}</b><small>${en}</small>`; names.append(e); return e; };
  const KM = 111.32 / (1000 / ((63.6 - 43.8) * Math.cos((32.5 * Math.PI) / 180)));   // km per unit of the flat map
  const cnames = R.countries.filter((c) => c.a > 400 || c.iso === 'PS').map((c) => { const [lo, la] = unproject(...c.l); const [x, y] = fwd(lo, la); return { x, y, size: Math.sqrt(c.a) * KM, el: label(c.fa, c.en, 'cty' + (c.iso === 'PS' ? ' ps' : '')), iso: c.iso }; });
  const snames = SEAS.map((s) => { const [x, y] = fwd(...(s.far3 || [s.lon, s.lat])); return { x, y, size: 3000, sea: true, el: label(s.fa, s.en, 'sea') }; });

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
    for (const n of [...cnames, ...snames]) {
      toScreen(n.x, n.y, 0, n);
      if (n.shown && n.ok) { n.el.hidden = false; n.el.style.transform = `translate(${(n.sx + (n.dx || 0)).toFixed(1)}px,${(n.sy + (n.dy || 0)).toFixed(1)}px) translate(-50%,-50%)`; } else n.el.hidden = true;
    }
  }
  // at rest: choose which names show, where, so none overlap (the flat map's rule: built places first; countries and seas
  // where they are big enough on screen)
  const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  function layout() {
    const boxes = [], phone = W < 600, B = box.getBoundingClientRect();
    // the buttons over the map (and the 2D/3D switch) are obstacles too
    for (const e of [ui, box.parentElement.querySelector('.modesw')]) { if (!e) continue; const r = e.getBoundingClientRect(); boxes.push([r.left - B.left - 4, r.top - B.top - 4, r.right - B.left + 4, r.bottom - B.top + 4]); }
    const dist = camera.position.distanceTo(controls.target);
    const f = H / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const dots = pins.filter((q) => q.vis).map((q) => [q.sx - 8, q.sy - 28, q.sx + 8, q.sy + 1]);   // the dot stands on its stem, above the spot
    const pad = (b) => [b[0] - 4, b[1] - 2, b[2] + 4, b[3] + 2];
    const free = (b) => b[0] > 2 && b[1] > 2 && b[2] < W - 2 && b[3] < H - 2 && !boxes.some((o) => overlaps(pad(b), o));
    for (const n of snames) {
      n.shown = false; toScreen(n.x, n.y, 0, n); if (!n.ok) continue;
      // a sea's name may move a little off its spot to keep clear of the coast's pins
      n.el.hidden = false; const w = n.el.offsetWidth || 90, h = n.el.offsetHeight || 30;
      for (const [dx, dy] of [[0, 0], [0, -h * 0.8], [0, h * 0.8]]) {
        const b = [n.sx + dx - w / 2, n.sy + dy - h / 2, n.sx + dx + w / 2, n.sy + dy + h / 2];
        if (free(b) && !dots.some((o) => overlaps(b, o))) { boxes.push(b); n.shown = true; n.dx = dx; n.dy = dy; break; }
      }
    }
    for (const n of cnames) {
      n.shown = false; toScreen(n.x, n.y, 0, n); if (!n.ok) continue;
      n.el.hidden = false; const px = (n.size / dist) * f, w = n.el.offsetWidth || 80, h = n.el.offsetHeight || 28;
      if (px < w * 1.3 && n.iso !== 'PS') continue;
      if (n.iso === 'IR' && dist < 2400) continue;   // Iran's own name only when zoomed out
      const b = [n.sx - w / 2, n.sy - h / 2, n.sx + w / 2, n.sy + h / 2];
      if (free(b) && !dots.some((o) => overlaps(b, o))) { boxes.push(b); n.shown = true; }
    }
    boxes.push(...dots);
    // built first, then by importance (`imp`: 1 world-famous … 3)
    const rank = (p) => (p.built ? 0 : p.imp || 2);
    let vis = pins.filter((q) => q.vis).sort((a, b) => rank(a.p) - rank(b.p) || a.sy - b.sy);
    // zoomed out, names only for the built places and the world-famous ones; closer in, more, then every place in view
    if (dist > 1500) vis = vis.filter((q) => rank(q.p) <= 1);
    else if (dist > 800) vis = vis.filter((q) => rank(q.p) <= 2);
    if (phone) vis = vis.slice(0, dist > 2000 ? 8 : 12);
    const keepIds = new Set(vis.map((q) => q.p.id));
    for (const q of pins) if (!keepIds.has(q.p.id)) q.off = null;
    const dirs = [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
    for (const q of vis) {
      q.lab.hidden = false; const w = q.lab.offsetWidth || q.lab.textContent.length * 7.5, h = q.lab.offsetHeight || 18;
      q.off = null;
      for (const r of [12, 22]) {
        for (const [dx, dy] of dirs) {
          const cx = q.sx + dx * (r - 2 + (dx ? w / 2 : 0)), cy = q.sy - 18 + dy * (r + (dy ? h / 2 : 0));
          const b = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
          if (free(b)) { boxes.push(b); q.off = [cx - q.sx, cy - q.sy]; break; }
        }
        if (q.off) break;
      }
    }
    laidOut = true; layer.classList.remove('moving');
    placeDom();
  }

  // ------------------------------------------------------------------ the buttons: Iran, region, height
  const ui = document.createElement('div'); ui.className = 't3-ui'; box.append(ui);
  ui.innerHTML = `<button type="button" class="btn" data-v="iran"><span lang="fa">ایران</span> · Iran</button><button type="button" class="btn" data-v="region"><span lang="fa">منطقه</span> · Region</button>
    <label class="t3-ex btn" title="Heights are raised by this factor; ×1 is true scale · ارتفاع‌ها این‌قدر بزرگ‌تر از واقعی‌اند؛ ×۱ اندازهٔ واقعی است"><span class="lab"><span lang="fa">ارتفاع <b class="fa"></b></span> · Height <b class="en"></b></span><input type="range" min="1" max="15" step="1" aria-label="Height factor (1 is true scale)"></label>`;
  ui.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { ctx.unpin(); flyTo(VIEWS[b.dataset.v]); }));
  const rng = ui.querySelector('input'), exFa = ui.querySelector('b.fa'), exEn = ui.querySelector('b.en');
  const paintEx = (x) => { exFa.textContent = `×${FA(x)}`; exEn.textContent = `×${x}${x === 1 ? ' (true)' : ''}`; rng.setAttribute('aria-valuetext', `Height ×${x}${x === 1 ? ', true scale' : ''}`); };
  rng.value = EXAG0; paintEx(EXAG0);
  // the camera keeps its height over the ground in proportion as the factor changes
  function setEx(x, bake) {
    const k = x / T.exag; T.setExag(x, bake);
    controls.target.y *= k;
    paintEx(x); lightsAt(); keep(); dirty = true; wake();
  }
  rng.addEventListener('input', () => setEx(+rng.value, false));
  rng.addEventListener('change', () => setEx(+rng.value, true));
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
  function frame(now) {
    raf = 0; if (dead) return;
    let moving = false;
    if (fly) {
      const k = fly.ms ? Math.min(1, (now - fly.t0) / fly.ms) : 1, e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      // in log space for the distance, so the zoom feels even
      const dA = fly.from.p.distanceTo(fly.from.t), dB = fly.to.p.distanceTo(fly.to.t), d = Math.exp(Math.log(dA) + (Math.log(dB) - Math.log(dA)) * e);
      controls.target.lerpVectors(fly.from.t, fly.to.t, e);
      const dirA = fly.from.p.clone().sub(fly.from.t).normalize(), dirB = fly.to.p.clone().sub(fly.to.t).normalize();
      camera.position.copy(controls.target).add(dirA.lerp(dirB, e).normalize().multiplyScalar(d));
      if (k >= 1) fly = null;
      moving = true; dirty = true;
    }
    if (controls.update()) { moving = true; dirty = true; }
    if (dirty) {
      keep(); T.render(); placeDom(); dirty = false;
      if (!layer.classList.contains('moving') && laidOut) layer.classList.add('moving');
      restT = now;
    }
    if (moving || fly) raf = requestAnimationFrame(frame);
    else if (now - restT < 160) raf = requestAnimationFrame(frame);
    else layout();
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
  lightsAt();
  wake();
  requestAnimationFrame(() => box.classList.add('ready'));

  return {
    T, controls,
    setTheme(t) { T.setTheme(t); dirty = true; wake(); },
    setKind(shown) { for (const q of pins) { q.on = shown(q.p); q.b.classList.toggle('off', !q.on); } lightsAt(); dirty = true; wake(); },
    locate(p) { const [x, y] = fwd(p.lon, p.lat); const q = pins.find((z) => z.p.id === p.id); flyTo({ t: new Vector3(x, 0, -y), d: 520, tilt: 30, head: 0 }); return new Promise((r) => { const w = () => (fly ? requestAnimationFrame(w) : setTimeout(() => r([q.sx + box.getBoundingClientRect().left, q.sy + box.getBoundingClientRect().top]), 200)); w(); }); },
    go(v) { flyTo(VIEWS[v]); },
    look(lon, lat, d, tilt = 40, head = 0) { const [x, y] = fwd(lon, lat); flyTo({ t: new Vector3(x, 0, -y), d, tilt, head }, 0); },
    view(v) { const s = place(VIEWS[v]); controls.target.copy(s.t); camera.position.copy(s.p); controls.update(); dirty = true; wake(); },
    setExag(x) { rng.value = x; setEx(x, true); },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); T.destroy(); box.innerHTML = ''; },
  };
}
