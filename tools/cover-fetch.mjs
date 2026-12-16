// Downloads what the 3D map's natural colours are made from, into the same cache as the heights (tools/terrain-fetch.mjs).
// All of it is public domain (U.S. Government work); nothing here is a picture: every source is a grid of classes or
// numbers, read back from NASA's published colour tables, or vector polygons.
//   NASA GIBS (Global Imagery Browse Services, gibs.earthdata.nasa.gov; NASA data: no restrictions on use):
//     MODIS land cover type (MCD12Q1, IGBP classes, 500 m, yearly), MODIS Terra NDVI (monthly, 1 km), MODIS Terra snow
//     cover (monthly mean %, 2 km), MODIS Aqua chlorophyll-a (daily, 1 km; averaged here over many days).
//     The WMS returns each layer coloured by its published colour map (gibs.earthdata.nasa.gov/colormaps/v1.3/); each
//     colour is turned back into its class or value with that map, so what is kept is the data, not the image.
//   USGS World Energy Project geologic maps (public domain): Iran, geo2cg (Open-File Report 97-470-G, doi:10.5066/P93ZEPFY),
//     and the Arabian Peninsula with its neighbours, geo2bg (OFR 97-470-B, doi:10.5066/P9GI9NS4): polygons of rock age and type.
// Used by tools/make-cover.mjs; can run alone:  node tools/cover-fetch.mjs
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join } from 'node:path';
import { CACHE } from './terrain-fetch.mjs';

const GIBS = 'https://gibs.earthdata.nasa.gov';
const DIR = join(CACHE, 'cover'); mkdirSync(DIR, { recursive: true });

async function get(url, tries = 6) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(240000) });
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { if (i >= tries) throw e; await new Promise((r) => setTimeout(r, 3000 * i)); }
  }
}

// ------------------------------------------------------------------ PNG (8-bit RGB/RGBA/palette, not interlaced)
export function readPng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG: ' + buf.subarray(0, 120).toString());
  let o = 8, W = 0, H = 0, ct = 0, pal = null, trns = null; const idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), type = buf.toString('latin1', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { W = d.readUInt32BE(0); H = d.readUInt32BE(4); if (d[8] !== 8 || d[12]) throw new Error('PNG: 8-bit, non-interlaced only'); ct = d[9]; }
    else if (type === 'PLTE') pal = d; else if (type === 'tRNS') trns = d; else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break;
    o += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : ct === 3 ? 1 : ct === 4 ? 2 : 1, raw = inflateSync(Buffer.concat(idat)), rb = W * bpp;
  const px = Buffer.alloc(H * rb), rgba = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    const f = raw[y * (rb + 1)], src = raw.subarray(y * (rb + 1) + 1, (y + 1) * (rb + 1)), cur = px.subarray(y * rb, (y + 1) * rb), up = y ? px.subarray((y - 1) * rb, y * rb) : null;
    for (let i = 0; i < rb; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = up ? up[i] : 0, c = up && i >= bpp ? up[i - bpp] : 0;
      let v = src[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[i] = v & 255;
    }
  }
  for (let k = 0; k < W * H; k++) {
    if (ct === 6) { rgba[4 * k] = px[4 * k]; rgba[4 * k + 1] = px[4 * k + 1]; rgba[4 * k + 2] = px[4 * k + 2]; rgba[4 * k + 3] = px[4 * k + 3]; }
    else if (ct === 2) { rgba[4 * k] = px[3 * k]; rgba[4 * k + 1] = px[3 * k + 1]; rgba[4 * k + 2] = px[3 * k + 2]; rgba[4 * k + 3] = 255; }
    else if (ct === 3) { const i = px[k]; rgba[4 * k] = pal[3 * i]; rgba[4 * k + 1] = pal[3 * i + 1]; rgba[4 * k + 2] = pal[3 * i + 2]; rgba[4 * k + 3] = trns && i < trns.length ? trns[i] : 255; }
    else { rgba[4 * k] = rgba[4 * k + 1] = rgba[4 * k + 2] = px[k * bpp]; rgba[4 * k + 3] = ct === 4 ? px[k * 2 + 1] : 255; }
  }
  return { W, H, rgba };
}

