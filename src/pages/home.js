// The main page: one flat map of Iran and the lands around it with every first-level province, Iran alone in the light
// (the low sun by day, the moon by night), and the places marked `home` in src/places.js as round pictures tied to their
// true points. The places are plain links in the page (tools/build.mjs writes them); this script draws the map under them.
// Drawn on a canvas: the relief pictures (tools/make-home-relief.mjs) fill crisp outlines (tools/make-home-map.mjs).
import M from '../map/home.json';
import R from '../map/home-relief.json';
import { unproject } from '../map/project.js';
import { initialTheme, applyTheme, SUN, MOON } from './theme.js';
import { cameFrom } from './from.js';
import { readLines, readRings } from '../map/home-read.js';

cameFrom('home');
const $ = (id) => document.getElementById(id), root = document.documentElement;
const home = $('home'), cv = $('map'), was = $('was'), plate = $('name'), ctx = cv.getContext('2d', { alpha: false });
const still = matchMedia('(prefers-reduced-motion: reduce)');
let theme = initialTheme(); applyTheme(theme);

// ------------------------------------------------------------------ colours
const INK = {
  day: { sea: '#437d94', water: '#e9f4f2', waterA: [0.5, 0.34, 0.2], coast: '#f4faf8', shore: '#3c6377', prov: '#5f7583', provA: 0.42, border: '#4a6070', borderA: 0.85,
    iranGlow: '#fffbe8', iranLine: '#2f2a3c', iranProv: '#3b3348', iranProvA: 0.62, dark: 'rgba(36,58,74,.42)', lake: '#6fa3b2', hot: 'rgba(255,253,240,.34)', hotLine: '#1b2a3a',
    iranText: '#231f33', iranHalo: 'rgba(250,240,212,.82)', text: '#2c4354', halo: 'rgba(214,223,227,.8)', sub: '#40586a', seaText: '#f3fafa', seaHalo: 'rgba(24,66,88,.72)', line: '#fffdf2', lineBack: 'rgba(20,35,55,.6)', beam: '255,250,226', beamA: 0.05, dot: '#b3202c' },
  night: { sea: '#0c1c31', water: '#7fa9cf', waterA: [0.34, 0.22, 0.12], coast: '#8db4dc', shore: '#5f86ae', prov: '#5b7596', provA: 0.36, border: '#7f99b8', borderA: 0.62,
    iranGlow: '#cfe2ff', iranLine: '#eef5ff', iranProv: '#0a1428', iranProvA: 0.75, dark: 'rgba(3,7,15,.55)', lake: '#122c49', hot: 'rgba(214,230,255,.3)', hotLine: '#ffffff',
    iranText: '#ffffff', iranHalo: 'rgba(9,18,38,.86)', text: '#a9bcd4', halo: 'rgba(8,14,26,.8)', sub: '#93a7c1', seaText: '#a8c8e4', seaHalo: 'rgba(5,12,24,.6)', line: '#ffe3a6', lineBack: 'rgba(4,8,18,.75)', beam: '255,222,150', beamA: 0.035, dot: '#ffcf6e' },
};

// ------------------------------------------------------------------ shapes (in map units)
const Q = M.q, BOX = M.box.map((v) => v / Q), arcs = readLines(M.arcs, Q), lakes = readLines(M.lakes, Q), waters = M.water.map((w) => readLines(w, Q));
const add = (P, pts, close) => { pts.forEach(([x, y], i) => (i ? P.lineTo(x, y) : P.moveTo(x, y))); if (close) P.closePath(); return P; };
const ringPts = (r) => r.flatMap((n) => { const a = n < 0 ? arcs[~n].slice().reverse() : arcs[n]; return a.slice(0, -1); });
const shapes = (rings) => { const P = new Path2D(); for (const r of rings) add(P, ringPts(r), true); return P; };
const LAND = shapes(M.land), IRAN = shapes(M.iran), LAKES = new Path2D(), WATER = waters.map((w) => w.reduce((P, l) => add(P, l), new Path2D()));
for (const l of lakes) add(LAKES, l, true);
const KIND = Array.from({ length: 7 }, () => new Path2D()); arcs.forEach((a, i) => add(KIND[+M.kinds[i]], a));   // see tools/make-home-map.mjs
const rings = readRings(M.units.map((u) => u[1]));
const units = M.units.map(([c], i) => ({ c, iran: i < M.names.length, rings: rings[i], n: M.names[i] || null }));
const isle = M.isles.map(([fa, en, x, y, a]) => ({ fa, en, x: x / Q, y: y / Q, a }));
function shapeOf(u) {   // made when first asked for
  if (u.box) return u;
  u.pts = u.rings.map(ringPts); u.path = new Path2D(); const b = [1e9, 1e9, -1e9, -1e9];
  for (const r of u.pts) { add(u.path, r, true); for (const [x, y] of r) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } }
  u.box = b; return u;
}
function unitAt(x, y) {
  for (const u of units) {
    const b = shapeOf(u).box; if (x < b[0] || y < b[1] || x > b[2] || y > b[3]) continue;
    let c = false;
    for (const r of u.pts) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
    if (c) return u;
  }
  return null;
}
// the neighbours' names come a little later: when someone points, zooms in, or the page has nothing else to do
let namesP = null;
const moreNames = () => (namesP ||= import('../map/home-names.json').then((m) => { m.default.forEach((n, i) => { units[M.names.length + i].n = n; }); draw(); }, () => { namesP = null; }));

