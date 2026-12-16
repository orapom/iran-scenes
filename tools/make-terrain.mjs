// Makes the 3D map's terrain (site/terrain/): heights and sea depths from NOAA's ETOPO 2022 (public domain, CC0), coasts,
// lakes, rivers and borders from Natural Earth (public domain), all in one equal-area projection (src/map/albers.js).
//   node tools/make-terrain.mjs          downloads what is missing (tools/terrain-fetch.mjs), converts, writes, checks
// Out:
//   site/terrain/region.bin   the region (Egypt and Turkey to Afghanistan and India's Deccan, Yemen to the Caspian) on a 2 km grid
//   site/terrain/iran.bin     Iran, a margin round it and Musandam on a 0.5 km grid, from the 15" tiles (the rest of its
//                             rectangle is NODATA: the region grid shows there)
//   site/terrain/vectors.json ocean, lakes (with their surface level), rivers, borders, Iran's outline, in km
// Each .bin is raw deflate of: heights in whole metres / q, each minus a prediction from its neighbours (left, up,
// up-left: the LOCO-I median), zigzagged, one byte each (255, then three bytes little-endian, for a big step). The page inflates it with
// DecompressionStream. Every height is the data's own (only resampled to the grid); nothing is raised or smoothed by hand.
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { etopo, sample, peak, naturalEarth, IRAN_BOX, REGION_BOX, CACHE } from './terrain-fetch.mjs';
import { fwd, inv, scale, ALBERS } from '../src/map/albers.js';

const OUT = new URL('../site/terrain/', import.meta.url).pathname;
// grids (km, in the projection): nodes at x0 + i·step. q: metres per stored unit.
export const GRIDS = {
  region: { x0: -2440, y0: -1940, x1: 2840, y1: 2060, step: +(process.env.RSTEP || 2), q: +(process.env.RQ || 3) },
  iran: { x0: -1000, y0: -590, x1: 1040, y1: 1230, step: +(process.env.ISTEP || 0.5), q: +(process.env.IQ || 3) },
};
const IRAN_MARGIN = +(process.env.IMARGIN || 25);   // km of fine data kept round Iran's border
const log = [];
const say = (s) => { console.log(s); log.push(s); };

// ------------------------------------------------------------------ vectors (lon/lat → km)
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
const linesOf = (g) => (g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : []);
// Sutherland–Hodgman against the lon/lat box: rings stay closed and fill correctly
function clipRing(ring, [W, S, E, N]) {
  const edges = [[(p) => p[0] >= W, (a, b) => [W, a[1] + (b[1] - a[1]) * (W - a[0]) / (b[0] - a[0])]], [(p) => p[0] <= E, (a, b) => [E, a[1] + (b[1] - a[1]) * (E - a[0]) / (b[0] - a[0])]],
    [(p) => p[1] >= S, (a, b) => [a[0] + (b[0] - a[0]) * (S - a[1]) / (b[1] - a[1]), S]], [(p) => p[1] <= N, (a, b) => [a[0] + (b[0] - a[0]) * (N - a[1]) / (b[1] - a[1]), N]]];
  let out = ring;
  for (const [ins, cut] of edges) {
    const src = out; out = [];
    for (let i = 0; i < src.length; i++) {
      const a = src[i], b = src[(i + 1) % src.length];
      if (ins(b)) { if (!ins(a)) out.push(cut(a, b)); out.push(b); } else if (ins(a)) out.push(cut(a, b));
    }
    if (!out.length) break;
  }
  return out;
}
// Douglas–Peucker in km
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
    // distance to the chord (or, for a closed ring whose ends meet, to that point)
    for (let i = a + 1; i < b; i++) { const d = L > 1e-9 ? Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L : Math.hypot(pts[i][0] - ax, pts[i][1] - ay); if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
// a ring or line as whole hundreds of metres, delta coded: [x0, y0, dx1, dy1, ...]
function pack(pts) {
  const o = []; let px = 0, py = 0;
  for (const [x, y] of pts) { const X = Math.round(x * 10), Y = Math.round(y * 10); if (o.length && X === px && Y === py) continue; o.push(X - px, Y - py); px = X; py = Y; }
  return o;
}
const ringArea = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return a / 2; };
const nearIran = ([x, y]) => x > -1150 && x < 1200 && y > -750 && y < 1400;
const tolAt = (pts) => (pts.some(nearIran) ? 0.25 : 0.9);

