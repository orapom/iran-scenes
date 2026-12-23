// The round pictures of the main page's places (`home: true` in src/places.js), by day and by night, taken from our own
// scenes: site/home/<id>-day.webp and -night.webp. Needs Playwright and Chrome (tools/work/shot.mjs) and cwebp.
//   node tools/build.mjs && node tools/serve.mjs 8102 &      then
//   node tools/make-home-pictures.mjs http://localhost:8102 [id ...]
//   SHOTS=<folder>   keeps the full pictures there, and uses the ones it finds (<id>-day.jpg) instead of taking new ones
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PLACES } from '../src/places.js';

// what to cut from the 2560 x 1600 picture: [left, top, side]; a place not listed gets the middle
const CUT = { bishapur: [1290, 330, 1210], 'alaeddin-hossein-shrine': [850, 130, 1130], 'persepolis-site': [745, 370, 1080] };
// the hour of the day picture, and where to stand (shot.mjs --at), when the opening view at noon is not the clearest one so small
const HOUR = { bishapur: 'time=08:00&date=2026-10-20', 'persepolis-site': 'time=15:40&date=2026-10-20' }, STAND = { 'persepolis-site': '3,1.6,-2,-71,15' };
// a scene under the moon alone is too dark to read this small: its picture is lifted (gamma; needs ImageMagick)
const LIFT = { 'bishapur-day': 1.2, 'bishapur-night': 1.75 };
const [base = 'http://localhost:8102', ...ids] = process.argv.slice(2), dir = process.env.SHOTS || join(tmpdir(), 'iran-home-shots'), SIZE = 400;
mkdirSync(dir, { recursive: true }); mkdirSync('site/home', { recursive: true });
for (const p of PLACES.filter((p) => p.home && (!ids.length || ids.includes(p.id)))) for (const t of ['day', 'night']) {
  const jpg = join(dir, `${p.id}-${t}.jpg`), out = `site/home/${p.id}-${t}.webp`;
  if (!process.env.SHOTS || !existsSync(jpg)) execFileSync('node', ['tools/work/shot.mjs', `${base}/${p.id}/?${(t === 'day' && HOUR[p.id]) || `theme=${t}`}`, jpg, '--frames', '40', ...(STAND[p.id] ? ['--at', STAND[p.id]] : [])], { stdio: 'inherit' });
  let src = jpg; const g = LIFT[`${p.id}-${t}`]; if (g) { src = join(dir, `${p.id}-${t}-lifted.png`); execFileSync('magick', [jpg, '-gamma', String(g), '-modulate', '104,120', src]); }
  const [x, y, s] = CUT[p.id] || [560, 80, 1440];
  execFileSync('cwebp', ['-quiet', '-q', '62', '-m', '6', '-sharp_yuv', '-crop', x, y, s, s, '-resize', SIZE, SIZE, src, '-o', out].map(String));
  console.log(out, (statSync(out).size / 1024).toFixed(1), 'KB');
}