// ------------------------------------------------------------------ the relief pictures
const pics = {};
function pic(name) {
  if (pics[name]) return pics[name];
  const p = pics[name] = { img: new Image(), ok: false, pat: null };
  p.done = new Promise((res) => { p.img.onload = async () => { try { await p.img.decode(); } catch { /* it has loaded all the same */ } p.ok = true; draw(); res(); }; p.img.onerror = () => { delete pics[name]; res(); }; });
  p.img.src = `./home/${name}.webp?v=${home.dataset.rev}`; return p;
}
function pattern(p, [x, y, w]) {
  if (!p.pat) { p.pat = ctx.createPattern(p.img, 'no-repeat'); const s = w / p.img.naturalWidth; p.pat.setTransform(new DOMMatrix([s, 0, 0, s, x, y])); }
  return p.pat;
}

// ------------------------------------------------------------------ the view: centre (map units) and scale (pixels a unit)
const V = { x: 480, y: 450, k: 1 }, H = { x: 480, y: 450, k: 1 };
let W = 0, HH = 0, dpr = 1, kMin = 1, kMax = 8, goal = null, away = false, narrow = false;
const sx = (x) => (x - V.x) * V.k + W / 2, sy = (y) => (y - V.y) * V.k + HH / 2;
const ux = (x) => (x - W / 2) / V.k + V.x, uy = (y) => (y - HH / 2) / V.k + V.y;
function keep(v) {   // never beyond the data
  v.k = Math.min(kMax, Math.max(kMin, v.k)); const w = W / v.k / 2, h = HH / v.k / 2;
  v.x = Math.min(BOX[0] + BOX[2] - w, Math.max(BOX[0] + w, v.x)); v.y = Math.min(BOX[1] + BOX[3] - h, Math.max(BOX[1] + h, v.y)); return v;
}
const places = [...document.querySelectorAll('.places a')].map((a) => ({ a, x: +a.dataset.x, y: +a.dataset.y, hot: 0, r: null }));
let blocks = [];   // what stands over the map (title, glasses, buttons): names keep clear of it
const IR = [8, 4, 984, 890];   // Iran's own box
function measure() {
  const b = home.getBoundingClientRect(); W = b.width; HH = b.height; narrow = W <= 1100;
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (W * HH)));
  for (const c of [cv, was]) { c.width = Math.round(W * dpr); c.height = Math.round(HH * dpr); }
  const rel = (e) => { const r = e.getBoundingClientRect(); return [r.left - b.left, r.top - b.top, r.right - b.left, r.bottom - b.top]; };
  const list = rel(document.querySelector('.places')), head = [...document.querySelectorAll('h1>span,h1 small,header p span')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return rel(g); });
  for (const p of places) { const g = p.a.querySelector('.glass'), r = rel(g), w = g.offsetWidth / 2; p.r = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2, w]; }
  blocks = [...head.filter((r) => r[2] > r[0]), ...places.map((p) => rel(p.a)), rel(document.querySelector('.tools')), [0, HH - 40, W, HH], ...(!narrow ? [[Math.min(...head.map((r) => (r[2] > r[0] ? r[0] : W))) - 70, 0, W, Math.max(...head.map((r) => r[3])) + 20]] : [[0, 0, W, Math.max(...head.map((r) => r[3])) * 1.12]])].map(([x0, y0, x1, y1]) => [x0 - 8, y0 - 6, x1 + 8, y1 + 6]);
  const foot = HH - list[1], hb = Math.max(...head.map((r) => (r[2] > r[0] ? r[3] : 0)));
  home.style.setProperty('--foot', Math.round(narrow ? foot - places[0].r[2] * 1.2 : foot * 0.78) + 'px'); home.style.setProperty('--head', Math.round(hb) + 'px');
  // the whole: Iran as large as fits between the title and the glasses (beside the title on a wide page)
  const top = narrow ? hb + 8 : HH * 0.035, bottom = HH - list[1] + (narrow ? 12 : -HH * 0.012), left = narrow ? 8 : W * 0.06, right = narrow ? 8 : W * 0.06;
  H.k = Math.min((W - left - right) / IR[2], (HH - top - bottom) / IR[3]);
  kMin = Math.max(W / BOX[2], HH / BOX[3], H.k * 0.42); H.k = Math.max(H.k, kMin); kMax = Math.max(H.k * 9, 5);
  const cx = narrow ? W / 2 : W * 0.455, cy = top + (HH - top - bottom) / 2;
  H.x = IR[0] + IR[2] / 2 - (cx - W / 2) / H.k; H.y = IR[1] + IR[3] / 2 - (cy - HH / 2) / H.k; keep(H);
}
function setAway() {
  const a = Math.abs(V.k / H.k - 1) > 0.02 || Math.hypot(V.x - H.x, V.y - H.y) * V.k > 6;
  if (a !== away) { away = a; root.classList.toggle('away', a); $('whole').hidden = !a; }
}
// a gentle way to another view: the scale moves evenly to the eye, and a point (px, py) of the screen may stay put
function glide(v, ms = 520) {
  const to = keep({ ...v }); hideName();
  if (still.matches || !ms) { Object.assign(V, to); goal = null; setAway(); draw(); return; }
  goal = { a: { ...V }, b: to, t: performance.now(), ms }; draw();
}
function stepGoal(now) {
  if (!goal) return;
  const { a, b, t, ms } = goal, q = Math.min(1, (now - t) / ms), e = 1 - (1 - q) ** 3;
  V.k = a.k * (b.k / a.k) ** e; const f = Math.abs(b.k - a.k) < 1e-9 ? e : (1 / V.k - 1 / a.k) / (1 / b.k - 1 / a.k);
  V.x = a.x + (b.x - a.x) * f; V.y = a.y + (b.y - a.y) * f;
  if (q >= 1) { Object.assign(V, b); goal = null; } keep(V); setAway();
}
function zoomAt(f, px = W / 2, py = HH / 2, ms = 260) {
  const g = goal ? goal.b : V, k = Math.min(kMax, Math.max(kMin, g.k * f)); if (Math.abs(k / g.k - 1) < 1e-4) return false;
  // the point under the pointer now stays under it
  const x = ux(px), y = uy(py); glide({ k, x: x - (px - W / 2) / k, y: y - (py - HH / 2) / k }, ms); return true;
}

