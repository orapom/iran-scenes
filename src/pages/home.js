// The main page: one flat map of Iran and the lands around it with every first-level province, Iran alone in the light
// (the low sun by day, the moon by night), and the places marked `home` in src/places.js as points in their true place with
// their names beside. They are plain links in the page (tools/home.mjs writes them); this script draws the map under them.
// Drawn on a canvas: the relief pictures (tools/make-home-relief.mjs) fill crisp outlines (tools/make-home-map.mjs).
import M from '../map/home.json';
import R from '../map/home-relief.json';
import { unproject } from '../map/project.js';
import { initialTheme, applyTheme, SUN, MOON } from './theme.js';
import { cameFrom } from './from.js';
import { visitsLine } from './visits-line.js';
import { readLines, readRings } from '../map/home-read.js';

cameFrom('home');
{ const l = visitsLine(); if (l) { const f = document.querySelector('footer'), b = document.createElement('button'); b.type = 'button'; b.className = 'v-go'; b.innerHTML = '<span lang="fa" dir="rtl">آمار بازدید</span> <span lang="en" dir="ltr">Visit figures</span>'; b.onclick = () => l.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'end' }); f.append(b, l); } }
const $ = (id) => document.getElementById(id), root = document.documentElement;
const home = $('home'), cv = $('map'), was = $('was'), plate = $('name'), ctx = cv.getContext('2d', { alpha: false });
const still = matchMedia('(prefers-reduced-motion: reduce)');
let theme = initialTheme(); applyTheme(theme);

// ------------------------------------------------------------------ colours
const INK = {
  day: { sea: '#1b99bb', water: '#f2fffb', waterA: [0.5, 0.32, 0.18], coast: '#f2fffa', river: '#1287c4', riverBack: '#f4fbe8', shore: '#1c6f8c', prov: '#8a6a4a', provA: 0.36, border: '#6d4a38', borderA: 0.75,
    iranGlow: '#fff6d2', iranLine: '#4a1f2e', iranProv: '#5a2b35', iranProvA: 0.6, dark: 'rgba(70,40,40,.42)', lake: '#35b3cb', hot: 'rgba(255,253,235,.42)', hotLine: '#4a1022',
    iranText: '#33121f', iranHalo: 'rgba(255,241,206,.86)', text: '#5a3f30', halo: 'rgba(246,230,200,.8)', seaText: '#ffffff', seaHalo: 'rgba(8,74,112,.75)' },
  night: { sea: '#0d355f', water: '#7cc4ea', waterA: [0.36, 0.22, 0.12], coast: '#6fc3e8', river: '#5cc6ff', riverBack: '#07103a', shore: '#4a94c4', prov: '#6f8fd0', provA: 0.3, border: '#8fa8e0', borderA: 0.55,
    iranGlow: '#8fc0ff', iranLine: '#dcebff', iranProv: '#c3d8ff', iranProvA: 0.34, dark: 'rgba(3,7,25,.55)', lake: '#1c6c9c', hot: 'rgba(190,215,255,.28)', hotLine: '#ffffff',
    iranText: '#ffffff', iranHalo: 'rgba(8,16,58,.86)', text: '#b4c6ee', halo: 'rgba(5,10,34,.8)', seaText: '#bfe6ff', seaHalo: 'rgba(4,16,44,.7)' },
};

// ------------------------------------------------------------------ shapes (in map units)
const Q = M.q, BOX = M.box.map((v) => v / Q), lakes = readLines(M.lakes, Q), waters = M.water.map((w) => readLines(w, Q));
let arcs = readLines(M.arcs, Q);
const add = (P, pts, close) => { pts.forEach(([x, y], i) => (i ? P.lineTo(x, y) : P.moveTo(x, y))); if (close) P.closePath(); return P; };
const ringPts = (r) => r.flatMap((n) => { const a = n < 0 ? arcs[~n].slice().reverse() : arcs[n]; return a.slice(0, -1); });
const shapes = (rings) => { const P = new Path2D(); for (const r of rings) add(P, ringPts(r), true); return P; };
let LAND = shapes(M.land), IRAN = shapes(M.iran);
const LAKES = new Path2D(), WATER = waters.map((w) => w.reduce((P, l) => add(P, l), new Path2D()));
for (const l of lakes) add(LAKES, l, true);
const kinds = () => { const K = Array.from({ length: 7 }, () => new Path2D()); arcs.forEach((a, i) => add(K[+M.kinds[i]], a)); return K; };
let KIND = kinds();   // see tools/make-home-map.mjs
const rings = readRings(M.units.map((u) => u[1]));
const units = M.units.map(([c], i) => ({ c, iran: i < M.names.length, rings: rings[i], n: M.names[i] || null }));
const isle = M.isles.map(([fa, en, x, y, a]) => ({ fa: fa.replace(/ \(.*\)/, ''), en, x: x / Q, y: y / Q, a }));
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