async function vectors(iranZ) {
  const box = REGION_BOX, V = { ocean: [], lakes: [], rivers: [], borders: { solid: [], dashed: [] }, iran: [] };
  // Natural Earth's ocean holds the Caspian as a polygon of its own: its box (km) is where water stands at -28 m
  const bbox = (pts, b = [1e9, 1e9, -1e9, -1e9]) => { for (const [x, y] of pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; };
  V.levels = {};
  for (const f of (await naturalEarth('ne_10m_ocean')).features) for (const poly of polysOf(f.geometry)) {
    const o = poly[0], mlo = o.reduce((a, q) => a + q[0], 0) / o.length, mla = o.reduce((a, q) => a + q[1], 0) / o.length;
    const casp = mlo > 46 && mlo < 55 && mla > 36 && mla < 48;
    for (const ring of poly) {
      const c = clipRing(ring.slice(0, -1), box); if (c.length < 3) continue;
      const p = c.map(([lo, la]) => fwd(lo, la)), s = simplify(p.concat([p[0]]), tolAt(p)).slice(0, -1);
      if (s.length >= 3) V.ocean.push(pack(s));
      if (casp && ring === o) V.levels.caspian = bbox(p).map((v, i) => Math.round(v + (i < 2 ? -3 : 3)));
    }
  }
  for (const f of (await naturalEarth('ne_10m_lakes')).features) {
    const P = f.properties, name = P.name || P.name_en || '';
    for (const poly of polysOf(f.geometry)) {
      const rings = [];
      for (const ring of poly) { const c = clipRing(ring.slice(0, -1), box); if (c.length >= 3) rings.push(c.map(([lo, la]) => fwd(lo, la))); }
      if (!rings.length || Math.abs(ringArea(rings[0])) < 3) continue;
      // the surface: the Caspian and the Dead Sea at their published levels (ETOPO has their beds); any other lake at the
      // data's own height along its shore
      let level, kind = 'lake';
      if (/caspian/i.test(name)) { level = -28; kind = 'caspian'; } else if (/dead sea/i.test(name)) { level = -430; kind = 'deadsea'; }
      else { const hs = []; for (const ring of rings) for (const [x, y] of ring) hs.push(heightAt(x, y)); hs.sort((a, b) => a - b); level = Math.round(hs[Math.floor(hs.length / 2)]); }
      if (kind === 'deadsea') V.levels.deadsea = bbox(rings[0], V.levels.deadsea ? [V.levels.deadsea[0] + 1, V.levels.deadsea[1] + 1, V.levels.deadsea[2] - 1, V.levels.deadsea[3] - 1] : undefined).map((v, i) => Math.round(v + (i < 2 ? -1 : 1)));
      V.lakes.push({ name, kind, level, rings: rings.map((r) => pack(simplify(r.concat([r[0]]), tolAt(r)).slice(0, -1))) });
    }
  }
  for (const f of (await naturalEarth('ne_10m_rivers_lake_centerlines')).features) {
    const P = f.properties;
    if (P.featurecla && !/River/i.test(P.featurecla)) continue;
    for (const line of linesOf(f.geometry)) {
      let run = [];
      const flush = () => { if (run.length > 1) { const p = run.map(([lo, la]) => fwd(lo, la)); V.rivers.push({ r: P.scalerank ?? 9, p: pack(simplify(p, tolAt(p) * 0.6)) }); } run = []; };
      for (const q of line) { if (q[0] >= box[0] && q[0] <= box[2] && q[1] >= box[1] && q[1] <= box[3]) run.push(q); else flush(); }
      flush();
    }
  }
  const SOLID = 'International boundary (verify)', DASHED = /Disputed|Line of control|Indefinite|Indeterminant|Unrecognized/;
  for (const f of (await naturalEarth('ne_10m_admin_0_boundary_lines_land')).features) {
    const cl = f.properties.FEATURECLA; if (cl !== SOLID && !DASHED.test(cl)) continue;
    for (const line of linesOf(f.geometry)) {
      let run = [];
      const flush = () => { if (run.length > 1) { const p = run.map(([lo, la]) => fwd(lo, la)); (cl === SOLID ? V.borders.solid : V.borders.dashed).push(pack(simplify(p, tolAt(p) * 0.6))); } run = []; };
      for (const q of line) { if (q[0] >= box[0] && q[0] <= box[2] && q[1] >= box[1] && q[1] <= box[3]) run.push(q); else flush(); }
      flush();
    }
  }
  const countries = (await naturalEarth('ne_10m_admin_0_countries')).features;
  const iran = countries.find((f) => f.properties.ADM0_A3 === 'IRN');
  for (const poly of polysOf(iran.geometry)) { const p = poly[0].map(([lo, la]) => fwd(lo, la)); if (Math.abs(ringArea(p)) > 50) V.iran.push(pack(simplify(p, 0.5))); }
  return { V, iranRings: polysOf(iran.geometry).map((poly) => poly[0].map(([lo, la]) => fwd(lo, la))) };
}

// ------------------------------------------------------------------ heights
let E15 = null, E60 = null;
function heightAt(x, y) { const [lo, la] = inv(x, y); return inBox(lo, la, IRAN_BOX) && E15 ? sample(E15, lo, la) : sample(E60, lo, la); }
const inBox = (lo, la, b) => lo >= b[0] + 0.01 && lo <= b[2] - 0.01 && la >= b[1] + 0.01 && la <= b[3] - 0.01;
// a grid's heights: the mean of s x s bilinear samples over each node's cell (s = 1: the bilinear value at the node)
function grid(G, src, s, keep) {
  const nx = Math.round((G.x1 - G.x0) / G.step) + 1, ny = Math.round((G.y1 - G.y0) / G.step) + 1, h = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = G.x0 + i * G.step, y = G.y0 + j * G.step;
    if (keep && !keep(x, y)) { h[j * nx + i] = NaN; continue; }
    let t = 0;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) { const [lo, la] = inv(x + ((a + 0.5) / s - 0.5) * G.step, y + ((b + 0.5) / s - 0.5) * G.step); t += sample(src, lo, la); }
    h[j * nx + i] = t / (s * s);
  }
  return { nx, ny, h };
}
// LOCO-I prediction, zigzag, bytes, raw deflate. NaN cells (outside Iran's margin, in iran.bin) are stored as NODATA:
// one long step where a row enters or leaves them, nothing in between.
export const NODATA = -30000;
function encode(g, q) {
  const { nx, ny, h } = g, v = new Int32Array(nx * ny), out = Buffer.alloc(nx * ny * 4); let o = 0, big = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, a = i ? v[k - 1] : j ? v[k - nx] : 0, b = j ? v[k - nx] : a, c = i && j ? v[k - nx - 1] : b;
    const p = c >= Math.max(a, b) ? Math.min(a, b) : c <= Math.min(a, b) ? Math.max(a, b) : a + b - c;
    // sea floor below 50 m in 8 m steps (it is only seen as the colour of deep water); land and shallows in q
    v[k] = Number.isNaN(h[k]) ? NODATA : h[k] < -50 ? Math.round(h[k] / (4 * q)) * 4 : Math.round(h[k] / q);
    const r = v[k] - p, z = r >= 0 ? 2 * r : -2 * r - 1;
    if (z < 255) out[o++] = z; else { out[o++] = 255; out[o++] = z & 255; out[o++] = (z >> 8) & 255; out[o++] = z >> 16; big++; }
  }
  return { buf: deflateRawSync(out.subarray(0, o), { level: 9, memLevel: 9 }), v, big };
}
// point in polygon (even-odd), and distance to the nearest edge, for the Iran mask
function inRings(rings, x, y) { let c = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; }

