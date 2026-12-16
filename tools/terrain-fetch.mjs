// Downloads what the 3D map is made from into a cache outside the repo (TERRAIN_CACHE, default <tmp>/iran-terrain):
//   ETOPO 2022 (NOAA NCEI, CC0 1.0 / public domain): surface elevation and sea depth in metres (EGM2008 heights), from
//   NOAA's own GeoTIFFs: the 15 arc-second tiles over Iran and the 60 arc-second global grid for the region. The files are
//   tiled (256 x 256, deflate, floating-point predictor), so only the tiles needed are fetched, with HTTP range requests;
//   Natural Earth 1:10m (public domain): ocean, lakes, rivers, country borders.
// Used by tools/make-terrain.mjs; can run alone:  node tools/terrain-fetch.mjs
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const CACHE = process.env.TERRAIN_CACHE || join(tmpdir(), 'iran-terrain');
const GTIF = 'https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data';
const NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson';
mkdirSync(CACHE, { recursive: true });
// what is fetched (lon/lat): Iran at 15", the region at 60" (a margin beyond what is drawn)
export const IRAN_BOX = [41.7, 24.3, 65.8, 40.9], REGION_BOX = [21, 8, 86, 50];

async function get(url, range, tries = 6) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, range ? { headers: { Range: `bytes=${range[0]}-${range[1]}` } } : {});
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      const b = Buffer.from(await r.arrayBuffer());
      if (range && b.length !== range[1] - range[0] + 1) throw new Error(`short read ${b.length}`);
      return b;
    } catch (e) { if (i >= tries) throw e; await new Promise((r) => setTimeout(r, 1500 * i)); }
  }
}
async function pool(jobs, n) { let k = 0; await Promise.all(Array.from({ length: n }, async () => { while (k < jobs.length) await jobs[k++](); })); }

// a classic little-endian TIFF's first directory: size, tiles and where they are
async function tiffInfo(url) {
  const h = await get(url, [0, 131071]);
  if (h.toString('latin1', 0, 4) !== 'II*\0') throw new Error('not a little-endian TIFF: ' + url);
  const at = h.readUInt32LE(4), n = h.readUInt16LE(at), T = {};
  const SZ = { 3: 2, 4: 4, 12: 8, 2: 1, 16: 8 };
  for (let i = 0; i < n; i++) {
    const e = at + 2 + i * 12, tag = h.readUInt16LE(e), type = h.readUInt16LE(e + 2), cnt = h.readUInt32LE(e + 4);
    const sz = SZ[type] * cnt, off = sz <= 4 ? e + 8 : h.readUInt32LE(e + 8);
    if (off + sz > h.length) throw new Error('directory beyond the first 128 KB');
    const rd = (j) => (type === 3 ? h.readUInt16LE(off + j * 2) : type === 4 ? h.readUInt32LE(off + j * 4) : type === 12 ? h.readDoubleLE(off + j * 8) : 0);
    T[tag] = cnt === 1 ? rd(0) : Array.from({ length: cnt }, (_, j) => rd(j));
  }
  if (T[259] !== 8 || T[258] !== 32 || T[339] !== 3) throw new Error('expected deflate float32 tiles');
  return { W: T[256], H: T[257], tw: T[322], th: T[323], off: T[324], len: T[325], pred: T[317] };
}
// one 256 x 256 tile: inflate, undo the floating-point predictor (byte planes, differenced along each row)
function decodeTile(buf, tw, th, pred) {
  const raw = inflateSync(buf), out = new Float32Array(tw * th), dv = new DataView(out.buffer), rb = tw * 4;
  for (let y = 0; y < th; y++) {
    const row = raw.subarray(y * rb, (y + 1) * rb);
    if (pred === 3) {
      for (let i = 1; i < rb; i++) row[i] = (row[i] + row[i - 1]) & 255;
      for (let x = 0; x < tw; x++) dv.setUint32((y * tw + x) * 4, (row[x] << 24 | row[tw + x] << 16 | row[2 * tw + x] << 8 | row[3 * tw + x]) >>> 0, true);
    } else for (let x = 0; x < tw; x++) out[y * tw + x] = row.readFloatLE(x * 4);
  }
  return out;
}
// rows [r0, r1] and columns [c0, c1] of a GeoTIFF (row 0 is the north edge), as a Float32Array, rows north to south
async function tiffBlock(url, r0, r1, c0, c1) {
  const I = await tiffInfo(url), w = c1 - c0 + 1, h = r1 - r0 + 1, z = new Float32Array(w * h), across = Math.ceil(I.W / I.tw);
  const jobs = [];
  for (let ty = Math.floor(r0 / I.th); ty <= Math.floor(r1 / I.th); ty++) for (let tx = Math.floor(c0 / I.tw); tx <= Math.floor(c1 / I.tw); tx++) {
    jobs.push(async () => {
      const k = ty * across + tx, t = decodeTile(await get(url, [I.off[k], I.off[k] + I.len[k] - 1]), I.tw, I.th, I.pred);
      for (let y = 0; y < I.th; y++) {
        const R = ty * I.th + y; if (R < r0 || R > r1) continue;
        for (let x = 0; x < I.tw; x++) { const Cc = tx * I.tw + x; if (Cc >= c0 && Cc <= c1) z[(R - r0) * w + (Cc - c0)] = t[y * I.tw + x]; }
      }
      process.stdout.write('.');
    });
  }
  await pool(jobs, 8);
  return z;
}
/** ETOPO 2022 surface heights over [lonW, latS, lonE, latN] at 15" (res 15) or 60" (res 60): { z, w, h, lon0, lat0, step },
 *  rows south to north; lon0/lat0 the first cell's centre */
