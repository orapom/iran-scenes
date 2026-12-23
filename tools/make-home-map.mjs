// Makes src/map/home.json, what the main page draws: every first-level province of Iran and of the countries around it
// (Natural Earth 1:10m admin 1, public domain), as shared lines. Each line between two provinces is stored once and
// simplified once, so neighbours fit together exactly, Iran's border included.
//   node tools/make-home-map.mjs         (downloads what is missing into TERRAIN_CACHE, see tools/terrain-fetch.mjs)
// Out, in the units of src/map/project.js times Q, whole numbers:
//   box     what may be looked at [x, y, w, h]
//   arcs    lines, delta coded (see enc below); kinds: one digit a line (KIND)
//   units   provinces, Iran's 31 first: [country, rings as text, see ringText below]
//   names   Iran's: [fa, en, x, y of the name, room (radius of the largest circle that fits)]; the neighbours' are in
//           src/map/home-names.json, fetched when someone points at them or zooms in
//   land, iran   outlines (rings of line numbers) of all land, and of Iran
//   isles   the names of Iran's islands in the Persian Gulf: [fa, en, x, y, km2]
//   lakes   closed lines of their own, delta coded
//   water   the engraver's water lines: distance contours in the sea, one list a step from the coast
import { writeFileSync, readFileSync } from 'node:fs';
import { project } from '../src/map/project.js';
import { PLACES } from '../src/places.js';
import { naturalEarth } from './terrain-fetch.mjs';
import { simplify } from './simplify.mjs';