// ------------------------------------------------------------------ checks
// Vincenty's inverse on WGS 84: the true distance along the ellipsoid
function vincenty(lo1, la1, lo2, la2) {
  const a = 6378137, f = 1 / 298.257223563, b = a * (1 - f), d = Math.PI / 180, L = (lo2 - lo1) * d;
  const U1 = Math.atan((1 - f) * Math.tan(la1 * d)), U2 = Math.atan((1 - f) * Math.tan(la2 * d));
  let l = L, lp, sS, cS, s, sa, c2a, c2m;
  do {
    const sl = Math.sin(l), cl = Math.cos(l);
    sS = Math.hypot(Math.cos(U2) * sl, Math.cos(U1) * Math.sin(U2) - Math.sin(U1) * Math.cos(U2) * cl);
    cS = Math.sin(U1) * Math.sin(U2) + Math.cos(U1) * Math.cos(U2) * cl; s = Math.atan2(sS, cS);
    sa = (Math.cos(U1) * Math.cos(U2) * sl) / sS; c2a = 1 - sa * sa; c2m = cS - (2 * Math.sin(U1) * Math.sin(U2)) / c2a;
    const C = (f / 16) * c2a * (4 + f * (4 - 3 * c2a)); lp = l;
    l = L + (1 - C) * f * sa * (s + C * sS * (c2m + C * cS * (-1 + 2 * c2m * c2m)));
  } while (Math.abs(l - lp) > 1e-12);
  const u2 = (c2a * (a * a - b * b)) / (b * b), A = 1 + (u2 / 16384) * (4096 + u2 * (-768 + u2 * (320 - 175 * u2))), B = (u2 / 1024) * (256 + u2 * (-128 + u2 * (74 - 47 * u2)));
  const dS = B * sS * (c2m + (B / 4) * (cS * (-1 + 2 * c2m * c2m) - (B / 6) * c2m * (-3 + 4 * sS * sS) * (-3 + 4 * c2m * c2m)));
  return (b * A * (s - dS)) / 1000;
}