// ------------------------------------------------------------------ names on the map
const SEAS = [   // where a name may stand, the best spot first
  { fa: 'خلیج فارس', en: 'Persian Gulf', at: [[50.35, 27.85], [50.1, 28.5], [52.3, 26], [51.2, 26.9], [53.9, 25.6]], s: 1.15 }, { fa: 'دریای کاسپین', en: 'Caspian Sea', at: [[51.3, 38.4], [51, 39.6], [50.6, 41.6]], s: 1.15 },
  { fa: 'دریای عمان', en: 'Sea of Oman', at: [[58.7, 24.75], [60.3, 24.2], [61.6, 23.4]], s: 1 }, { fa: 'دریای سرخ', en: 'Red Sea', at: [[38.2, 20.2], [35.8, 24.6]], s: 1 },
  { fa: 'دریای مدیترانه', en: 'Mediterranean Sea', at: [[30.2, 33.6], [26, 33.8]], s: 1 }, { fa: 'دریای سیاه', en: 'Black Sea', at: [[34.5, 43.3], [37, 43.2]], s: 1 }, { fa: 'دریای عرب', en: 'Arabian Sea', at: [[64.5, 19.5], [62.5, 16.5], [65, 23.4]], s: 1.15 },
];
const toXY = ([lon, lat]) => { const [a, b] = unproject(0, 0), [c, d] = unproject(1, 1); return [(lon - a) / (c - a), (lat - b) / (d - b)]; };
// more spots, tried after a sea's own: the Persian Gulf and the Sea of Oman are always named
const MORE = { 'Persian Gulf': [[51, 27.6], [50.6, 28.2], [51.6, 27], [52.2, 26.6], [51.2, 27.2], [52.8, 26.2], [50.2, 28.7], [53.4, 25.8], [51.9, 26.2], [54, 25.5], [49.8, 29]], 'Sea of Oman': [[59, 24.9], [58.4, 25], [60, 24.7], [61, 24.6], [59.6, 24.2], [60.6, 24], [62, 24.5], [61.6, 23.6]] };
for (const s of SEAS) { s.must = !!MORE[s.en]; s.at = [...s.at, ...(MORE[s.en] || [])].map(toXY); }
const NEAR = { AFG: [[63.4, 32.6], [62.8, 33.6], [63.6, 31.4], [64.4, 30.6]].map(toXY) };   // where a country's name goes when the title covers its middle
const FONT = 'Markazi, "Geeza Pro", Tahoma, serif', widths = new Map();
let lettersReady = false;
function width(t, w, size) { const k = w + t; let v = widths.get(k); if (v == null) { ctx.font = `${w} 40px ${FONT}`; v = ctx.measureText(t).width / 40; if (lettersReady) widths.set(k, v); } return v * size; }
const held = new Map(), holds = (u) => { if (!held.has(u)) held.set(u, places.some((p) => probe.isPointInPath(shapeOf(u).path, p.x, p.y)) ? 1 : 0); return held.get(u); };
const alpha = new Map();   // each name fades in and out: key -> 0..1
let fading = false, lastT = 0;
const two = (s) => { let i = s.indexOf(' و '); if (i < 0) i = s.lastIndexOf(' '); return i > 0 && s.length > 9 ? [s.slice(0, i), s.slice(i + 1)] : [s]; };
// is a point of the map in Iran?
const probe = document.createElement('canvas').getContext('2d'), inIran = (x, y) => probe.isPointInPath(IRAN, x, y);
function names(now) {
  const C = INK[theme], dt = Math.min(60, now - lastT || 16), taken = blocks.slice(), ties = new Set(), show = []; fading = false;
  for (const p of places) { if (!p.on) continue; const x = sx(p.x), y = sy(p.y); taken.push([x - 9, y - 9, x + 9, y + 9]); const n = Math.ceil(Math.hypot(p.r[0] - x, p.r[1] - y) / 14); for (let i = 1; i < n; i++) { const a = x + ((p.r[0] - x) * i) / n, b = y + ((p.r[1] - y) * i) / n; const t = [a - 7, b - 8, a + 7, b + 8]; ties.add(t); taken.push(t); } }
  const free = (b, over) => b[0] > 4 && b[1] > 4 && b[2] < W - 4 && b[3] < HH - 4 && !taken.some((o) => !(over && ties.has(o)) && b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  // lines: [text, size, weight, dy]; tried at each spot
  const put = (key, spots, lines, st, own, over) => {   // over: may stand on the lines that tie the places to their points
    const w = Math.max(...lines.map((l) => width(l[0], l[2], l[1]))) / 2 + 3, h0 = lines[0][1] * 0.62, h1 = lines[lines.length - 1][3] + lines[lines.length - 1][1] * 0.36;
    // (a province's name goes first where it does not stick out of the country)
    for (const strict of own ? [true, false] : [false]) for (const [x, y] of spots) {
      const b = [x - w, y - h0, x + w, y + h1]; if (!free(b, over) || (own && !probe.isPointInPath(shapeOf(own).path, ux(x), uy((b[1] + b[3]) / 2)))) continue;
      if (strict && !(inIran(ux(b[0]), uy(y)) && inIran(ux(b[2]), uy(y)))) continue;
      if (st === 'land' && [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]], [x, b[1]], [x, b[3]]].some(([p, q]) => inIran(ux(p), uy(q)))) continue; taken.push(b); show.push({ key, x, y, lines, st }); return true; }
    return false;
  };
  const z = V.k / H.k, big = Math.min(1.35, Math.max(1, W / 1440));
  for (const s of SEAS) { const f = (narrow ? 17 : 21) * s.s * big * Math.min(1.3, Math.max(0.9, z ** 0.25)); const at = s.at.map(([x, y]) => [sx(x), sy(y)]), key = 's' + s.en;
    if (!put(key, at, [[s.fa, f, 500, 0], [s.en, f * 0.78, 400, f * 0.72]], 'sea') && s.must) for (const [q, over] of [[1], [0.88], [1, true], [0.88, true]]) if (put(key, at, [[s.fa, f * q, 500, 0]], 'sea', null, over)) break; }
  // Iran's provinces: first those the places stand in, then the larger ones, each only where it has room
  const mine = units.slice(0, M.names.length).sort((a, b) => holds(b) - holds(a) || b.n[4] - a.n[4]);
  for (const u of mine) {
    if (u === hot) continue;   // the plate says it
    const room = (u.n[4] / Q) * V.k, f = Math.min(30, Math.max(15.5 * big, Math.min(17, 9 + room * 0.2) * big, 13 + room * 0.11)), x = sx(u.n[2] / Q), y = sy(u.n[3] / Q);
    let L = two(u.n[0]); if (L.length > 1 && width(u.n[0], 500, f) / 2 < room / 0.62) L = [u.n[0]];
    const w = Math.max(...L.map((t) => width(t, 500, f))) / 2; if (w > room / 0.5 || f * 0.42 * L.length > room * 1.15) continue;
    const lines = L.map((t, i) => [t, f, 500, i * f * 0.84]), en = z > 1.5 && room > 58 ? [[u.n[1], f * 0.72, 400, (L.length - 1) * f * 0.84 + f * 0.8]] : [], y0 = y - (L.length - 1) * f * 0.42 + f * 0.2;
    const d = f * 0.9; put('p' + u.n[1], [[x, y0], [x, y0 - d], [x, y0 + d], [x - d, y0 - d * 0.6], [x + d, y0 - d * 0.6], [x - d * 1.4, y0], [x + d * 1.4, y0], [x + d * 2.2, y0 + d * 0.8], [x + d * 2.4, y0 - d], [x - d * 2.2, y0 - d], [x + d * 1.2, y0 + d * 1.7], [x + d * 3, y0], [x + d * 0.6, y0 + d * 2.5], [x + d * 1.8, y0 + d * 2.5], [x - d * 0.5, y0 - d * 2.7], [x - d * 1.3, y0 - d * 2.7], [x - d * 1.2, y0 - d * 4.2], [x - d * 2, y0 - d * 4.6], [x - d * 1.4, y0 - d * 5.7]], [...lines, ...en], 'iran', u) || (en.length && put('p' + u.n[1], [[x, y0]], lines, 'iran', u));
  }
  if (z > 2.2) for (const i of isle) if (i.a > (z > 4 ? 1 : 30)) { const x = sx(i.x), y = sy(i.y); put('i' + i.en, [[x, y - 13], [x, y + 20]], [[i.fa, 16.5 * big, 500, 0]], 'sea'); }
  // the countries around, then their provinces when near
  for (const c of M.countries) {
    if (c.id === 'IRN' || !c.fa) continue; const s = Math.sqrt(c.a) * V.k; if (s < 30) continue;
    const f = Math.min(30, Math.max(17.5, 15 + s * 0.018)) * big, x = sx(c.l[0] / Q), y = sy(c.l[1] / Q); if (width(c.fa, 500, f) > s * 1.5) continue;
    const L = c.fa.length > 16 ? two(c.fa) : [c.fa];
    put('c' + c.id, [[x, y], [x, y - f], [x, y + f], [x - f * 1.6, y], [x + f * 1.6, y], [x, y + 2 * f], ...(NEAR[c.id] || []).map(([p, q]) => [sx(p), sy(q)])], [...L.map((t, i) => [t, f, 500, i * f * 0.84]), [c.en, f * 0.8, 400, (L.length - 1) * f * 0.84 + f * 0.8]], 'land');
  }
  if (V.k > 1.5) {
    moreNames();
    for (const u of units) { if (u.iran || !u.n || !u.n[0]) continue; const room = (u.n[4] / Q) * V.k; if (room < 11) continue; const x = sx(u.n[2] / Q), y = sy(u.n[3] / Q); if (x < 0 || y < 0 || x > W || y > HH) continue;
      const f = Math.min(20, 14 + room * 0.05) * big; if (width(u.n[0], 400, f) / 2 > room / 0.5) continue; put(`f${u.c}${u.n[1]}`, [[x, y], [x, y + f]], [[u.n[0], f, 400, 0]], 'far'); }
  }
  const on = new Set(show.map((s) => s.key)); let late = 0;
  for (const [k, a] of alpha) if (!on.has(k)) { a.v = still.matches ? 0 : a.v - dt / 160; if (a.v <= 0) alpha.delete(k); else { late++; show.push({ ...a.at, x: sx(a.ux), y: sy(a.uy), out: true }); } }
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const s of show) {
    let a = alpha.get(s.key); if (!a) alpha.set(s.key, (a = { v: still.matches ? 1 : 0 }));
    if (!s.out) { if (a.v < 1) { a.v = Math.min(1, a.v + dt / 260); late++; } a.at = s; a.ux = ux(s.x); a.uy = uy(s.y); }
    const [ink, halo] = s.st === 'iran' ? [C.iranText, C.iranHalo] : s.st === 'sea' ? [C.seaText, C.seaHalo] : [C.text, C.halo];
    ctx.globalAlpha = Math.max(0, a.v);
    s.lines.forEach(([t, f, w, dy]) => {
      ctx.font = `${w} ${f.toFixed(1)}px ${FONT}`; ctx.direction = /[A-Za-z]/.test(t) ? 'ltr' : 'rtl';
      ctx.strokeStyle = halo; ctx.lineWidth = s.st === 'iran' ? 3.4 : 3; ctx.strokeText(t, s.x, s.y + dy); ctx.fillStyle = ink; ctx.fillText(t, s.x, s.y + dy);
    });
  }
  ctx.globalAlpha = 1; fading = late > 0; lastT = now;
}