// ------------------------------------------------------------------ GIBS colour maps: colour -> value
// each entry: its colour and the value it stands for (the middle of its range; NaN for no data / transparent)
async function colormap(name) {
  const f = join(DIR, name + '.xml');
  if (!existsSync(f)) writeFileSync(f, await get(`${GIBS}/colormaps/v1.3/${name}.xml`));
  const x = readFileSync(f, 'utf8'), map = new Map();
  for (const m of x.matchAll(/<ColorMapEntry ([^>]*)\/>/g)) {
    const a = Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]*)"/g)].map((q) => [q[1], q[2]]));
    let v = NaN;
    if (a.nodata !== 'true' && a.transparent !== 'true') {
      const s = a.value ?? a.sourceValue ?? '';
      const nums = s.replace(/INF/g, '').match(/-?\d+(\.\d+)?/g)?.map(Number) || [];
      // a range [a, b) stands for its middle; a list "0,17" (classes drawn alike) for its last class
      v = /^[[(]/.test(s) && nums.length >= 2 ? (nums[0] + nums[1]) / 2 : nums.length ? nums[nums.length - 1] : NaN;
      if (/\(-INF/.test(s)) v = nums[0]; if (/\+INF\)/.test(s)) v = nums[0];
    }
    const k = a.rgb.split(',').map(Number).reduce((s, c) => s * 256 + c, 0);
    if (!map.has(k) || Number.isNaN(map.get(k))) map.set(k, v);
  }
  return map;
}

/** a GIBS layer over box [lonW, latS, lonE, latN] at res degrees, as values (NaN: no data), rows south to north:
 *  { z, w, h, lon0, lat0, step } like terrain-fetch's etopo() */
export async function gibs(layer, cmap, time, box, res) {
  const [W, S, E, N] = box, w = Math.round((E - W) / res), h = Math.round((N - S) / res);
  const key = join(DIR, `${layer}_${time}_${box.join('_')}_${res}.f32`);
  if (existsSync(key)) return { z: new Float32Array(readFileSync(key).buffer.slice(0)), w, h, lon0: W + res / 2, lat0: S + res / 2, step: res };
  const cm = await colormap(cmap), keys = [...cm.keys()], z = new Float32Array(w * h).fill(NaN);
  const near = new Map();   // colours not in the table (edges of resampling): the nearest entry
  const valueOf = (r, g, b) => {
    const k = (r * 256 + g) * 256 + b; if (cm.has(k)) return cm.get(k); if (near.has(k)) return near.get(k);
    let best = Infinity, v = NaN; for (const q of keys) { const dr = (q >> 16) - r, dg = ((q >> 8) & 255) - g, db = (q & 255) - b, d = dr * dr + dg * dg + db * db; if (d < best) { best = d; v = cm.get(q); } }
    near.set(k, best < 300 ? v : NaN); return near.get(k);
  };
  const T = 2000;
  for (let ty = 0; ty < h; ty += T) for (let tx = 0; tx < w; tx += T) {
    const tw = Math.min(T, w - tx), th = Math.min(T, h - ty);
    // WMS 1.3.0 in EPSG:4326 takes the box as lat, lon; image row 0 is the north edge
    const lonA = W + tx * res, lonB = lonA + tw * res, latB = N - ty * res, latA = latB - th * res;
    const url = `${GIBS}/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=${layer}&STYLES=&CRS=EPSG:4326&BBOX=${latA},${lonA},${latB},${lonB}&WIDTH=${tw}&HEIGHT=${th}&FORMAT=image/png&TIME=${time}`;
    const img = readPng(await get(url));
    if (img.W !== tw || img.H !== th) throw new Error(`size ${img.W}x${img.H} for ${tw}x${th}`);
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
      const p = 4 * (y * tw + x); if (img.rgba[p + 3] < 128) continue;
      z[(h - 1 - (ty + y)) * w + tx + x] = valueOf(img.rgba[p], img.rgba[p + 1], img.rgba[p + 2]);
    }
    process.stdout.write('.');
  }
  writeFileSync(key, Buffer.from(z.buffer));
  return { z, w, h, lon0: W + res / 2, lat0: S + res / 2, step: res };
}