// the same lines, as fine as the data has them, when one comes near
let fineP = null;
const moreLines = () => (fineP ||= import('../map/home-fine.json').then((m) => { arcs = readLines(m.default.arcs, m.default.q); LAND = shapes(M.land); IRAN = shapes(M.iran); KIND = kinds(); for (const u of units) u.box = null; if (hot) shapeOf(hot); draw(); }, () => { fineP = null; }));

// ------------------------------------------------------------------ the relief pictures
const pics = {};
function pic(name) {
  if (pics[name]) return pics[name];
  const p = pics[name] = { img: new Image(), ok: false, pat: null };
  p.done = new Promise((res) => { p.img.onload = async () => { try { await p.img.decode(); } catch { /* it has loaded all the same */ } p.ok = true; draw(); res(); }; p.img.onerror = () => { setTimeout(() => { delete pics[name]; }, 15000); res(); }; });
  p.img.src = `./home/${name}.webp?v=${home.dataset.rev}`; return p;
}
function pattern(p, [x, y, w]) {
  if (!p.pat) { p.pat = ctx.createPattern(p.img, 'no-repeat'); const s = w / p.img.naturalWidth; p.pat.setTransform(new DOMMatrix([s, 0, 0, s, x, y])); }
  return p.pat;
}

// the rivers come after the first picture: [wet, dry most of the year] by size, the great ones first
let RIVERS = null, riversP = null;
const moreRivers = () => (riversP ||= import('../map/home-rivers.json').then((m) => { const f = (l) => readLines(l, m.default.q).reduce((P, r) => add(P, r), new Path2D()); RIVERS = { wet: m.default.wet.map(f), dry: m.default.dry.map(f), born: performance.now() }; draw(); }, () => { riversP = null; }));