const Q = 16;                                      // steps a unit (a unit is about 1.85 km)
const FQ = 40;                                     // the same for the lines of a near view
const VIEW = [19.5, 8.5, 83.5, 49.5];              // lon/lat: what the page may show (Egypt and Turkey to India and Kazakhstan)
const BOX = [18.5, 7.5, 84.5, 50.5];               // provinces that reach into this are kept
const KIND = { coast: 0, province: 1, border: 2, iranProvince: 3, iranBorder: 4, disputed: 5, iranCoast: 6 };
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const inBox = ([x, y], b, m = 0) => x >= b[0] - m && x <= b[2] + m && y >= b[1] - m && y <= b[3] + m;
const key = (p) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`;
const area = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return a / 2; };

// ---- the provinces
const adm = await naturalEarth('ne_10m_admin_1_states_provinces'), minor = await naturalEarth('ne_10m_minor_islands');
const region = JSON.parse(readFileSync(new URL('../src/map/region.json', import.meta.url), 'utf8'));
const cname = Object.fromEntries(region.countries.map((c) => [c.id, c]));
// names: the data's own, without the word for "province" in front, Iran's as in src/places.js, and the data's slips mended
const OURS = Object.fromEntries(PLACES.filter((p) => p.province).map((p) => [p.province, p]));
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const FIX = { Jerusalem: ['قدس', 'Al-Quds'], UNDOF: ['منطقهٔ حائل جولان', 'Golan buffer zone'], 'Tel Aviv': ['تل‌آویو'], Gegharkunik: ['گغارکونیک'], Dubay: ['دبی', 'Dubai'], Baluchistan: ['بلوچستان'], 'K.P.': ['خیبر پختونخوا', 'Khyber Pakhtunkhwa'], 'F.A.T.A.': ['مناطق قبیله‌ای', 'Tribal Areas'],
  'F.C.T.': ['اسلام‌آباد', 'Islamabad'], 'Northern Areas': ['گلگت-بلتستان', 'Gilgit-Baltistan'], 'Al Batnah North': ['باطنه شمالی'], Zinguldak: ['زونگولداغ', 'Zonguldak'], Kinkkale: ['قیریق‌قلعه', 'Kırıkkale'], 'K. Maras': ['قهرمان‌مرعش', 'Kahramanmaraş'],
  "At-Ta'mim": ['کرکوک', 'Kirkuk'], 'Sala ad-Din': ['صلاح‌الدین', 'Salah ad-Din'], Chardzhou: ['لباب', 'Lebap'], Tashauz: ['داش‌اوغوز', 'Dashoguz'], Sind: ['سند', 'Sindh'], Hirat: ['هرات', 'Herat'], Hilmand: ['هلمند', 'Helmand'], 'Al Quassim': ['قصیم', 'Al Qassim'],
  Sinop: ['سینوپ'], 'Al Daayen': ['الضعاین'] };
const WORD = /^(استان|شهرستان|ولایت|منطقه|منطقهٔ|ایالت|ناحیه|بلدیة) (?!بی)/;
function nameOf(p, iran) {
  if (iran) { const own = { 'east-azarbaijan': 'East Azerbaijan', ardebil: 'Ardabil', esfahan: 'Isfahan' }[slug(p.name)]; if (own) return [p.name_fa.replace(WORD, ''), own]; const o = OURS[slug(p.name)]; return o ? [o.fa.province, o.en.province] : [p.name_fa.replace(WORD, ''), p.name]; }
  const en = p.name || p.name_en || '', x = FIX[en]; return [x?.[0] || (p.name_fa || '').replace(WORD, ''), x?.[1] || en];
}
let units = [];
// Whose land is whose: the official position of Iran (the owner, 24 Dec 2026), where it differs from who holds the ground, which
// is what Natural Earth draws: Crimea is Ukraine's, Somaliland Somalia's, Northern Cyprus Cyprus's, Kosovo Serbia's; the
// Golan is Syria's, the Shebaa Farms Lebanon's, East Jerusalem Palestine's (cut out of the districts below).
const WHOSE = { SOL: 'SOM', CYN: 'CYP', KOS: 'SRB' }, WHOSE1 = { Crimea: 'UKR', Sevastopol: 'UKR' };
for (const f of adm.features) f.properties.adm0_a3 = WHOSE[f.properties.adm0_a3] || (f.properties.adm0_a3 === 'RUS' && WHOSE1[f.properties.name]) || f.properties.adm0_a3;
for (const f of adm.features) {
  const p = f.properties, polys = polysOf(f.geometry).filter((q) => q[0].some((v) => inBox(v, BOX)));
  if (!polys.length) continue;
  const iran = p.adm0_a3 === 'IRN', c = cname[p.adm0_a3];
  if (!c) console.warn('no country name for', p.adm0_a3, p.admin);
  const [fa, en] = nameOf(p, iran); units.push({ iran, c: p.adm0_a3, key: slug(p.name || ''), fa, en, polys });
}
// a piece cut out of a district along lines both share: its own steps go, the piece's inner steps come in, turned round
const steps = (polys) => polys.flatMap((q) => q.flatMap((r) => r.slice(0, -1).map((p, i) => [p, r[i + 1]]))).filter(([a, b]) => key(a) !== key(b)), sk = ([a, b]) => `${key(a)}|${key(b)}`;
function cutOut(u, piece) {
  const P = steps(piece), mine = new Set(steps(u.polys).map(sk)), theirs = new Set(P.map(sk)), S = [...steps(u.polys).filter((s) => !theirs.has(sk(s))), ...P.filter((s) => !mine.has(sk(s))).map(([a, b]) => [b, a])], from = new Map(); let n = 0;
  if (P.every((s) => !mine.has(sk(s)))) throw new Error('shares no line with ' + u.en);
  for (const s of S) { const k = key(s[0]); (from.get(k) || from.set(k, []).get(k)).push(s); }
  const rings = []; for (const l of from.values()) while (l.length) { const r = [l[0][0]]; let k = key(l[0][0]); const k0 = k; do { const s = from.get(k)?.pop(); if (!s) throw new Error('open line in ' + u.en); r.push(s[1]); k = key(s[1]); n++; } while (k !== k0); rings.push(r); }
  u.polys = [rings.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))]; return n;
}
const dispute = (await naturalEarth('ne_10m_admin_0_disputed_areas')).features, piece = (n) => polysOf(dispute.find((f) => (f.properties.BRK_NAME || f.properties.brk_name) === n).geometry), unitOf = (c, en) => units.find((u) => u.c === c && u.en === en);
{ const golan = piece('Golan Heights'), shebaa = piece('Shebaa Farms'), quds = piece('East Jerusalem'); cutOut(unitOf('ISR', 'HaZafon'), golan); cutOut(unitOf('ISR', 'HaZafon'), shebaa); cutOut(unitOf('ISR', 'Al-Quds'), quds);
  units.push({ iran: false, c: 'SYR', key: 'golan', fa: 'جولان', en: 'Golan', polys: golan }, { iran: false, c: 'LBN', key: 'shebaa', fa: 'مزارع شبعا', en: 'Shebaa Farms', polys: shebaa }, { iran: false, c: 'PSX', key: 'east-quds', fa: 'قدس شرقی', en: 'East Al-Quds', polys: quds }); }
// Iran's small islands of the Gulf that the provinces leave out (the Tunbs and others), as in make-map.mjs: part of Hormozgan
const hormozgan = units.find((u) => u.iran && u.key === 'hormozgan'), bushehr = units.find((u) => u.iran && u.key === 'bushehr');
for (const f of minor.features) for (const poly of polysOf(f.geometry)) {
  const r = poly[0], lon = r.reduce((s, p) => s + p[0], 0) / r.length, lat = r.reduce((s, p) => s + p[1], 0) / r.length;
  if (!(lon > 48 && lon < 57.5 && lat > 25.7 && lat < 30.6 && lat > 25.7 + (lon - 52) * 0.05)) continue;
  (lon > 52.6 ? hormozgan : bushehr).polys.push(poly);
}
// and those no data set of ours has: their place and size from src/map/islands.json, their outline only an oval of that size
const ISLES = JSON.parse(readFileSync(new URL('../src/map/islands.json', import.meta.url), 'utf8')).islands;
{ const has = (r, p) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > p[1] !== r[j][1] > p[1] && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  const ours = units.filter((u) => u.iran).flatMap((u) => u.polys.map((q) => q[0])), added = [];
  for (const i of ISLES) { const c = [i.lon, i.lat], kx = Math.cos((i.lat * Math.PI) / 180); if (i.lake || i.river || ours.some((r) => has(r, c) || (r.length < 400 && r.some((p) => Math.hypot((p[0] - c[0]) * kx, p[1] - c[1]) < 0.012)))) continue;
    const [long, turn] = i.oval || [1.4, 0], R = Math.sqrt((i.area || 0.1) / Math.PI) / 111.3, ring = Array.from({ length: 21 }, (_, k) => { const a = -((k % 20) / 20) * 2 * Math.PI, w = 1 + 0.09 * Math.sin(3 * a + i.lon * 40) + 0.05 * Math.sin(5 * a + i.lat * 50), x = Math.cos(a) * R * Math.sqrt(long) * w, y = (Math.sin(a) * R * w) / Math.sqrt(long), t = (turn * Math.PI) / 180;
      let q = 1, p; do { p = [c[0] + ((x * Math.cos(t) - y * Math.sin(t)) * q) / kx, c[1] + (x * Math.sin(t) + y * Math.cos(t)) * q]; q *= 0.8; } while (ours.some((r) => r.length > 400 && has(r, p)) && q > 0.1); return p; });
    (i.lat > 35 ? units.find((u) => u.iran && u.key === 'golestan') : i.lon > 52.6 ? hormozgan : bushehr).polys.push([ring]); added.push(i.en); }
  console.log('islands drawn as ovals:', added.join(', ')); }
units = [...units.filter((u) => u.iran), ...units.filter((u) => !u.iran)];
// ---- topology: which provinces share each step between two points
const V = new Map(), vid = (p) => { const k = key(p); let i = V.get(k); if (i == null) { i = V.size; V.set(k, i); pts.push([+p[0].toFixed(4), +p[1].toFixed(4)]); } return i; };
const pts = [], edges = new Map(), ek = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);
units.forEach((u, n) => {
  u.rings = [];
  for (const poly of u.polys) poly.forEach((ring, h) => {
    const r = []; for (const p of ring) { const i = vid(p); if (r[r.length - 1] !== i) r.push(i); }
    if (r[0] === r[r.length - 1]) r.pop();
    if (r.length < 3) return;
    const pr = r.map((i) => project(...pts[i])), a = Math.abs(area(pr));
    // islets too small to see: Iran's are all kept, others from about 40 km2 on
    if (!h && !u.iran && a < 12 && u.rings.length) return;
    u.rings.push(r);
    for (let i = 0; i < r.length; i++) { const k = ek(r[i], r[(i + 1) % r.length]); const e = edges.get(k); if (!e) edges.set(k, [n]); else if (!e.includes(n)) e.push(n); }
  });
});
const nb = new Map();   // the neighbours of each point
for (const k of edges.keys()) { const a = Math.floor(k / 4194304), b = k % 4194304; for (const [x, y] of [[a, b], [b, a]]) { const l = nb.get(x); if (l) l.push(y); else nb.set(x, [y]); } }
const lab = (a, b) => edges.get(ek(a, b)).join();
const node = new Set();
for (const [v, l] of nb) if (l.length !== 2 || lab(v, l[0]) !== lab(v, l[1])) node.add(v);

// disputed lines: the points of the borders the data does not call settled
const dis = new Set(), DASHED = /Disputed|Line of control|Indefinite|Indeterminant|Unrecognized/;
for (const f of (await naturalEarth('ne_10m_admin_0_boundary_lines_land')).features) {
  if (!DASHED.test(f.properties.FEATURECLA)) continue;
  for (const l of f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates) for (const p of l) dis.add(key(p));
}
const arcs = [], arcAt = new Map();
function arcOf(run) {   // a run of points between two nodes (or a whole closed ring): its number, ~n when it runs the other way
  const closed = run[0] === run[run.length - 1];
  let fwd = true;
  if (closed && !node.has(run[0])) {   // no node on it: start at its smallest point, so both sides find the same line
    const r = run.slice(0, -1), m = r.indexOf(Math.min(...r)); run = [...r.slice(m), ...r.slice(0, m + 1)];
  }
  const a = run.join(), rev = run.slice().reverse(), b = rev.join();
  if (arcAt.has(a)) return arcAt.get(a); if (arcAt.has(b)) return ~arcAt.get(b);
  const n = arcs.length, own = edges.get(ek(run[0], run[1])), us = own.map((i) => units[i]);
  let kind; const ir = us.some((u) => u.iran), same = us.length > 1 && us.every((u) => u.c === us[0].c);
  if (us.length === 1) kind = ir ? KIND.iranCoast : KIND.coast; else if (same) kind = ir ? KIND.iranProvince : KIND.province;
  else { const h = run.filter((i) => dis.has(key(pts[i]))).length; kind = h > run.length * 0.6 && h > 1 ? KIND.disputed : ir ? KIND.iranBorder : KIND.border; }
  arcs.push({ run, kind, own }); arcAt.set(a, n); return fwd ? n : ~n;
}
for (const u of units) u.arcs = u.rings.map((r) => {
  const s = r.findIndex((v) => node.has(v)); if (s < 0) return [arcOf([...r, r[0]])];
  const o = [...r.slice(s), ...r.slice(0, s), r[s]], out = []; let run = [o[0]];
  for (let i = 1; i < o.length; i++) { run.push(o[i]); if (node.has(o[i])) { out.push(arcOf(run)); run = [o[i]]; } }
  return out;
});
// ---- a check: a line with a province on one side only must be a coast (or the edge of what is kept)
{
  const sea = new Set(); for (const poly of polysOf((await naturalEarth('ne_10m_ocean')).features[0].geometry)) for (const r of poly) for (const p of r) sea.add(key(p));
  let odd = 0; for (const a of arcs) if (a.kind === KIND.coast || a.kind === KIND.iranCoast) { const h = a.run.filter((i) => sea.has(key(pts[i]))).length; const P = pts[a.run[a.run.length >> 1]];
    if (h < a.run.length * 0.3 && inBox(P, VIEW) && a.run.length > 3) { odd++; if (process.env.VERBOSE) console.log('one-sided inland line at', P, a.run.length, units[a.own[0]].c, units[a.own[0]].en); } }
  console.log('one-sided lines that are not the sea\'s coast:', odd);
}
// ---- simplify each line once
const near = [40, 22, 67, 43];
for (const a of arcs) {
  const g = a.run.map((i) => pts[i]), p = g.map(([x, y]) => project(x, y));
  const tol = a.kind === KIND.iranProvince || a.kind === KIND.iranBorder || a.kind === KIND.iranCoast ? 0.09 : g.some((q) => inBox(q, near)) ? 0.4 : g.some((q) => inBox(q, VIEW)) ? 1.2 : 15;
  let s = p;
  if (a.run[0] === a.run[a.run.length - 1]) {   // a closed line: cut at its farthest point, or it would shrink to nothing
    let m = 0, d = -1; p.forEach((q, i) => { const e = Math.hypot(q[0] - p[0][0], q[1] - p[0][1]); if (e > d) { d = e; m = i; } });
    const t = Math.min(tol, d * 0.12); s = [...simplify(p.slice(0, m + 1), t), ...simplify(p.slice(m), t).slice(1)];
  } else s = simplify(p, tol);
  // whole steps; away from Iran every fourth one (it packs smaller), except where a line ends, for others may end there too
  const G = tol < 0.2 ? 1 : 4, R = (v, end) => (end ? Math.round(v * Q) : Math.round((v * Q) / G) * G);
  // the same line for a near view (src/map/home-fine.json): as fine as the data, still one line for both its sides
  const ft = g.some((q) => inBox(q, VIEW)) ? 0.05 : 15, cutAt = (t) => { if (a.run[0] !== a.run[a.run.length - 1]) return simplify(p, t); let m = 0, d = -1; p.forEach((q, i) => { const e = Math.hypot(q[0] - p[0][0], q[1] - p[0][1]); if (e > d) { d = e; m = i; } }); t = Math.min(t, d * 0.12); return [...simplify(p.slice(0, m + 1), t), ...simplify(p.slice(m), t).slice(1)]; };
  a.f = cutAt(ft).map((v) => v.map((w) => Math.round(w * FQ))).filter((q, i, l) => !i || i === l.length - 1 || q[0] !== l[i - 1][0] || q[1] !== l[i - 1][1]);
  a.p = s.map(([x, y], i) => { const end = !i || i === s.length - 1; return [R(x, end), R(y, end)]; }).filter((q, i, l) => !i || i === l.length - 1 || q[0] !== l[i - 1][0] || q[1] !== l[i - 1][1]);
}
const ringPts = (r) => r.flatMap((n) => { const p = n < 0 ? arcs[~n].p.slice().reverse() : arcs[n].p; return p.slice(0, -1); });
// ---- outlines: chains of the lines that have only one side in (Iran, or any land)
function outline(test) {
  const todo = new Map();   // start point -> signed lines that leave it, the land on their inner side as in the rings
  for (const u of units) if (test(u)) for (const r of u.arcs) for (const n of r) { const a = arcs[n < 0 ? ~n : n]; if (a.own.filter((i) => test(units[i])).length !== 1) continue; const s = n < 0 ? a.run[a.run.length - 1] : a.run[0]; (todo.get(s) || todo.set(s, []).get(s)).push(n); }
  const out = [];
  for (const [s, l] of todo) while (l.length) {
    const ring = []; let at = s;
    for (;;) { const o = todo.get(at); if (!o?.length) break; const n = o.pop(); ring.push(n); const a = arcs[n < 0 ? ~n : n]; at = n < 0 ? a.run[0] : a.run[a.run.length - 1]; if (at === s) break; }
    if (at === s) out.push(ring); else console.warn('an outline that does not close', ring.length);
  }
  return out;
}
const land = outline(() => true), iran = outline((u) => u.iran);

// ---- where a province's name has most room: the middle of the largest circle inside it
const inside = (x, y, rs) => { let c = false; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const distTo = (x, y, rs) => { let m = 1e9; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [ax, ay] = r[j], dx = r[i][0] - ax, dy = r[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot((x - ax - t * dx) * 0.55, y - ay - t * dy)); } return m; };   // (names are wide: room sideways counts less)
function middle(u) {
  const rs = u.arcs.map(ringPts).filter((r) => r.length > 2); if (!rs.length) return null;
  const big = rs.reduce((a, b) => (Math.abs(area(b)) > Math.abs(area(a)) ? b : a)), xs = big.map((p) => p[0]), ys = big.map((p) => p[1]);
  let [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], best = [0, 0, -1];
  for (let k = 0; k < 4; k++) {
    const sx = (x1 - x0) / 14, sy = (y1 - y0) / 14;
    for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) { const x = x0 + i * sx, y = y0 + j * sy; if (!inside(x, y, rs)) continue; const d = distTo(x, y, rs); if (d > best[2]) best = [x, y, d]; }
    if (best[2] < 0) return [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2), 1];
    [x0, x1, y0, y1] = [best[0] - sx, best[0] + sx, best[1] - sy, best[1] + sy];
  }
  return best.map(Math.round);
}
// ---- lakes, and the water lines
const lakes = [];
for (const f of (await naturalEarth('ne_10m_lakes')).features) for (const poly of polysOf(f.geometry)) {
  const r = poly[0]; if (!r.some((p) => inBox(p, VIEW))) continue;
  const p = r.map(([x, y]) => project(x, y)); if (Math.abs(area(p)) < (r.some((q) => inBox(q, [44, 25, 63.4, 39.8])) ? 60 : 200)) continue;
  for (const r2 of poly.slice(1)) { const h = r2.map(([x, y]) => project(x, y)); if (Math.abs(area(h)) > 1) lakes.push(h.map(([x, y]) => [Math.round(x * Q), Math.round(y * Q)])); }   // its islands
  const m = p.length >> 1; lakes.push([...simplify(p.slice(0, m + 1), 0.15), ...simplify(p.slice(m), 0.15).slice(1)].map(([x, y]) => [Math.round(x * Q), Math.round(y * Q)]));
}
const [bx, by1] = project(VIEW[0], VIEW[1]), [bx1, by] = project(VIEW[2], VIEW[3]);
const box = [bx, by, bx1 - bx, by1 - by].map((v) => Math.round(v * Q));
const STEPS = [3.5, 8.5, 16];                    // units from the coast
const water = (() => {
  const S = 1, pad = 40, X0 = bx - pad, Y0 = by - pad, W = Math.ceil((bx1 - bx + 2 * pad) / S), H = Math.ceil((by1 - by + 2 * pad) / S);
  const g = new Float64Array(W * H).fill(1e12);    // squared distance to land
  const rows = Array.from({ length: H }, () => []);
  for (const ring of land) { const r = ringPts(ring).map(([x, y]) => [(x / Q - X0) / S, (y / Q - Y0) / S]); for (let i = 0, j = r.length - 1; i < r.length; j = i++) { let [xa, ya] = r[j], [xb, yb] = r[i]; if (ya === yb) continue; const lo = Math.max(0, Math.ceil(Math.min(ya, yb))), hi = Math.min(H - 1, Math.ceil(Math.max(ya, yb)) - 1); for (let y = lo; y <= hi; y++) rows[y].push(xa + ((y - ya) * (xb - xa)) / (yb - ya)); } }
  rows.forEach((xs, y) => { xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k])); x <= Math.min(W - 1, Math.floor(xs[k + 1])); x++) g[y * W + x] = 0; });
  // the exact distance transform, a row and then a column at a time
  const pass = (n, get, set) => { const f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1); for (let i = 0; i < n; i++) f[i] = get(i); let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - (f[r] + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const d = q - v[k]; set(q, d * d + f[v[k]]); } };
  for (let y = 0; y < H; y++) pass(W, (i) => g[y * W + i], (i, d) => { g[y * W + i] = d; });
  for (let x = 0; x < W; x++) pass(H, (i) => g[i * W + x], (i, d) => { g[i * W + x] = d; });
  let D = Float32Array.from(g, Math.sqrt);
  for (let t = 0; t < 3; t++) { const E = D.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; E[i] = (D[i] * 4 + (D[i - 1] + D[i + 1] + D[i - W] + D[i + W]) * 2 + D[i - W - 1] + D[i - W + 1] + D[i + W - 1] + D[i + W + 1]) / 16; } D = E; }
  return STEPS.map((lv) => {
    const seg = new Map(), at = (x, y) => D[y * W + x] - lv, id = (x, y, v) => (y * W + x) * 2 + v, P = new Map();
    const cut = (x, y, v) => { const k = id(x, y, v); if (!P.has(k)) { const a = at(x, y), b = v ? at(x, y + 1) : at(x + 1, y), t = a / (a - b); P.set(k, [v ? x : x + t, v ? y + t : y]); } return k; };
    const add = (a, b) => { (seg.get(a) || seg.set(a, []).get(a)).push(b); (seg.get(b) || seg.set(b, []).get(b)).push(a); };
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const c = (at(x, y) > 0) | ((at(x + 1, y) > 0) << 1) | ((at(x + 1, y + 1) > 0) << 2) | ((at(x, y + 1) > 0) << 3); if (!c || c === 15) continue;
      const T = () => cut(x, y, 0), B = () => cut(x, y + 1, 0), L = () => cut(x, y, 1), R = () => cut(x + 1, y, 1);
      if (c === 1 || c === 14) add(L(), T()); else if (c === 2 || c === 13) add(T(), R()); else if (c === 4 || c === 11) add(R(), B()); else if (c === 8 || c === 7) add(L(), B());
      else if (c === 3 || c === 12) add(L(), R()); else if (c === 6 || c === 9) add(T(), B()); else if (c === 5) { add(L(), T()); add(R(), B()); } else { add(T(), R()); add(L(), B()); }
    }
    const lines = [], seen = new Set(), ends = [...seg.keys()].sort((a, b) => seg.get(a).length - seg.get(b).length);
    for (const s of ends) { if (seen.has(s)) continue; const l = [s]; seen.add(s); let c = s; for (;;) { const n = seg.get(c).find((k) => !seen.has(k)); if (n == null) { if (l.length > 2 && seg.get(c).includes(s)) l.push(s); break; } seen.add(n); l.push(n); c = n; }
      const p = l.map((k) => P.get(k)).map(([x, y]) => [x * S + X0, y * S + Y0]); if (p.length < 24 + lv * 2) continue;
      const m = p.length >> 1; lines.push([...simplify(p.slice(0, m + 1), 0.5), ...simplify(p.slice(m), 0.5).slice(1)].map(([x, y]) => [Math.round(x * 2) * (Q / 2), Math.round(y * 2) * (Q / 2)])); }
    return lines;
  });
})();

// a line as text: each step as two zigzag numbers in base 45 digits of printable characters, the high ones flagged
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!*()[]{}<>:;,?@#$%^&+=/|~';   // 90
const num = (v) => { let u = v < 0 ? -2 * v - 1 : 2 * v, s = ''; while (u >= 45) { s += A[45 + (u % 45)]; u = Math.floor(u / 45); } return s + A[u]; };
const enc = (p) => { let x = 0, y = 0, s = ''; for (const q of p) { s += num(q[0] - x) + num(q[1] - y); [x, y] = q; } return s; };

// rings as text: '+' the line after the highest so far, else its number (a '-' before it: backwards); rings part at '/'
let fresh = 0;
const ringText = (rs) => rs.map((r) => r.map((n) => { const m = n < 0 ? ~n : n, t = n === fresh ? '+' : n < 0 ? `-${m}` : `.${m}`; fresh = Math.max(fresh, m + 1); return t; }).join('')).join('/');
const cs = [...new Set(units.map((u) => u.c))];
const countries = cs.map((c) => { const r = cname[c]; return { id: c, fa: (r?.fa || '').replace('جمهوری خلق چین', 'چین'), en: (r?.en || c).replace('S. Sudan', 'South Sudan').replace('N. Cyprus', 'Northern Cyprus').replace('Bosnia and Herz.', 'Bosnia and Herzegovina').replace('Central African Rep.', 'Central African Republic'), l: r ? r.l.map((v) => v * Q) : [0, 0], a: r?.a || 0 }; });
const out = {
  q: Q, box, countries, kinds: arcs.map((a) => a.kind).join(''), arcs: arcs.map((a) => enc(a.p)).join(' '),
  units: units.map((u) => [cs.indexOf(u.c), ringText(u.arcs.filter((r) => ringPts(r).length > 2))]),
  names: units.filter((u) => u.iran).map((u) => [u.fa, u.en, ...middle(u)]),   // Iran's, which come first; the others' in home-names.json
  land: land.filter((r) => ringPts(r).length > 2), iran: iran.filter((r) => ringPts(r).length > 2), lakes: lakes.map(enc).join(' '), water: water.map((l) => l.map(enc).join(' ')),
};
writeFileSync(new URL('../src/map/home-names.json', import.meta.url), JSON.stringify(units.filter((u) => !u.iran).map((u) => [u.fa, u.en, ...(middle(u) || [0, 0, 0])])));
out.isles = JSON.parse(readFileSync(new URL('../src/map/islands.json', import.meta.url), 'utf8')).islands.map((i) => [i.fa, i.en, ...project(i.lon, i.lat).map((v) => Math.round(v * Q)), i.area || 0.1]);
writeFileSync(new URL('../src/map/home-fine.json', import.meta.url), JSON.stringify({ q: FQ, arcs: arcs.map((a) => enc(a.f)).join(' ') }));
const json = JSON.stringify(out); writeFileSync(new URL('../src/map/home.json', import.meta.url), json);
const { gzipSync } = await import('node:zlib');
for (const k in out) if (!process.env.QUIET) console.log(' ', k, (gzipSync(JSON.stringify(out[k]), { level: 9 }).length / 1024).toFixed(1), 'KB zipped');
console.log(units.length, 'provinces of', cs.length, 'countries;', units.filter((u) => u.iran).length, 'of Iran;', arcs.length, 'lines,', arcs.reduce((s, a) => s + a.p.length, 0), 'points;', 'water', water.map((l) => l.reduce((s, p) => s + p.length, 0)).join('+'), '; kinds', JSON.stringify(arcs.reduce((o, a) => ((o[a.kind] = (o[a.kind] || 0) + 1), o), {})), `; ${(json.length / 1024).toFixed(0)} KB, ${(gzipSync(json, { level: 9 }).length / 1024).toFixed(0)} zipped`);
