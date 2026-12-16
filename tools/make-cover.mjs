// Makes the 3D map's ground cover (site/terrain/cover-*.bin, cover.json): what the land is made of and what grows on it,
// and how green or clear the water is, as classes and numbers per cell. The page draws the colours and textures from
// these in code (src/map/terrain3d.js); no picture is shipped. Sources (all public domain, see tools/cover-fetch.mjs):
// MODIS land cover, NDVI, snow and chlorophyll (NASA), USGS geologic maps of Iran and Arabia, Natural Earth lakes, and
// the heights already made by tools/make-terrain.mjs.
//   node tools/make-cover.mjs        (after make-terrain; downloads what is missing)
// Out, per grid (iran: 1 km over Iran's fine rectangle; region: 4 km), bytes per cell, stored as planes:
//   0 class (CLASSES below), 1 vegetation (NDVI 0..1 → 0..240 in steps of 16; at sea, carried over from the nearest land
//   so the coast does not blur), 2 snow (share of the year the ground is white, 0..240 in steps of 24) on land / lake
//   number on inland water, 3 inland water (share of the cell, 0..240 in steps of 24); the region grid has a fifth:
//   4 the sea's chlorophyll (log10 mg/m³ −1.6..1.6 → 0..240 in steps of 2; on land, carried over from the nearest sea).
//   Also coarse.bin: the region's heights every 8 km (the first thing the page draws, while the rest loads).
// Each plane: minus the LOCO-I prediction from its left, upper and upper-left neighbours, modulo 256, raw deflate.
import { readFileSync, writeFileSync } from 'node:fs';
import { encodeHeights } from './make-terrain.mjs';
import { inflateRawSync, deflateRawSync } from 'node:zlib';
import { gibs, geology } from './cover-fetch.mjs';
import { inv, fwd } from '../src/map/albers.js';
import { IRAN_BOX, REGION_BOX } from './terrain-fetch.mjs';

const OUT = new URL('../site/terrain/', import.meta.url).pathname;
const V = JSON.parse(readFileSync(OUT + 'vectors.json', 'utf8'));
export const COVER = {
  region: { x0: -2440, y0: -1940, step: +(process.env.CRSTEP || 4), x1: 2840, y1: 2060 },
  iran: { x0: -1000, y0: -590, step: +(process.env.CISTEP || 1), x1: 1040, y1: 1230 },
};
for (const G of Object.values(COVER)) { G.nx = Math.round((G.x1 - G.x0) / G.step) + 1; G.ny = Math.round((G.y1 - G.y0) / G.step) + 1; }

// the classes: the page has a colour and texture for each (the order matters: it is the byte stored)
export const CLASSES = [
  'sea', 'forest-broad', 'forest-needle', 'woodland', 'shrub', 'grass', 'wetland', 'mangrove', 'crop', 'mosaic', 'urban', 'ice',
  'lake', 'playa', 'kavir', 'salt-dome', 'sand-pale', 'sand-orange', 'limestone', 'marl-red', 'marl-grey', 'volcanic-old',
  'volcanic-young', 'basement', 'ophiolite', 'intrusive', 'alluvium', 'lut', 'rock', 'plateau', 'reed', 'palm',
];
const C = Object.fromEntries(CLASSES.map((c, i) => [c, i]));
const say = (s) => { console.log(s); log.push(s); }, log = [];