// ------------------------------------------------------------------ main
if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(OUT, { recursive: true });
  const t0 = Date.now();
  E60 = await etopo(REGION_BOX, 60); E15 = process.env.TEST60 ? E60 : await etopo(IRAN_BOX, 15);   // TEST60: a quick trial without the 15" tiles
  say(`ETOPO 2022 surface (cache ${CACHE}): 60" ${E60.w}x${E60.h} cells, 15" ${E15.w}x${E15.h} cells`);
  say(`Projection: Albers equal-area conic, WGS 84 ellipsoid, centre ${ALBERS.lon0} E ${ALBERS.lat0} N, standard parallels ${ALBERS.lat1} N and ${ALBERS.lat2} N, km.`);
  { // distortion: equal area everywhere (h·k = 1); shape: the largest angle change 2·asin(|h−k|/(h+k)), worst at the edges
    const om = (la) => { const k = scale(la), h = 1 / k; return (2 * Math.asin(Math.abs(h - k) / (h + k)) * 180) / Math.PI; };
    const lats = [11, 15, 18, 25, 30, 35, 41, 45, 47.5];
    say(`  scale along parallels k (meridians 1/k): ${lats.map((l) => `${l}N ${scale(l).toFixed(4)}`).join(', ')}`);
    say(`  worst shape distortion: ${Math.max(...lats.map(om)).toFixed(2)} deg at 47.5 N (the Caspian's north end), ${om(11).toFixed(2)} deg at 11 N; within Iran (25-39.8 N) at most ${Math.max(om(25), om(39.8)).toFixed(2)} deg; areas exact`);
  }
  const { V, iranRings } = await vectors();
  // Iran's grid: only inside Iran and a margin round it; elsewhere NaN (stored as "same as predicted": nearly free)
  const near = (x, y) => {
    if (inRings(iranRings, x, y)) return true;
    for (const r of iranRings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [ax, ay] = r[j], [bx, by] = r[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      if (Math.hypot(x - ax - t * dx, y - ay - t * dy) < IRAN_MARGIN) return true;
    }
    return false;
  };
  // a coarse 10 km lookup of "near Iran", then per node
  const G = GRIDS.iran, cs = 10, cx = Math.ceil((G.x1 - G.x0) / cs) + 1, cy = Math.ceil((G.y1 - G.y0) / cs) + 1, coarse = new Int8Array(cx * cy);
  for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) { const x = G.x0 + i * cs, y = G.y0 + j * cs; coarse[j * cx + i] = inRings(iranRings, x, y) ? 2 : near(x, y) ? 1 : 0; }
  // and Musandam, across the Strait of Hormuz (the 3D map is to show it clearly)
  const [mx0, my0] = fwd(55.85, 25.55), [mx1, my1] = fwd(56.65, 26.5);
  const keep = (x, y) => coarse[Math.round((y - G.y0) / cs) * cx + Math.round((x - G.x0) / cs)] > 0 || (x > mx0 && x < mx1 && y > my0 && y < my1);
  const grids = {};
  for (const [k, G] of Object.entries(GRIDS)) {
    const g = k === 'iran' ? grid(G, E15, 1, keep) : grid(G, E60, 2);
    const e = encode(g, G.q);
    writeFileSync(OUT + k + '.bin', e.buf);
    grids[k] = { ...G, nx: g.nx, ny: g.ny, bytes: e.buf.length, g };
    say(`${k}: ${g.nx}x${g.ny} nodes every ${G.step} km, ${G.q} m steps, ${(e.buf.length / 1048576).toFixed(2)} MB (${e.big} long steps)`);
  }
  const meta = { proj: ALBERS, grids: Object.fromEntries(Object.entries(grids).map(([k, G]) => [k, { x0: G.x0, y0: G.y0, step: G.step, nx: G.nx, ny: G.ny, q: G.q, bytes: G.bytes, margin: k === 'iran' ? IRAN_MARGIN : 0 }])), ...V };
  const vj = JSON.stringify(meta);
  writeFileSync(OUT + 'vectors.json', vj);
  say(`vectors.json: ${(vj.length / 1024).toFixed(0)} KB (${V.ocean.length} ocean rings, ${V.lakes.length} lakes, ${V.rivers.length} rivers, ${V.borders.solid.length + V.borders.dashed.length} border lines)`);
  checks(grids);
  writeFileSync(OUT + 'checks.txt', log.join('\n') + '\n');
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
// the data against published values: heights (the raw ETOPO cell, then what the page gets on its grid) and distances
function checks(grids) {
  const shipped = (lon, lat, r = 3) => {   // the highest node of the shipped grid within r km (as the page decodes it)
    const [x, y] = fwd(lon, lat); let best = -1e9;
    for (const k of ['iran', 'region']) {
      const G = grids[k], { nx, h } = G.g;
      for (let j = Math.floor((y - r - G.y0) / G.step); j <= Math.ceil((y + r - G.y0) / G.step); j++) for (let i = Math.floor((x - r - G.x0) / G.step); i <= Math.ceil((x + r - G.x0) / G.step); i++) {
        if (i < 0 || j < 0 || i >= nx || j >= G.g.ny) continue; const v = h[j * nx + i]; if (Number.isNaN(v)) continue;
        if (k === 'region' && grids.iran.g.h[0] !== undefined && !Number.isNaN(gridNode(grids.iran, x, y))) continue;
        best = Math.max(best, Math.round(v / G.q) * G.q);
      }
      if (best > -1e9) return best;
    }
    return best;
  };
  const gridNode = (G, x, y) => { const i = Math.round((x - G.x0) / G.step), j = Math.round((y - G.y0) / G.step); return i < 0 || j < 0 || i >= G.g.nx || j >= G.g.ny ? NaN : G.g.h[j * G.g.nx + i]; };
  const inIran = (lo, la) => inBox(lo, la, IRAN_BOX);
  say('\nHeights (m): published · ETOPO 2022 cell (15" in Iran, 60" outside) · on the page\'s grid · grid minus published');
  const peaks = [
    ['Damavand', 52.1092, 35.9553, 5609, 'Wikipedia (Iranian survey)'], ['Alam-Kuh', 50.9806, 36.3794, 4805, 'Peaklist (Wikipedia: 4,850)'],
    ['Sabalan', 47.8222, 38.2667, 4811, 'Wikipedia'], ['Dena (Qash-Mastan)', 51.4364, 30.9472, 4409, 'Wikipedia'],
    ['Taftan', 61.1292, 28.6, 3941, 'Wikipedia'], ['Zard-Kuh (Kolonchin)', 50.0597, 32.3667, 4221, 'Wikipedia'],
    ["Jabal an-Nabi Shu'ayb (Yemen)", 43.9775, 15.2794, 3666, 'Wikipedia'], ['Noshaq (Afghanistan)', 71.8278, 36.4333, 7492, 'Wikipedia'],
  ];
  for (const [nm, lo, la, pub, src] of peaks) {
    const [v, plo, pla] = peak(inIran(lo, la) ? E15 : E60, lo, la, 0.08), sh = shipped(plo, pla);
    say(`  ${nm.padEnd(30)} ${String(pub).padStart(5)} · ${v.toFixed(0).padStart(5)} · ${String(sh).padStart(5)} · ${(sh - pub > 0 ? '+' : '') + (sh - pub)} (${(100 * (sh - pub) / pub).toFixed(1)} %)  [${src}]`);
  }
  // the Lut's lowest ground: the lowest 15" cell in its basin
  let lo = [1e9]; for (let la = 29; la <= 32; la += 1 / 240) for (let ln = 57.3; ln <= 59.8; ln += 1 / 240) { const v = sample(E15, ln, la); if (v < lo[0]) lo = [v, ln, la]; }
  say(`  ${'Lut, lowest ground'.padEnd(30)}  56-110 · ${lo[0].toFixed(0).padStart(5)} at ${lo[2].toFixed(2)} N ${lo[1].toFixed(2)} E · ${Math.round(heightAt(...fwd(lo[1], lo[2])))}  [sources differ: 56 m (Iranian tourism), 108-110 m (Wikipedia)]`);
  for (const [nm, ln, la, pub, src] of [['Tehran (centre)', 51.389, 35.6892, 1190, 'Wikipedia (900-1,830 across the city)'], ['Isfahan', 51.668, 32.6546, 1574, 'Wikipedia']]) {
    const v = sample(E15, ln, la); say(`  ${nm.padEnd(30)} ${String(pub).padStart(5)} · ${v.toFixed(0).padStart(5)} · ${Math.round(heightAt(...fwd(ln, la)))}  [${src}]`);
  }
  let deep = 1e9; for (let la = 36.6; la < 46.5; la += 0.05) for (let ln = 47; ln < 54.5; ln += 0.05) deep = Math.min(deep, sample(inIran(ln, la) ? E15 : E60, ln, la));
  say(`  ${'Caspian Sea surface'.padEnd(30)}   -28 · ETOPO has the bed (deepest ${deep.toFixed(0)} m) · drawn at -28 inside its Natural Earth outline`);
  say(`  ${'Dead Sea surface'.padEnd(30)}  -430 · ${sample(E60, 35.5, 31.5).toFixed(0)} (60" cell mid-lake) · drawn at -430 inside its outline  [about -430 in 2016, falling ~1 m a year]`);
  say('\nDistances (km): true (Vincenty, WGS 84 ellipsoid) · straight line on the map · difference');
  const C = { Tehran: [51.389, 35.6892], Mashhad: [59.6067, 36.2972], Isfahan: [51.668, 32.6546], Tabriz: [46.2919, 38.08], Zahedan: [60.8629, 29.4963], Baghdad: [44.3661, 33.3152], Riyadh: [46.6753, 24.7136], Kabul: [69.2075, 34.5553], "Sana'a": [44.191, 15.3694] };
  for (const [a, b] of [['Tehran', 'Mashhad'], ['Tehran', 'Isfahan'], ['Tabriz', 'Zahedan'], ['Baghdad', 'Riyadh'], ['Kabul', "Sana'a"]]) {
    const t = vincenty(...C[a], ...C[b]), [x1, y1] = fwd(...C[a]), [x2, y2] = fwd(...C[b]), m = Math.hypot(x2 - x1, y2 - y1);
    say(`  ${(a + ' - ' + b).padEnd(20)} ${t.toFixed(0).padStart(5)} · ${m.toFixed(0).padStart(5)} · ${(m - t >= 0 ? '+' : '') + (m - t).toFixed(1)} (${(100 * (m - t) / t).toFixed(2)} %)`);
  }
}
export { vincenty, heightAt, encode as encodeHeights };