// ------------------------------------------------------------------ the view: centre (map units) and scale (pixels a unit)
const V = { x: 480, y: 450, k: 1 }, H = { x: 480, y: 450, k: 1 };
let W = 0, HH = 0, dpr = 1, kMin = 1, kMax = 8, goal = null, away = false, narrow = false;
const sx = (x) => (x - V.x) * V.k + W / 2, sy = (y) => (y - V.y) * V.k + HH / 2;
const ux = (x) => (x - W / 2) / V.k + V.x, uy = (y) => (y - HH / 2) / V.k + V.y;
function keep(v) {   // never beyond the data
  v.k = Math.min(kMax, Math.max(kMin, v.k)); const w = W / v.k / 2, h = HH / v.k / 2;
  v.x = Math.min(BOX[0] + BOX[2] - w, Math.max(BOX[0] + w, v.x)); v.y = Math.min(BOX[1] + BOX[3] - h, Math.max(BOX[1] + h, v.y)); return v;
}
const places = [...document.querySelectorAll('.places a')].map((a) => ({ a, x: +a.dataset.x, y: +a.dataset.y, tag: a.querySelector('.tag'), at: [0, 0], w: 0, h: 0 }));
let blocks = [];   // what stands over the map (title, buttons): names keep clear of it
const IR = [8, 4, 984, 890];   // Iran's own box
function measure() {
  const b = home.getBoundingClientRect(); W = b.width; HH = b.height; narrow = W <= 1100;
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (W * HH)));
  for (const c of [cv, was]) { c.width = Math.round(W * dpr); c.height = Math.round(HH * dpr); }
  const rel = (e) => { const r = e.getBoundingClientRect(); return [r.left - b.left, r.top - b.top, r.right - b.left, r.bottom - b.top]; };
  const head = [...document.querySelectorAll('h1>span,h1 small')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return rel(g); }); head.push(rel(document.querySelector('header .more')));
  const hb = Math.max(...head.map((r) => r[3])), hl = Math.min(...head.map((r) => r[0]));
  blocks = [...head, rel(document.querySelector('.tools')), ...(W > 640 ? [[0, HH - 34, W, HH]] : []), narrow ? [0, 0, W, hb] : [hl - 30, 0, W, hb + 10]].map(([x0, y0, x1, y1]) => [x0 - 8, y0 - 6, x1 + 8, y1 + 6]);
  home.style.setProperty('--head', Math.round(hb) + 'px');
  // the whole: Iran as large as fits (beside the title on a wide page, under it on a narrow one)
  const top = narrow ? hb + 8 : HH * 0.03, bottom = W > 640 ? 46 : 14, left = narrow ? 8 : W * 0.04, right = left;
  H.k = Math.min((W - left - right) / IR[2], (HH - top - bottom) / IR[3]);
  kMin = Math.max(W / BOX[2], HH / BOX[3], H.k * 0.42); H.k = Math.max(H.k, kMin); kMax = Math.max(H.k * 7, 5);
  const cx = narrow ? W / 2 : Math.max(left + (IR[2] * H.k) / 2, Math.min(W * 0.455, hl + 0.04 * W - (IR[2] * H.k) / 2)), cy = top + (HH - top - bottom) * (narrow ? 0.42 : 0.5);
  H.x = IR[0] + IR[2] / 2 - (cx - W / 2) / H.k; H.y = IR[1] + IR[3] / 2 - (cy - HH / 2) / H.k; keep(H);
  size(); lay(H);
}
// The places' names, however many there are: each on the side of its point where the least is in the way; one that finds no
// room stays hidden (its point is still there, and says its name when pointed at) until the map is nearer.
let laid = 0; const size = () => { for (const p of places) { p.w = p.tag.offsetWidth; p.h = p.tag.offsetHeight; } };
const hit = (b, o) => Math.max(0, Math.min(b[2], o[2]) - Math.max(b[0], o[0])) * Math.max(0, Math.min(b[3], o[3]) - Math.max(b[1], o[1]));
function lay(v) {
  laid = v.k; const g = 9, r = 6, at = places.map((p) => [(p.x - v.x) * v.k + W / 2, (p.y - v.y) * v.k + HH / 2]), full = v === H;
  const ways = places.map((p, m) => {
    const { w, h } = p, [x, y] = at[m];
    return [[g, -h / 2], [-g - w, -h / 2], [g * 0.6, -h + 1], [g * 0.6, -1], [-g * 0.6 - w, -h + 1], [-g * 0.6 - w, -1], [-w / 2, g * 0.6], [-w / 2, -g * 0.6 - h]].map((d, n) => {
      const b = [x + d[0], y + d[1], x + d[0] + w, y + d[1] + h]; let c = n * 3 + (full ? (Math.max(0, 5 - b[0]) + Math.max(0, b[2] - W + 5)) * 400 : 0), bad = 0;
      at.forEach(([a, e], q) => { if (q !== m) bad += hit(b, [a - r, e - r, a + r, e + r]); }); if (full) for (const o of blocks) bad += hit(b, o); return { d, b, c: c + bad * 4, bad };
    });
  });
  const now = ways.map((w) => w.reduce((a, b) => (b.c < a.c ? b : a)));
  for (let t = 0; t < 5; t++) { let same = true; ways.forEach((w, m) => { let best = 1e12, to = now[m]; for (const q of w) { let c = q.c; for (let o = 0; o < now.length && c < best; o++) if (o !== m) c += hit(q.b, now[o].b) * 6; if (c < best) { best = c; to = q; } } if (to !== now[m]) { now[m] = to; same = false; } }); if (same) break; }
  const shown = []; places.forEach((p, m) => { const q = now[m]; p.at = q.d; p.mute = q.bad > 12 || shown.some((o) => hit(q.b, o) > 12); if (!p.mute) shown.push(q.b); p.a.classList.toggle('mute', p.mute); });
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
  const C = INK[theme], dt = Math.min(60, now - lastT || 16), taken = blocks.slice(), show = []; fading = false;
  for (const p of places) { const x = sx(p.x), y = sy(p.y), a = x + p.at[0], b = y + p.at[1]; taken.push([x - 8, y - 8, x + 8, y + 8]); if (!p.mute) taken.push([a - 2, b, a + p.w + 2, b + p.h]); }
  const free = (b) => b[0] > 4 && b[1] > 4 && b[2] < W - 4 && b[3] < HH - 4 && !taken.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  // lines: [text, size, weight, dy]; tried at each spot
  const put = (key, spots, lines, st, own) => {
    const w = Math.max(...lines.map((l) => width(l[0], l[2], l[1]))) / 2 + 3, h0 = lines[0][1] * 0.62, h1 = lines[lines.length - 1][3] + lines[lines.length - 1][1] * 0.36;
    // (a province's name goes first where it does not stick out of the country)
    for (const strict of own ? [true, false] : [false]) for (const [x, y] of spots) {
      const b = [x - w, y - h0, x + w, y + h1]; if (!free(b) || (own && !probe.isPointInPath(shapeOf(own).path, ux(x), uy((b[1] + b[3]) / 2)))) continue;
      if (strict && !(inIran(ux(b[0]), uy(y)) && inIran(ux(b[2]), uy(y)))) continue;
      if (st === 'land' && [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]], [x, b[1]], [x, b[3]]].some(([p, q]) => inIran(ux(p), uy(q)))) continue; taken.push(b); show.push({ key, x, y, lines, st }); return true; }
    return false;
  };
  const z = V.k / H.k, big = Math.min(1.35, Math.max(1, W / 1440));
  for (const s of SEAS) { const f = (narrow ? 17 : 21) * s.s * big * Math.min(1.3, Math.max(0.9, z ** 0.25)); const at = s.at.map(([x, y]) => [sx(x), sy(y)]), key = 's' + s.en;
    if (!put(key, at, [[s.fa, f, 500, 0], [s.en, f * 0.78, 400, f * 0.72]], 'sea') && s.must) for (const q of [1, 0.88, 0.78]) if (put(key, at, [[s.fa, f * q, 500, 0]], 'sea')) break; }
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
  if (z > 2.2) for (const i of isle) if (i.a > (z > 4.6 ? 0 : z > 3.2 ? 1 : 30)) { const x = sx(i.x), y = sy(i.y); if (x < 0 || y < 0 || x > W || y > HH) continue; const w2 = width(i.fa, 500, 16.5 * big) / 2 + 9; put('i' + i.en, [[x, y - 13], [x, y + 20], [x - w2, y + 5], [x + w2, y + 5], [x - w2, y - 14], [x + w2, y - 14], [x - w2, y + 22], [x + w2, y + 22], [x, y - 32], [x, y + 40]], [[i.fa, 16.5 * big, 500, 0]], 'sea'); }
  // the countries around, then their provinces when near
  for (const c of M.countries) {
    if (c.id === 'IRN' || !c.fa) continue; const s = Math.sqrt(c.a) * V.k; if (s < 30) continue;
    const f = Math.min(30, Math.max(17.5, 15 + s * 0.018)) * big, x = sx(c.l[0] / Q), y = sy(c.l[1] / Q); const L = c.fa.length > 16 ? two(c.fa) : [c.fa]; if (Math.max(...L.map((t) => width(t, 500, f))) > s * 1.5) continue;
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
  const fine = k * dpr > 1.3 && iran.ok ? pic(`iran-${theme}@2`) : null, land2 = k * dpr > 0.9 && iran.ok && land.ok ? pic(`land-${theme}@2`) : null;
  const near = k * dpr > 3.4 && iran.ok ? R.tiles.filter(([, x, y, w, h]) => sx(x) < W && sy(y) < HH && sx(x + w) > 0 && sy(y + h) > 0).map(([n, ...b]) => [pic(`t${n}-${theme}`), b]) : [];
  const lands = k * dpr > 1.9 && land2?.ok ? R.lands.filter(([, x, y, w, h]) => sx(x) < W && sy(y) < HH && sx(x + w) > 0 && sy(y + h) > 0).map(([n, ...b]) => [pic(`r${n}-${theme}`), b]) : [];
  if (z > 1.5) moreLines();
  // the light comes up once Iran's picture is there; then the places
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
  if (land2?.ok) { ctx.fillStyle = pattern(land2, R.all); ctx.fill(LAND); }
  if (lands.some(([p]) => p.ok)) { ctx.save(); ctx.clip(LAND); for (const [p, b] of lands) if (p.ok) ctx.drawImage(p.img, ...b); ctx.restore(); }
  if (hot && !hot.iran) { ctx.fillStyle = C.hot; ctx.fill(hot.path); }
  line(KIND[1], C.prov, 0.7, C.provA * Math.min(1, 0.55 + z * 0.3)); line(KIND[0], C.shore, 0.8, 0.8); line(KIND[2], C.border, 1.15, C.borderA);
  ctx.setLineDash([5 / k, 4 / k]); line(KIND[5], C.border, 1.3, C.borderA); ctx.setLineDash([]);
  // Iran
  if (!iran.ok || light < 1) { ctx.fillStyle = C.dark; ctx.globalAlpha = 0.5; ctx.fill(IRAN); ctx.globalAlpha = 1; }
  line(KIND[4], C.iranGlow, 9, 0.16 * light); line(KIND[4], C.iranGlow, 4.5, 0.3 * light);
  if (iran.ok) { ctx.globalAlpha = light; ctx.fillStyle = pattern(iran, R.iran); ctx.fill(IRAN); if (fine?.ok) { ctx.fillStyle = pattern(fine, R.iran); ctx.fill(IRAN); }
    if (near.some(([p]) => p.ok)) { ctx.save(); ctx.clip(IRAN); for (const [p, b] of near) if (p.ok) ctx.drawImage(p.img, ...b); ctx.restore(); } ctx.globalAlpha = 1; }
  rivers(C, k, z, now);
  ctx.fillStyle = C.lake; ctx.fill(LAKES); line(LAKES, C.shore, 0.7, 0.7);
  if (hot?.iran) { ctx.fillStyle = C.hot; ctx.fill(hot.path); }
  line(KIND[3], C.iranProv, 0.95, C.iranProvA); line(KIND[4], C.iranLine, 1.5); line(KIND[6], C.iranLine, 1.1, 0.85);
  if (hot) line(hot.path, C.hotLine, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  pins(); names(now);
  setPlate();
  if (goal || slideV || fading || light < 1 && iran.ok || reach < 1 && iran.ok) draw();
}
// rivers: a line of water, wider with the land it drains; the smaller ones, and the beds dry most of the year, as one comes near
function rivers(C, k, z, now) {
  if (!RIVERS) return; const a = still.matches ? 1 : Math.min(1, (now - RIVERS.born) / 700), big = W < 640 ? 0.8 : 1; if (a < 1) draw();
  [0, 0, 1.25, 2, 3.4].forEach((from, i) => { const v = a * (from ? Math.min(1, Math.max(0, (z - from) * 2.5)) : 1); if (!v) return; const w = [2.1, 1.45, 1.2, 1, 0.8][i] * big * Math.min(1.9, z ** 0.4); line(RIVERS.wet[i], C.riverBack, w + 1.3, 0.35 * v); line(RIVERS.wet[i], C.river, w, v); });
  [0.7, 0.8, 2, 3.4, 5].forEach((from, i) => { const v = a * Math.min(1, Math.max(0, (z - from) * 2)); if (v) line(RIVERS.dry[i], C.river, [1.2, 1, 0.9, 0.8, 0.7][i], 0.4 * v); });
}
// the places' links go with the map
function pins() {
  const near = V.k / H.k > 1.6; if (near !== root.classList.contains('near')) { root.classList.toggle('near', near); size(); laid = 0; }   // near: the English names too
  if (Math.abs(V.k / laid - 1) > 0.07 || !laid) lay(Math.abs(V.k / H.k - 1) < 0.01 ? H : V);
  for (const p of places) {
    const x = sx(p.x), y = sy(p.y), off = x < -20 || y < -20 || x > W + 20 || y > HH + 20; if (off !== p.off) { p.off = off; p.a.hidden = off; }
    if (!off) { p.a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; p.a.style.opacity = reach; const left = p.at[0] < -p.w + 1; p.a.classList.toggle('left', left); p.tag.style.transform = `translate(${(p.at[0] + (left ? p.w : 0)).toFixed(1)}px,${p.at[1].toFixed(1)}px)`; }
  }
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
home.addEventListener('wheel', (e) => {   // (over a place's name too)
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
for (const p of places) { p.a.addEventListener('pointerenter', hideName); p.a.addEventListener('focus', () => { if (p.off) whole(); }); }

// ------------------------------------------------------------------ day and night
const tb = $('theme');
function paintTheme() { tb.innerHTML = theme === 'night' ? SUN : MOON; const t = theme === 'night' ? 'روز · Day' : 'شب · Night'; tb.title = t; tb.setAttribute('aria-label', t); document.querySelector('meta[name=theme-color]').content = theme === 'night' ? '#0a1a48' : '#e6d2a8'; }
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
addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => { moreNames(); moreRivers(); }));
if (new URLSearchParams(location.search).get('debug') === '1') window.__home = { V, H, glide, frame, unitAt, units, M, places, pics, get light() { return Math.min(light, reach); } };   // for the checks