export async function etopo(box, res) {
  const per = 3600 / res, step = 1 / per, [W, S, E, Nn] = box;
  const ci = (lon) => Math.round((lon + 180) * per - 0.5), ri = (lat) => Math.round((lat + 90) * per - 0.5);   // cell centres at (k + 0.5) / per
  const c0 = ci(W), c1 = ci(E), r0 = ri(S), r1 = ri(Nn), w = c1 - c0 + 1, h = r1 - r0 + 1;
  const key = join(CACHE, `etopo${res}_${box.join('_')}.f32`);
  const z = existsSync(key) ? new Float32Array(readFileSync(key).buffer.slice(0)) : new Float32Array(w * h);
  if (!existsSync(key)) {
    // put a north-up block (global rows/cols of the file) into z, whose rows run south to north
    const put = (blk, bw, gr0, gr1, gc0) => { for (let R = gr0; R <= gr1; R++) z.set(blk.subarray((R - gr0) * bw, (R - gr0 + 1) * bw), (R - r0) * w + (gc0 - c0)); };
    if (res === 60) {
      // the global file: row 0 is 90 N
      const N = 10800, blk = await tiffBlock(`${GTIF}/60s/60s_surface_elev_gtif/ETOPO_2022_v1_60s_N90W180_surface.tif`, N - 1 - r1, N - 1 - r0, c0, c1);
      for (let R = r0; R <= r1; R++) z.set(blk.subarray((N - 1 - R - (N - 1 - r1)) * w, (N - 1 - R - (N - 1 - r1) + 1) * w), (R - r0) * w);
    } else {
      // 15" tiles are 15 x 15 degrees, 3600 x 3600 cells, named by their north-west corner
      for (let tl = Math.floor(S / 15) * 15; tl < Nn; tl += 15) for (let tw = Math.floor(W / 15) * 15; tw < E; tw += 15) {
        const nm = `ETOPO_2022_v1_15s_${tl + 15 >= 0 ? 'N' : 'S'}${String(Math.abs(tl + 15)).padStart(2, '0')}${tw >= 0 ? 'E' : 'W'}${String(Math.abs(tw)).padStart(3, '0')}_surface`;
        const gc0 = Math.round((tw + 180) * per), gr0 = Math.round((tl + 90) * per);   // the tile's first column / southmost row, global
        const a0 = Math.max(c0, gc0), a1 = Math.min(c1, gc0 + 3599), b0 = Math.max(r0, gr0), b1 = Math.min(r1, gr0 + 3599);
        if (a0 > a1 || b0 > b1) continue;
        process.stdout.write(`\n${nm} `);
        // in the file, row 0 is the tile's north edge (global row gr0 + 3599)
        const tk = join(CACHE, `${nm}_${b0}_${b1}_${a0}_${a1}.f32`);   // each tile's part kept, so a stopped download resumes
        const blk = existsSync(tk) ? new Float32Array(readFileSync(tk).buffer.slice(0)) : await tiffBlock(`${GTIF}/15s/15s_surface_elev_gtif/${nm}.tif`, gr0 + 3599 - b1, gr0 + 3599 - b0, a0 - gc0, a1 - gc0), bw = a1 - a0 + 1;
        if (!existsSync(tk)) writeFileSync(tk, Buffer.from(blk.buffer));
        for (let R = b0; R <= b1; R++) z.set(blk.subarray((b1 - R) * bw, (b1 - R + 1) * bw), (R - r0) * w + (a0 - c0));
      }
    }
    writeFileSync(key, Buffer.from(z.buffer)); process.stdout.write('\n');
  }
  return { z, w, h, lon0: (c0 + 0.5) / per - 180, lat0: (r0 + 0.5) / per - 90, step };
}
/** bilinear height at lon, lat from an etopo() block */
export function sample(g, lon, lat) {
  const fx = (lon - g.lon0) / g.step, fy = (lat - g.lat0) / g.step;
  const x0 = Math.max(0, Math.min(g.w - 2, Math.floor(fx))), y0 = Math.max(0, Math.min(g.h - 2, Math.floor(fy)));
  const tx = Math.min(1, Math.max(0, fx - x0)), ty = Math.min(1, Math.max(0, fy - y0)), i = y0 * g.w + x0, z = g.z;
  return (z[i] * (1 - tx) + z[i + 1] * tx) * (1 - ty) + (z[i + g.w] * (1 - tx) + z[i + g.w + 1] * tx) * ty;
}
/** the highest cell of an etopo() block within r degrees of lon, lat: [height, lon, lat] */
export function peak(g, lon, lat, r = 0.06) {
  let best = [-1e9, 0, 0];
  const x0 = Math.floor((lon - r - g.lon0) / g.step), x1 = Math.ceil((lon + r - g.lon0) / g.step), y0 = Math.floor((lat - r - g.lat0) / g.step), y1 = Math.ceil((lat + r - g.lat0) / g.step);
  for (let y = Math.max(0, y0); y <= Math.min(g.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(g.w - 1, x1); x++) {
    const v = g.z[y * g.w + x]; if (v > best[0]) best = [v, g.lon0 + x * g.step, g.lat0 + y * g.step];
  }
  return best;
}
/** a Natural Earth 1:10m layer as GeoJSON */
export async function naturalEarth(name) {
  const f = join(CACHE, name + '.geojson');
  if (!existsSync(f)) writeFileSync(f, await get(`${NE}/${name}.geojson`));
  return JSON.parse(readFileSync(f, 'utf8'));
}
if (import.meta.url === `file://${process.argv[1]}`) {
  for (const n of ['ne_10m_ocean', 'ne_10m_lakes', 'ne_10m_rivers_lake_centerlines', 'ne_10m_admin_0_countries', 'ne_10m_admin_0_boundary_lines_land']) await naturalEarth(n);
  await etopo(REGION_BOX, 60); await etopo(IRAN_BOX, 15);
  console.log('cache:', CACHE);
}
