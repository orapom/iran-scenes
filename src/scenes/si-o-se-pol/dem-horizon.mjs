// Author-time: the real skyline of hills round the bridge, from elevation data, written to horizon-data.js.
//   node src/scenes/si-o-se-pol/dem-horizon.mjs <cache dir>
// Data: Terrain Tiles (Terrarium PNG, zoom 10; SRTM and other public sources), https://registry.opendata.aws/terrain-tiles/
// For every degree of bearing: the largest height angle of the land seen from 5 m over the deck, in three bands of
// distance (with the earth's curve and refraction), so near hills stand darker in front of far ones.
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const dir = process.argv[2]; mkdirSync(dir, { recursive: true });
const LAT = 32.6446, LON = 51.6675, Z = 10, N = 2 ** Z, R = 6371000, cache = new Map();
async function tile(x, y) {
  const k = `${x}-${y}`; if (cache.has(k)) return cache.get(k);
  const f = `${dir}/${k}.png`; if (!existsSync(f)) { const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`); if (!r.ok) throw new Error(`${k} ${r.status}`); writeFileSync(f, Buffer.from(await r.arrayBuffer())); }
  const raw = `${dir}/${k}.rgb`; if (!existsSync(raw)) execFileSync('magick', [f, '-depth', '8', `rgb:${raw}`]);
  const b = readFileSync(raw); cache.set(k, b); return b;
}
async function height(lat, lon) {
  const xf = (lon + 180) / 360 * N, s = Math.sin(lat * Math.PI / 180), yf = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * N;
  const x = Math.floor(xf), y = Math.floor(yf), b = await tile(x, y), i = Math.min(255, Math.floor((xf - x) * 256)), j = Math.min(255, Math.floor((yf - y) * 256)), k = (j * 256 + i) * 3;
  return b[k] * 256 + b[k + 1] + b[k + 2] / 256 - 32768;
}
const h0 = await height(LAT, LON), eye = h0 + 10, BANDS = [[2500, 11000], [11000, 24000], [24000, 70000]], out = BANDS.map(() => []);
for (let a = 0; a < 720; a++) { const br = a / 2 * Math.PI / 180;
  for (const [k, [d0, d1]] of BANDS.entries()) { let best = -1;
    for (let d = d0; d < d1; d += 90 + d * 0.004) { const lat = LAT + d * Math.cos(br) / R * 180 / Math.PI, lon = LON + d * Math.sin(br) / (R * Math.cos(LAT * Math.PI / 180)) * 180 / Math.PI;
      const h = await height(lat, lon) - eye - d * d / (2 * R * 1.16); best = Math.max(best, Math.atan2(h, d) * 180 / Math.PI); }
    out[k].push(Math.max(0, Math.round(best * 100))); } }
writeFileSync(new URL('./horizon-data.js', import.meta.url), `// Made by dem-horizon.mjs (Terrain Tiles, zoom 10): the hills' height over the horizon, hundredths of a degree, every half\n// degree of true bearing from north, in three bands of distance: 2.5-11, 11-24 and 24-70 km.\nexport const BANDS = [\n${out.map((b) => '  [' + b.join(',') + '],').join('\n')}\n];\n`);
console.log('ground', h0, 'max per band', out.map((b) => { const m = Math.max(...b); return [m / 100, b.indexOf(m) / 2]; }));