// ------------------------------------------------------------------ USGS geology: shapefile (polygons) + dBASE
const SB = 'https://www.sciencebase.gov/catalog';
const GEO = { geo2cg: '60ad3db2d34e4043c850f2a0', geo2bg: '60ad3d94d34e4043c850f291' };
async function geoFiles(name) {
  const d = join(CACHE, 'geo'); mkdirSync(d, { recursive: true });
  if (['shp', 'dbf'].every((x) => existsSync(join(d, `${name}.${x}`))) || existsSync(join(d, name + '.json'))) return d;
  const item = JSON.parse(await get(`${SB}/item/${GEO[name]}?format=json`));
  const files = [...(item.files || []), ...(item.facets || []).flatMap((f) => f.files || [])];
  for (const x of ['shp', 'dbf']) {
    const f = files.find((q) => q.name === `${name}.${x}`);
    if (f) { const b = await get(f.url); if (x === 'shp' && b.readUInt32BE(0) !== 9994) throw new Error('not a shapefile: ' + f.url); writeFileSync(join(d, f.name), b); continue; }
    if (x === 'shp') {   // no files listed: ScienceBase's WFS as GeoJSON instead
      const gj = await get(`https://api.sciencebase.gov/geoserver/ows?service=wfs&version=1.0.0&request=GetFeature&typeName=sb-${GEO[name]}:${name}&outputFormat=application/json&srsName=EPSG:4326`);
      writeFileSync(join(d, name + '.json'), gj); return d;
    }
  }
  return d;
}
/** a USGS geologic map as [{ glg, rings: [[[lon, lat], ...], ...] }] */
export async function geology(name) {
  const d = await geoFiles(name), js = join(d, name + '.json');
  if (existsSync(js) && !existsSync(join(d, name + '.shp'))) {
    return JSON.parse(readFileSync(js, 'utf8')).features.map((f) => ({ glg: f.properties.GLG, rings: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat() }));
  }
  const shp = readFileSync(join(d, name + '.shp')), dbf = readFileSync(join(d, name + '.dbf'));
  const n = dbf.readUInt32LE(4), hl = dbf.readUInt16LE(8), rl = dbf.readUInt16LE(10), fields = [];
  for (let o = 32; dbf[o] !== 0x0d; o += 32) fields.push({ name: dbf.toString('latin1', o, o + 11).replace(/\0.*$/, ''), len: dbf[o + 16] });
  const recs = [];
  for (let i = 0; i < n; i++) { let p = hl + i * rl + 1; const r = {}; for (const f of fields) { r[f.name] = dbf.toString('latin1', p, p + f.len).trim(); p += f.len; } recs.push(r); }
  const out = []; let o = 100, i = 0;
  while (o < shp.length) {
    const len = shp.readUInt32BE(o + 4) * 2, c = o + 8, type = shp.readInt32LE(c);
    if (type === 5) {
      const np = shp.readInt32LE(c + 36), nv = shp.readInt32LE(c + 40), parts = [];
      for (let k = 0; k < np; k++) parts.push(shp.readInt32LE(c + 44 + 4 * k));
      const v0 = c + 44 + 4 * np, rings = [];
      for (let k = 0; k < np; k++) { const a = parts[k], b = k + 1 < np ? parts[k + 1] : nv, r = []; for (let j = a; j < b; j++) r.push([shp.readDoubleLE(v0 + 16 * j), shp.readDoubleLE(v0 + 16 * j + 8)]); rings.push(r); }
      out.push({ glg: recs[i]?.GLG, rings });
    }
    o = c + len; i++;
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const g of ['geo2cg', 'geo2bg']) console.log(g, (await geology(g)).length, 'polygons');
  console.log('cache:', DIR);
}