// ------------------------------------------------------------------ heights (the shipped grids, as the page reads them)
function loadBin(name) {
  const g = V.grids[name], b = inflateRawSync(readFileSync(OUT + name + '.bin')), n = g.nx * g.ny, v = new Int32Array(n), h = new Float32Array(n);
  let o = 0;
  for (let k = 0; k < n; k++) {
    const i = k % g.nx, j = (k - i) / g.nx, a = i ? v[k - 1] : j ? v[k - g.nx] : 0, bb = j ? v[k - g.nx] : a, c = i && j ? v[k - g.nx - 1] : bb;
    const p = c >= Math.max(a, bb) ? Math.min(a, bb) : c <= Math.min(a, bb) ? Math.max(a, bb) : a + bb - c;
    let z = b[o++]; if (z === 255) { z = b[o] | (b[o + 1] << 8) | (b[o + 2] << 16); o += 3; }
    v[k] = p + (z & 1 ? -(z + 1) / 2 : z / 2); h[k] = v[k] === -30000 ? NaN : v[k] * g.q;
  }
  return { ...g, h };
}
const HR = loadBin('region'), HI = loadBin('iran');
const node = (g, x, y) => { const i = Math.round((x - g.x0) / g.step), j = Math.round((y - g.y0) / g.step); return i < 0 || j < 0 || i >= g.nx || j >= g.ny ? NaN : g.h[j * g.nx + i]; };
const heightAt = (x, y) => { const v = node(HI, x, y); return Number.isNaN(v) ? node(HR, x, y) : v; };

// ------------------------------------------------------------------ polygons onto a grid (cell centres, even-odd)
function fill(G, out, rings, val) {
  let y0 = Infinity, y1 = -Infinity;
  for (const r of rings) for (const p of r) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const j0 = Math.max(0, Math.ceil((y0 - G.y0) / G.step)), j1 = Math.min(G.ny - 1, Math.floor((y1 - G.y0) / G.step));
  const xs = [];
  for (let j = j0; j <= j1; j++) {
    const y = G.y0 + j * G.step; xs.length = 0;
    for (const r of rings) for (let a = 0, b = r.length - 1; a < r.length; b = a++) {
      const [xa, ya] = r[a], [xb, yb] = r[b];
      if ((ya > y) !== (yb > y)) xs.push(xa + ((y - ya) * (xb - xa)) / (yb - ya));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const i0 = Math.max(0, Math.ceil((xs[k] - G.x0) / G.step)), i1 = Math.min(G.nx - 1, Math.floor((xs[k + 1] - G.x0) / G.step));
      for (let i = i0; i <= i1; i++) out[j * G.nx + i] = typeof val === 'function' ? val(out[j * G.nx + i]) : val;
    }
  }
}
const unpack = (d) => { const o = []; let x = 0, y = 0; for (let i = 0; i < d.length; i += 2) { x += d[i] / 10; y += d[i + 1] / 10; o.push([x, y]); } return o; };

// ------------------------------------------------------------------ rock: the USGS units → classes
const GEOCLASS = (u, lon, lat, iran) => {
  if (!u) return -1;
  if (u === 'Salt') return C['salt-dome'];
  if (u === 'Qsk') return lon > 51.3 && lon < 56.8 && lat > 33.4 && lat < 35.8 ? C.kavir : C.playa;
  if (u === 'Qe') return iran || lat > 31 ? C['sand-pale'] : C['sand-orange'];
  if (/^(Qv|QTv)$/.test(u)) return C['volcanic-young'];
  if (/^(Tv|Czv|Mzv|CzvMzv|CzMzv|Kv|TKv|Pzv|MzPzv|pCmv|ae|be|ie|vs|MzCzv)$/.test(u)) return C['volcanic-old'];
  if (/^(To|Mzo|io|Io)$/.test(u)) return C.ophiolite;
  if (/^(Qi|Ti|Czi|CzMzi|Mzi|MzPzi|pCmi|ai|bi|ii|acid|basic|inter|TKi|MzCzi)$/.test(u)) return C.intrusive;
  if (/^(Q|Qf|QT|H2O|H20)$/.test(u)) return C.alluvium;
  // Makran's young marls and flysch: grey badlands
  if (iran && lat < 27.7 && lon > 57.3 && /^(N|QN|Pg|T|TK)$/.test(u)) return C['marl-grey'];
  if (/^(N|QN)$/.test(u)) return iran ? C['marl-red'] : C.plateau;
  if (/^(pC|pCm|PzpC|PzpCm|CmpCm|MzPz|Pz|OCm|DSO)$/.test(u) && !iran) return C.basement;
  if (/^(pC|pCm|PzpCm|CmpCm)$/.test(u)) return C.basement;
  // the Zagros and Alborz carbonates (grey-white); Arabia's and Mesopotamia's sedimentary plateaus (buff)
  if (iran) return C.limestone;
  return /^(K|J|KJ|JTr|Tr|P|TrP|Cm|D|C|O|S|SO|CD|PC)$/.test(u) && lon > 45 && lat > 29 ? C.limestone : C.plateau;
};