// ------------------------------------------------------------------ drawing
let raf = 0, hot = null, light = still.matches ? 1 : 0, reach = still.matches ? 1 : 0, born = 0;
const draw = () => { raf ||= requestAnimationFrame(frame); };
const line = (P, c, w, a = 1) => { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w / V.k; ctx.stroke(P); ctx.globalAlpha = 1; };
function frame(now) {
  raf = 0; stepGoal(now); slide(now);
  const C = INK[theme], sea = pic(`sea-${theme}`), land = pic(`land-${theme}`), iran = pic(`iran-${theme}`), k = V.k, z = k / H.k;
  const fine = k * dpr > 1.75 && iran.ok ? pic(`iran-${theme}@2`) : null;
  // the light comes up once Iran's picture is there; then the lines reach the glasses
  if (iran.ok && light < 1) { born ||= now; const q = Math.min(1, (now - born) / 1500); light = q * q * (3 - 2 * q); reach = Math.min(1, Math.max(0, (now - born - 650) / 900)); }
  else if (iran.ok && reach < 1) reach = Math.min(1, Math.max(0, (now - born - 650) / 900));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.sea; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(k * dpr, 0, 0, k * dpr, (W / 2 - V.x * k) * dpr, (HH / 2 - V.y * k) * dpr);
  ctx.lineJoin = ctx.lineCap = 'round';
  if (sea.ok) ctx.drawImage(sea.img, ...BOX);
  const wl = Math.min(1, Math.max(0, (k - 0.3) * 3.2));   // the water lines part only when there is room between them
  WATER.forEach((P, i) => line(P, C.water, 0.8, C.waterA[i] * wl));
  line(KIND[0], C.coast, 5, 0.16); line(KIND[6], C.coast, 7, 0.22); line(KIND[0], C.coast, 2.4, 0.3); line(KIND[6], C.coast, 3, 0.4);
  ctx.fillStyle = land.ok ? pattern(land, R.all) : (theme === 'day' ? '#afbdc5' : '#111b2c'); ctx.fill(LAND);
  if (hot && !hot.iran) { ctx.fillStyle = C.hot; ctx.fill(hot.path); }
  line(KIND[1], C.prov, 0.7, C.provA * Math.min(1, 0.55 + z * 0.3)); line(KIND[0], C.shore, 0.8, 0.8); line(KIND[2], C.border, 1.15, C.borderA);
  ctx.setLineDash([5 / k, 4 / k]); line(KIND[5], C.border, 1.3, C.borderA); ctx.setLineDash([]);
  // Iran
  if (!iran.ok || light < 1) { ctx.fillStyle = C.dark; ctx.globalAlpha = 0.5; ctx.fill(IRAN); ctx.globalAlpha = 1; }
  line(KIND[4], C.iranGlow, 9, 0.16 * light); line(KIND[4], C.iranGlow, 4.5, 0.3 * light);
  if (iran.ok) { ctx.globalAlpha = light; ctx.fillStyle = pattern(iran, R.iran); ctx.fill(IRAN); if (fine?.ok) { ctx.fillStyle = pattern(fine, R.iran); ctx.fill(IRAN); } ctx.globalAlpha = 1; }
  ctx.fillStyle = C.lake; ctx.fill(LAKES); line(LAKES, C.shore, 0.7, 0.7);
  if (hot?.iran) { ctx.fillStyle = C.hot; ctx.fill(hot.path); }
  line(KIND[3], C.iranProv, 0.95, C.iranProvA); line(KIND[4], C.iranLine, 1.5); line(KIND[6], C.iranLine, 1.1, 0.85);
  if (hot) line(hot.path, C.hotLine, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ties(C); names(now);
  setPlate();
  if (goal || slideV || fading || light < 1 && iran.ok || reach < 1 && iran.ok || places.some((p) => p.moving)) draw();
}
// from each true point a faint beam and a hairline to its glass
function ties(C) {
  for (const p of places) {
    const x = sx(p.x), y = sy(p.y), [gx, gy, r] = p.r, d = Math.hypot(gx - x, gy - y);
    p.on = x > 0 && x < W && y > 0 && y < HH && d > r + 6;
    const want = p.want ? 1 : 0; p.moving = Math.abs(want - p.hot) > 0.01; p.hot = still.matches ? want : p.hot + (want - p.hot) * 0.2; if (!p.on) continue;
    const a = Math.atan2(gy - y, gx - x), s = Math.asin(Math.min(1, (r + 1) / d)), t = Math.sqrt(d * d - r * r), e = 1 - (1 - reach) ** 3, T = t * e;
    const g = ctx.createRadialGradient(x, y, 0, x, y, d); g.addColorStop(0, `rgba(${C.beam},${C.beamA * 3 + p.hot * 0.4})`); g.addColorStop(1, `rgba(${C.beam},${C.beamA * 0.6 + p.hot * 0.3})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - s) * T, y + Math.sin(a - s) * T); ctx.lineTo(x + Math.cos(a + s) * T, y + Math.sin(a + s) * T); ctx.fill();
    const L = (d - r) * e; ctx.lineCap = 'butt';
    for (const [c, w] of [[C.lineBack, 3], [C.line, 1.5 + p.hot]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke(); }
  }
  for (const p of places) { if (!p.on) continue; const x = sx(p.x), y = sy(p.y), q = (W < 640 ? 3 : 4) + p.hot * 1.5; for (const [c, w] of [[C.lineBack, q + 2.4], [C.line, q + 1.4], [C.dot, q - 0.6]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, w, 0, 7); ctx.fill(); } }
}

// ------------------------------------------------------------------ pointing at a province
let at = null;
function setPlate() {   // the plate with the name: over the pointer, or over the province's own middle
  if (!hot || !at) return; const w = plate.offsetWidth, h = plate.offsetHeight, x = Math.min(W - w - 6, Math.max(6, at[0] - w / 2)); let y = at[1] - h - 18; if (y < 6) y = at[1] + 24;
  plate.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}
async function name(u, px, py) {
  at = [px, py]; if (u === hot) { setPlate(); return; }
  hot = u; if (!u) { hideName(); return; }
  if (!u.n) { await moreNames(); if (hot !== u || !u.n) return; }
  const c = M.countries[u.c], one = u.n[0] === c.fa || !u.n[0]; plate.replaceChildren();
  const b = document.createElement('b'), s = document.createElement('span'); b.lang = 'fa'; s.lang = 'en';
  b.textContent = one ? c.fa : u.iran ? u.n[0] : `${u.n[0]}، ${c.fa}`; s.textContent = one ? c.en : u.iran ? u.n[1] : `${u.n[1]}, ${c.en}`;
  plate.append(b, s); plate.hidden = false; setPlate(); draw();
}
function hideName() { if (hot || !plate.hidden) { hot = null; at = null; plate.hidden = true; draw(); } }

// ------------------------------------------------------------------ hands: drag, pinch, wheel, keys
const P = new Map(); let slideV = null, moved = 0, trail = [], tapT = 0, pinch = null;
const pos = (e) => { const b = home.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
function pan(dx, dy) {   // returns what the edge of the map left over
  const x = V.x - dx / V.k, y = V.y - dy / V.k; V.x = x; V.y = y; keep(V); setAway(); draw(); return [(V.x - x) * V.k, (V.y - y) * V.k];
}
let slideT = 0;
function slide(now) { if (!slideV) return; const dt = Math.min(40, now - slideT); slideT = now; const [l, t] = pan(slideV[0] * dt, slideV[1] * dt), f = Math.exp(-dt / 230); slideV = [l ? 0 : slideV[0] * f, t ? 0 : slideV[1] * f]; if (Math.hypot(...slideV) < 0.02) slideV = null; }
cv.addEventListener('pointerdown', (e) => {
  if (e.button) return; P.set(e.pointerId, pos(e)); cv.setPointerCapture(e.pointerId); slideV = null; goal = null; moved = P.size > 1 ? 99 : 0; trail = []; pinch = null; cv.classList.add('held');
});
cv.addEventListener('pointermove', (e) => {
  const p = pos(e), o = P.get(e.pointerId);
  if (!o) { if (e.pointerType !== 'touch') name(unitAt(ux(p[0]), uy(p[1])), ...p); return; }
  if (P.size === 1) {
    const dx = p[0] - o[0], dy = p[1] - o[1]; if (moved < 6 && (moved += Math.hypot(dx, dy)) < 6) return;
    moved = 99; if (hot) hideName(); P.set(e.pointerId, p); const left = pan(dx, dy);
    if (e.pointerType === 'touch' && Math.abs(left[1]) > 0.5) scrollBy(0, -left[1]);   // past the map's edge the page moves on: a finger is never caught here
    trail.push([performance.now(), dx, dy]); if (trail.length > 6) trail.shift(); return;
  }
  P.set(e.pointerId, p); const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!pinch) { pinch = { d, k: V.k, x: ux(m[0]), y: uy(m[1]) }; hideName(); return; }
  V.k = Math.min(kMax, Math.max(kMin, (pinch.k * d) / pinch.d)); V.x = pinch.x - (m[0] - W / 2) / V.k; V.y = pinch.y - (m[1] - HH / 2) / V.k; keep(V); setAway(); draw();
});
function up(e) {
  if (!P.delete(e.pointerId)) return; pinch = null; if (P.size) return; cv.classList.remove('held');
  if (e.type === 'pointercancel') return; const p = pos(e), now = performance.now();
  if (moved < 6) {
    if (now - tapT < 320) { tapT = 0; zoomAt(2, ...p, 420); return; } tapT = now;
    const u = unitAt(ux(p[0]), uy(p[1])); if (e.pointerType === 'touch' && u === hot) hideName(); else name(u, ...p); return;
  }
  const t = trail.filter((q) => now - q[0] < 90); if (t.length > 1 && !still.matches) { const s = Math.max(16, now - t[0][0]); slideV = [t.reduce((a, q) => a + q[1], 0) / s, t.reduce((a, q) => a + q[2], 0) / s]; if (Math.hypot(...slideV) < 0.1) slideV = null; slideT = now; draw(); }
}
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && !P.size) hideName(); });
cv.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
cv.addEventListener('wheel', (e) => {
  const d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode ? 400 : 1), f = Math.exp(-Math.max(-160, Math.min(160, d)) * (e.ctrlKey ? 0.012 : 0.0028));
  if (zoomAt(f, ...pos(e), 180) || e.ctrlKey) e.preventDefault();   // (at the farthest view the wheel is the page's again)
}, { passive: false });
const whole = () => glide(H, 700);
cv.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey) return; const g = goal ? goal.b : V, s = Math.min(W, HH) * 0.16 / g.k;
  const to = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
  if (to) glide({ k: g.k, x: g.x + to[0], y: g.y + to[1] }, 260); else if (e.key === '+' || e.key === '=') zoomAt(1.5); else if (e.key === '-' || e.key === '_') zoomAt(1 / 1.5); else if (e.key === '0' || e.key === 'Home' || e.key === 'Escape') whole(); else return;
  e.preventDefault(); clearTimeout(keyT); keyT = setTimeout(() => { name(unitAt(V.x, V.y), W / 2, HH / 2); }, still.matches ? 0 : 420);   // says which province is in the middle now
});
let keyT = 0; cv.addEventListener('blur', () => { clearTimeout(keyT); hideName(); });
$('in').onclick = () => zoomAt(1.7, W / 2, HH / 2, 420); $('out').onclick = () => zoomAt(1 / 1.7, W / 2, HH / 2, 420); $('whole').onclick = () => { whole(); cv.focus({ preventScroll: true }); };
for (const p of places) for (const [n, v] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) p.a.addEventListener(n, () => { p.want = v; draw(); });

// ------------------------------------------------------------------ day and night
const tb = $('theme');
function paintTheme() { tb.innerHTML = theme === 'night' ? SUN : MOON; const t = theme === 'night' ? 'روز · Day' : 'شب · Night'; tb.title = t; tb.setAttribute('aria-label', t); document.querySelector('meta[name=theme-color]').content = theme === 'night' ? '#0c1523' : '#bcc7cc'; }
let turning = 0;
tb.onclick = async () => {
  const to = theme === 'night' ? 'day' : 'night', my = ++turning;
  await Promise.race([Promise.all(['sea', 'land', 'iran'].map((n) => pic(`${n}-${to}`).done)), new Promise((r) => setTimeout(r, 4000))]); if (my !== turning) return;
  root.classList.add('both'); was.getContext('2d').drawImage(cv, 0, 0); was.style.transition = 'none'; was.style.opacity = 1; void was.offsetWidth;   // the old light stays over the new one and fades
  theme = to; applyTheme(theme); paintTheme(); cancelAnimationFrame(raf); raf = 0; frame(performance.now());
  if (!still.matches) was.style.transition = 'opacity 1.1s ease'; was.style.opacity = 0;
};
paintTheme();

// ------------------------------------------------------------------ start
measure(); Object.assign(V, H); draw();
document.fonts.load('500 40px Markazi', 'ایران Iran').then(() => { lettersReady = true; widths.clear(); const h = !away; measure(); if (h) Object.assign(V, H); draw(); });
let rs = 0; new ResizeObserver(() => { cancelAnimationFrame(rs); rs = requestAnimationFrame(() => { const b = home.getBoundingClientRect(); if (Math.abs(b.width - W) < 1 && Math.abs(b.height - HH) < 1) return; const h = !away; measure(); if (h) Object.assign(V, H); else keep(V); setAway(); cancelAnimationFrame(raf); raf = 0; frame(performance.now()); }); }).observe(home);
addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => moreNames()));
if (new URLSearchParams(location.search).get('debug') === '1') window.__home = { V, H, glide, frame, unitAt, units, M, places, pics, get light() { return Math.min(light, reach); } };   // for the checks
