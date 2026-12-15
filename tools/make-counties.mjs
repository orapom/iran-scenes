// Makes src/map/counties.json: the counties (شهرستان) of each province as SVG paths, for the map's second level.
// Source: OCHA's Common Operational Dataset for Iran (COD-AB, admin level 2: 429 counties, valid from 2019-05-14), licence
// CC BY-IGO 3.0: https://data.humdata.org/dataset/cod-ab-irn . This one file is NOT public domain: it needs attribution
// (see src/map/COUNTIES-LICENSE.md and the README). Counties created after 2019 are missing.
//   curl -sSLo /tmp/irn.zip https://data.humdata.org/dataset/247b4026-79ff-4b16-95b9-0f366792d2cc/resource/39187486-8e86-44f7-b209-27a93b42c914/download/irn_admin_boundaries.geojson.zip
//   unzip -o /tmp/irn.zip -d /tmp/irn && node tools/make-counties.mjs /tmp/irn/irn_admin2.geojson
// Borders are simplified as shared arcs (each border between two counties once), so neighbours meet with no gaps.
import { readFileSync, writeFileSync } from 'node:fs';
import { project } from '../src/map/project.js';

const TOL = Number(process.env.TOL || 0.13);     // SVG units (1 unit ≈ 1.85 km north–south)
const src = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const prov = JSON.parse(readFileSync(new URL('../src/map/provinces.json', import.meta.url), 'utf8')).provinces;
const provByFa = Object.fromEntries(Object.entries(prov).map(([k, v]) => [v.fa, k]));
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);

function simplify(pts, tol) { // Douglas–Peucker, keeps both ends
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) {
      const d = L ? Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L : Math.hypot(pts[i][0] - ax, pts[i][1] - ay);
      if (d > md) { md = d; mi = i; }
    }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// 1. every ring as a list of vertex keys (shared vertices have the same key)
const pt = new Map();                       // key -> [x, y] projected
const key = ([lon, lat]) => { const k = `${lon.toFixed(6)},${lat.toFixed(6)}`; if (!pt.has(k)) pt.set(k, project(lon, lat)); return k; };
const units = src.features.map((f) => {
  const p = f.properties;
  const rings = [];
  for (const poly of polysOf(f.geometry)) for (const ring of poly) {
    const ks = []; for (const c of ring) { const k = key(c); if (ks[ks.length - 1] !== k) ks.push(k); }
    if (ks[0] === ks[ks.length - 1]) ks.pop();
    if (ks.length >= 3) rings.push(ks);
  }
  return { id: p.adm2_pcode, fa: (p.adm2_name1 || '').replace(/^شهرستان\s+/, '').trim(), en: p.adm2_name, provFa: p.adm1_name1, provEn: p.adm1_name, rings };
});
// 2. junctions: vertices with other than two neighbours
const nb = new Map();
for (const u of units) for (const r of u.rings) for (let i = 0; i < r.length; i++) {
  const k = r[i]; let s = nb.get(k); if (!s) nb.set(k, (s = new Set()));
  s.add(r[(i + 1) % r.length]); s.add(r[(i - 1 + r.length) % r.length]);
}
const isJ = (k) => nb.get(k).size !== 2;
// 3. cut rings into arcs at junctions; simplify each distinct arc once
const arcs = new Map();
function arcPts(ks) {
  const f = ks.join(';'), b = ks.slice().reverse().join(';');
  const id = f < b ? f : b;
  let s = arcs.get(id);
  if (!s) { s = simplify((f < b ? ks : ks.slice().reverse()).map((k) => pt.get(k)), TOL); arcs.set(id, s); }
  return f < b ? s : s.slice().reverse();
}
function ringPts(r) {
  let j = r.findIndex(isJ);
  if (j < 0) { // no junction: start at the smallest key and go the canonical way round, so an enclave and its hole agree
    let m = 0; for (let i = 1; i < r.length; i++) if (r[i] < r[m]) m = i;
    let rr = r.slice(m).concat(r.slice(0, m));
    if (rr[rr.length - 1] < rr[1]) rr = [rr[0]].concat(rr.slice(1).reverse());
    return arcPts(rr.concat([rr[0]])).slice(0, -1);
  }
  const rr = r.slice(j).concat(r.slice(0, j), [r[j]]);
  const out = []; let a = 0;
  for (let i = 1; i < rr.length; i++) if (isJ(rr[i]) || i === rr.length - 1) { const s = arcPts(rr.slice(a, i + 1)); out.push(...s.slice(0, -1)); a = i; }
  return out;
}
// 4. paths, relative coordinates to keep the file small
const Q = 20; const q = (v) => Math.round(v * Q);   // integers of 1/20 SVG unit: draw with transform="scale(.05)"
// where to write a county's name: the point of its largest piece farthest from its edges (a coarse grid, refined)
function labelAt(polys) {
  const inside = (x, y) => { let c = false; for (const r of polys) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const edge = (x, y) => { let m = Infinity; for (const r of polys) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [ax, ay] = r[j], [bx, by] = r[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)); m = Math.min(m, Math.hypot(ax + t * dx - x, ay + t * dy - y)); } return m; };
  let big = polys[0], ba = 0;
  for (const r of polys) { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); if (Math.abs(a) > ba) { ba = Math.abs(a); big = r; } }
  const xs = big.map((p) => p[0]), ys = big.map((p) => p[1]);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), best = [(x0 + x1) / 2, (y0 + y1) / 2], bd = -1;
  for (let it = 0; it < 4; it++) {
    const n = 14, sx = (x1 - x0) / n, sy = (y1 - y0) / n;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = x0 + i * sx, y = y0 + j * sy; if (!inside(x, y)) continue; const d = edge(x, y); if (d > bd) { bd = d; best = [x, y]; } }
    x0 = best[0] - sx * 2; x1 = best[0] + sx * 2; y0 = best[1] - sy * 2; y1 = best[1] + sy * 2;
  }
  return best.map((v) => +v.toFixed(1));
}
function pathOf(rings) {
  let d = '';
  for (const r of rings) {
    const pts = ringPts(r); if (pts.length < 3) continue;
    let [px, py] = [q(pts[0][0]), q(pts[0][1])]; d += `M${px} ${py}`;
    let s = '';
    for (let i = 1; i < pts.length; i++) { const x = q(pts[i][0]), y = q(pts[i][1]); if (x === px && y === py) continue; s += ` ${x - px} ${y - py}`; px = x; py = y; }
    d += 'l' + s.trim().replace(/ -/g, '-') + 'z';
  }
  return d;
}
const out = {};
for (const u of units) {
  const pk = provByFa[u.provFa]; if (!pk) throw new Error(`no province for ${u.provEn} ${u.provFa}`);
  (out[pk] ||= []).push({ id: u.id, fa: u.fa, en: u.en, c: labelAt(u.rings.map(ringPts).filter((r) => r.length >= 3)), d: pathOf(u.rings) });
}
for (const k in out) out[k].sort((a, b) => a.en.localeCompare(b.en));
const json = JSON.stringify({ scale: 1 / Q, source: 'OCHA COD-AB Iran, admin 2 (2019), CC BY-IGO 3.0', counties: out });
writeFileSync(new URL('../src/map/counties.json', import.meta.url), json);
console.log(units.length, 'counties,', arcs.size, 'arcs,', (json.length / 1024).toFixed(0), 'KB at TOL', TOL);