// ------------------------------------------------------------------ lakes: which inland water is which (lake number)
// Colours are chosen in the page (terrain3d.js, LAKE_COLOURS) from photos and reports, logged in PROGRESS.log.
export const LAKES = [
  // [name, lon0, lat0, lon1, lat1]  (boxes; the first that holds a water cell names it)
  ['urmia-north', 45.0, 37.75, 46.0, 38.35], ['urmia-south', 45.0, 37.0, 46.0, 37.75], ['namak', 51.6, 34.55, 52.3, 35.0],
  ['maharlou', 52.65, 29.35, 52.95, 29.6], ['bakhtegan', 53.4, 29.2, 54.4, 30.25], ['gavkhuni', 52.7, 32.0, 53.2, 32.35],
  ['hamun', 60.6, 30.4, 61.9, 31.6], ['van', 42.2, 38.2, 43.7, 39.1], ['sevan', 44.9, 40.0, 45.7, 40.7],
  ['deadsea-north', 35.35, 31.45, 35.65, 31.85], ['deadsea-south', 35.3, 30.9, 35.6, 31.45], ['aral', 58.0, 43.5, 62.0, 47.0],
  ['karabogaz', 52.4, 40.6, 54.2, 42.3], ['tuz', 32.9, 38.4, 33.8, 39.2], ['hammar', 46.0, 30.3, 47.8, 31.3],
  ['jazmurian', 58.4, 27.1, 59.4, 27.7], ['parishan', 51.7, 29.45, 51.85, 29.55], ['sarygamysh', 56.8, 41.5, 57.9, 42.3],
  ['hawizeh', 47.3, 31.0, 48.05, 32.0],   // the Hawizeh marsh (Hoor al-Azim): reeds and open water, as the Hammar
];
const lakeOf = (lon, lat) => { for (let i = 0; i < LAKES.length; i++) { const [, a, b, c, d] = LAKES[i]; if (lon >= a && lon <= c && lat >= b && lat <= d) return i + 1; } return 0; };

// ------------------------------------------------------------------ main
const t0 = Date.now();
const LC = 'MODIS_Combined_L3_IGBP_Land_Cover_Type_Annual', LCM = 'MODIS_IGBP_Land_Cover_Type';
const NDVI = 'MODIS_Terra_L3_NDVI_Monthly', NDVIM = 'MODIS_L3_NDVI';
const SNOW = 'MODIS_Terra_L3_Snow_Cover_Monthly_Average_Pct', SNOWM = 'MODIS_NDSI_Snow_Cover';
const CHL = 'MODIS_Aqua_L2_Chlorophyll_A', CHLM = 'MODIS_Chlorophyll';
const months = (y, list) => list.map((m) => `${y}-${String(m).padStart(2, '0')}-01`);
const NDVI_T = months(2025, [3, 5, 7, 9]), SNOW_T = months(2025, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
const CHL_T = []; for (let m = 1; m <= 12; m++) for (const d of [3, 17]) CHL_T.push(`2025-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
say(`Sources: land cover ${LC} 2024-01-01; NDVI ${NDVI} ${NDVI_T.join(', ')}; snow ${SNOW} each month of 2025; chlorophyll ${CHL} on ${CHL_T.length} days of 2025; USGS geo2cg, geo2bg.`);

process.stdout.write('land cover'); const lcI = await gibs(LC, LCM, '2024-01-01', IRAN_BOX, 0.005), lcR = await gibs(LC, LCM, '2024-01-01', REGION_BOX, 0.02);
process.stdout.write('\nNDVI'); const ndI = [], ndR = []; for (const t of NDVI_T) { ndI.push(await gibs(NDVI, NDVIM, t, IRAN_BOX, 0.01)); ndR.push(await gibs(NDVI, NDVIM, t, REGION_BOX, 0.04)); }
process.stdout.write('\nsnow'); const snI = [], snR = []; for (const t of SNOW_T) { snI.push(await gibs(SNOW, SNOWM, t, IRAN_BOX, 0.02)); snR.push(await gibs(SNOW, SNOWM, t, REGION_BOX, 0.05)); }
process.stdout.write('\nchlorophyll'); const ch = []; for (const t of CHL_T) ch.push(await gibs(CHL, CHLM, t, REGION_BOX, 0.04));
process.stdout.write('\ngeology\n');
const geo = { iran: await geology('geo2cg'), arabia: await geology('geo2bg') };

const at = (g, lon, lat) => { const i = Math.round((lon - g.lon0) / g.step), j = Math.round((lat - g.lat0) / g.step); return i < 0 || j < 0 || i >= g.w || j >= g.h ? NaN : g.z[j * g.w + i]; };
const inB = (b, lon, lat) => lon > b[0] && lon < b[2] && lat > b[1] && lat < b[3];

function make(name) {
  const G = COVER[name], n = G.nx * G.ny, fine = name === 'iran';
  // the sea (Natural Earth, as the page draws it) and the lakes' outlines
  const sea = new Uint8Array(n); fill(G, sea, V.ocean.map(unpack), (v) => v ^ 1);
  const neLake = new Uint8Array(n); for (const l of V.lakes) fill(G, neLake, l.rings.map(unpack), 1);
  // rock: geology polygons, projected
  const rock = new Int16Array(n).fill(-1);
  for (const [k, list] of [['arabia', geo.arabia], ['iran', geo.iran]]) for (const f of list) {
    if (!f.glg || /^(Sea|SEA|U)$/.test(f.glg)) continue;
    const rings = f.rings.map((r) => r.map(([lo, la]) => fwd(lo, la)));
    const [lo, la] = f.rings[0][0], cls = GEOCLASS(f.glg, lo, la, k === 'iran');
    if (cls >= 0) fill(G, rock, rings, cls);
  }
  const cls = new Uint8Array(n), veg = new Uint8Array(n), snow = new Uint8Array(n), wet = new Uint8Array(n);
  const lcG = fine ? lcI : lcR, ndG = fine ? ndI : ndR, snG = fine ? snI : snR;
  const S = fine ? 3 : 4, cnt = new Float32Array(18);
  const chl = new Float32Array(n).fill(NaN), chlB = new Uint8Array(n);
  for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) {
    const k = j * G.nx + i, x = G.x0 + i * G.step, y = G.y0 + j * G.step, [lon, lat] = inv(x, y);
    const useI = fine || inB(IRAN_BOX, lon, lat);
    // land cover: the commonest class among S x S points in the cell; inland water's share
    cnt.fill(0); let nv = 0;
    for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) {
      const [lo, la] = inv(x + ((a + 0.5) / S - 0.5) * G.step, y + ((b + 0.5) / S - 0.5) * G.step);
      const v = at(useI && inB(IRAN_BOX, lo, la) ? lcI : lcG, lo, la); if (!Number.isNaN(v) && v >= 0 && v <= 17) { cnt[Math.round(v)]++; nv++; }
    }
    let lc = 16, best = -1; for (let c = 1; c <= 17; c++) if (cnt[c] > best) { best = cnt[c]; lc = c; }
    const wfrac = nv ? cnt[17] / nv : 0;
    if (sea[k]) {
      cls[k] = C.sea;
      let s = 0, m = 0; for (const g of ch) { const v = at(g, lon, lat); if (v > 0) { s += Math.log10(v); m++; } }
      if (m) chl[k] = s / m;
      continue;
    }
    // vegetation: the mean NDVI of the months; snow: the year's mean cover
    let s = 0, m = 0; for (const g of ndG) { const v = at(useI && inB(IRAN_BOX, lon, lat) ? g : g, lon, lat); if (!Number.isNaN(v)) { s += v; m++; } }
    const nd = m ? s / m : 0;
    s = 0; m = 0; for (const g of snG) { const v = at(g, lon, lat); if (!Number.isNaN(v) && v <= 100) { s += v; m++; } }
    const sn = m ? s / m / 100 : 0;
    const h = heightAt(x, y);
    veg[k] = Math.round(Math.max(0, Math.min(1, nd)) * 15) * 16;
    wet[k] = Math.round(wfrac * 10) * 24;
    const r = rock[k];
    let c;
    if (lc === 17 || wfrac >= 0.5) { c = C.lake; snow[k] = lakeOf(lon, lat); }
    else if (neLake[k]) c = r === C.kavir ? C.kavir : C.playa;   // a lake's outline, dry this year: its bed
    // the Hamun's bed: the basin floor below 476 m, on both sides of the border (the geologic map stops at it)
    else if (lon > 60.9 && lon < 62.0 && lat > 30.4 && lat < 31.9 && h <= 476) c = C.playa;
    else if (lc === 15) c = C.ice;
    else if (lc === 13) c = C.urban;
    else if (lc >= 1 && lc <= 5) c = lat < 28.5 && lon > 48 && h < 8 ? C.mangrove : lc === 1 || lc === 3 ? C['forest-needle'] : C['forest-broad'];
    else if (lc === 11) c = lat < 28.5 && lon > 48 && h < 6 && nd > 0.15 ? C.mangrove : (lat > 29.5 && lat < 32 && lon > 45.5 && lon < 48.5 ? C.reed : C.wetland);
    else if (lc === 12) c = h < 120 && lat < 31.5 && lat > 26 && lon > 47 && lon < 58 && nd > 0.25 ? C.palm : C.crop;
    else if (lc === 14) c = C.mosaic;
    else if (lc === 8 || lc === 9) c = C.woodland;
    else if (r >= 0) c = r;
    // no geologic map here: rock where it is steep or high, alluvium on the flats
    else c = lc === 6 ? C.shrub : lc === 10 && nd > 0.3 ? C.grass : h > 1500 ? C.rock : C.alluvium;
    // the Lut's own sand: its sand sea red-brown (the rest of the basin keeps the classes its maps give)
    if (lon > 57.6 && lon < 59.6 && lat > 28.9 && lat < 31.6 && c === C['sand-pale']) c = C.lut;
    if (c !== C.lake) snow[k] = Math.round(Math.min(1, sn) * 10) * 24;
    cls[k] = c;
  }
  // the sea's chlorophyll: gaps (no clear day) filled from round about, then smoothed (no rings, no bands)
  { let miss = 0; for (let k = 0; k < n; k++) if (sea[k] && Number.isNaN(chl[k])) miss++;
    const tmp = new Float32Array(n);
    for (let it = 0; it < 400 && miss; it++) {
      miss = 0; tmp.set(chl);
      for (let j = 1; j < G.ny - 1; j++) for (let i = 1; i < G.nx - 1; i++) {
        const k = j * G.nx + i; if (!sea[k] || !Number.isNaN(chl[k])) continue;
        let s = 0, m = 0; for (const d of [-1, 1, -G.nx, G.nx]) if (!Number.isNaN(chl[k + d])) { s += chl[k + d]; m++; }
        if (m) tmp[k] = s / m; else miss++;
      }
      chl.set(tmp);
    }
    const R = Math.max(1, Math.round(16 / G.step));   // ~16 km box blur, three times (near Gaussian)
    for (let pass = 0; pass < 3; pass++) for (const dir of [1, G.nx]) {
      tmp.set(chl);
      for (let k = 0; k < n; k++) { if (!sea[k]) continue; let s = 0, m = 0; for (let d = -R; d <= R; d++) { const q = k + d * dir; if (q >= 0 && q < n && sea[q] && !Number.isNaN(tmp[q])) { s += tmp[q]; m++; } } if (m) chl[k] = s / m; }
    }
    for (let k = 0; k < n; k++) chlB[k] = sea[k] ? (Number.isNaN(chl[k]) ? 96 : Math.round(Math.max(0, Math.min(1, (chl[k] + 1.6) / 3.2)) * 120) * 2) : 0;
  }
  // carry each plane over the coast (vegetation onto the sea, chlorophyll onto the land), so filtering never mixes them
  const spread = (P, has) => {
    let front = []; const got = new Uint8Array(n); for (let k = 0; k < n; k++) if (has(k)) got[k] = 1;
    for (let k = 0; k < n; k++) if (got[k]) front.push(k);
    for (let it = 0; it < 12 && front.length; it++) {
      const next = [];
      for (const k of front) for (const d of [-1, 1, -G.nx, G.nx]) { const q = k + d; if (q < 0 || q >= n || got[q]) continue; P[q] = P[k]; got[q] = 2; next.push(q); }
      for (const q of next) got[q] = 1; front = next;
    }
  };
  spread(veg, (k) => !sea[k]); spread(chlB, (k) => !!sea[k]);
  // water MODIS sees on the coast itself (tidal flats, the sea's edge) is the sea's, not a lake: dry it, unless it is a named lake
  { const near = new Uint8Array(n); const R = Math.max(1, Math.round(3 / G.step));
    for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) if (sea[j * G.nx + i]) for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const ii = i + a, jj = j + b; if (ii >= 0 && jj >= 0 && ii < G.nx && jj < G.ny) near[jj * G.nx + ii] = 1; }
    for (let k = 0; k < n; k++) if (near[k] && !sea[k] && !(cls[k] === C.lake && snow[k] > 0)) { wet[k] = 0; if (cls[k] === C.lake) cls[k] = C.playa; } }
  // inland water MODIS sees that is no named lake: a patch touching a named lake is that lake's; a small loose patch
  // (a flooded field, a wet pan for a season) is dry ground like the cells round it; bigger ones stay reservoirs
  { const comp = new Int32Array(n).fill(-1), MIN = fine ? 9 : 2; let id = 0;
    for (let k0 = 0; k0 < n; k0++) {
      if (cls[k0] !== C.lake || snow[k0] || comp[k0] >= 0) continue;
      const list = [k0]; comp[k0] = id; let named = 0;
      for (let q = 0; q < list.length; q++) {
        const k = list[q], i = k % G.nx;
        for (const [d, ok] of [[-1, i > 0], [1, i < G.nx - 1], [-G.nx, k >= G.nx], [G.nx, k < n - G.nx], [-G.nx - 1, i > 0 && k >= G.nx], [-G.nx + 1, i < G.nx - 1 && k >= G.nx], [G.nx - 1, i > 0 && k < n - G.nx], [G.nx + 1, i < G.nx - 1 && k < n - G.nx]]) {
          if (!ok) continue; const m = k + d;
          if (cls[m] !== C.lake) continue;
          if (snow[m]) { named = snow[m]; continue; }
          if (comp[m] < 0) { comp[m] = id; list.push(m); }
        }
      }
      id++;
      if (named) { for (const k of list) snow[k] = named; continue; }
      if (list.length >= MIN) continue;
      for (const k of list) {
        const i = k % G.nx, cnt = {}; let best = C.alluvium, bn = 0;
        for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const ii = i + a, m = k + b * G.nx + a; if (ii < 0 || ii >= G.nx || m < 0 || m >= n || cls[m] === C.lake || cls[m] === C.sea) continue; cnt[cls[m]] = (cnt[cls[m]] || 0) + 1; if (cnt[cls[m]] > bn) { bn = cnt[cls[m]]; best = cls[m]; } }
        cls[k] = best; wet[k] = 0; snow[k] = 0;
      }
    }
  }
  // outside Iran's margin the fine grid is not drawn: store nothing there (compresses away)
  if (fine) for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) {
    const k = j * G.nx + i, x = G.x0 + i * G.step, y = G.y0 + j * G.step;
    let any = false; for (const [dx, dy] of [[0, 0], [-3, 0], [3, 0], [0, -3], [0, 3]]) if (!Number.isNaN(node(HI, x + dx, y + dy))) { any = true; break; }
    if (!any) cls[k] = veg[k] = snow[k] = wet[k] = 0;
  }
  // planes: LOCO-I residual mod 256, raw deflate
  const planes = fine ? [cls, veg, snow, wet] : [cls, veg, snow, wet, chlB], buf = Buffer.alloc(n * planes.length);
  planes.forEach((P, p) => {
    for (let k = 0; k < n; k++) {
      const i = k % G.nx, j = (k - i) / G.nx, a = i ? P[k - 1] : j ? P[k - G.nx] : 0, b = j ? P[k - G.nx] : a, c = i && j ? P[k - G.nx - 1] : b;
      const pr = c >= Math.max(a, b) ? Math.min(a, b) : c <= Math.min(a, b) ? Math.max(a, b) : a + b - c;
      buf[p * n + k] = (P[k] - pr) & 255;
    }
  });
  const z = deflateRawSync(buf, { level: 9, memLevel: 9 });
  writeFileSync(OUT + `cover-${name}.bin`, z);
  const hist = {}; for (let k = 0; k < n; k++) hist[CLASSES[cls[k]]] = (hist[CLASSES[cls[k]]] || 0) + 1;
  say(`cover-${name}: ${G.nx}x${G.ny} cells every ${G.step} km, ${(z.length / 1048576).toFixed(2)} MB; classes: ${Object.entries(hist).sort((a, b) => b[1] - a[1]).map(([c, v]) => `${c} ${(100 * v / n).toFixed(1)}%`).join(', ')}`);
  return { x0: G.x0, y0: G.y0, step: G.step, nx: G.nx, ny: G.ny, bytes: z.length, planes: planes.length };
}
// the first relief: the region every 8 km (mean of the 2 km nodes round each), 6 m steps
function coarse() {
  const S = 4, nx = Math.floor((HR.nx - 1) / S) + 1, ny = Math.floor((HR.ny - 1) / S) + 1, h = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let s = 0, m = 0;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const ii = i * S + a, jj = j * S + b; if (ii < 0 || jj < 0 || ii >= HR.nx || jj >= HR.ny) continue; const v = HR.h[jj * HR.nx + ii]; if (!Number.isNaN(v)) { s += v; m++; } }
    h[j * nx + i] = m ? s / m : 0;
  }
  const e = encodeHeights({ nx, ny, h }, 6);
  writeFileSync(OUT + 'coarse.bin', e.buf);
  say(`coarse: ${nx}x${ny} nodes every ${HR.step * S} km, 6 m steps, ${(e.buf.length / 1024).toFixed(0)} KB`);
  return { x0: HR.x0, y0: HR.y0, step: HR.step * S, nx, ny, q: 6, bytes: e.buf.length };
}

const grids = { region: make('region'), iran: make('iran'), coarse: coarse() };
writeFileSync(OUT + 'cover.json', JSON.stringify({ grids, classes: CLASSES, lakes: LAKES.map((l) => l[0]) }));
writeFileSync(OUT + 'cover-checks.txt', log.join('\n') + '\n');
console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
