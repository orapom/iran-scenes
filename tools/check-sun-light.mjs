// Checks src/lib/sun-light.js in node: through the days of a year the light must stand where the sun and moon stand, never jump while it gives light, and its
// shadow picture must hold the whole box.   node tools/check-sun-light.mjs
import { DirectionalLight, OrthographicCamera, Vector3 } from 'three'; import { sunLight, shares, towards } from '../src/lib/sun-light.js'; import { forPlace } from '../src/lib/sky.js';
let bad = 0; const ok = (n, v, more = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n, more); };
const box = [[-60, -2, -100], [45, 34, 20]], renderer = { shadowMap: {} }, light = new DirectionalLight(); light.shadow.mapSize.set(4096, 4096);
const S = sunLight({ renderer, STILL: true }, light, { north: 131.5, box, dir: new Vector3(0.5, 0.6, 0.6) }), clock = forPlace({ id: 'x', lat: 31.9, lon: 54.35 }, { date: '2026-12-22', time: '00:00' });
let jump = 0, off = 0, out = 0, turnedLit = 0, prevK = null, prevDir = new Vector3(), turns0 = 0, minutes = 0, v = new Vector3();
for (const date of ['2026-12-22', '2027-01-05', '2027-01-22', '2027-03-21', '2027-04-14', '2027-06-21', '2027-09-23']) for (let m = 0; m < 1440; m++) {
  clock.set({ date, minutes: m, time: `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }); const b = clock.at(), sky = { sunAlt: b.sun.alt, sunAz: b.sun.az, moonAlt: b.moon.alt, moonAz: b.moon.az, moonIllum: b.moon.illum };
  const n = S.turns; S.follow(sky, 0); minutes++; if (m && Math.abs(S.k - prevK) > jump) jump = Math.abs(S.k - prevK); 
  if (m && S.turns > n && prevDir.dot(S.dir) < Math.cos(2 * Math.PI / 180) && Math.min(prevK, S.k) > 0.03) turnedLit++;
  if (S.k > 0 && S.body !== 'dark') { const w = S.body === 'sun' ? towards(b.sun.az, Math.max(2, b.sun.alt), 131.5) : towards(b.moon.az, Math.max(2, b.moon.alt), 131.5); off = Math.max(off, Math.acos(Math.min(1, w.dot(S.dir))) * 180 / Math.PI); }
  light.shadow.updateMatrices(light); for (let i = 0; i < 8; i++) { v.set(box[i & 1][0], box[(i >> 1) & 1][1], box[(i >> 2) & 1][2]).project(light.shadow.camera); if (Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) > 1.0001) out++; }
  prevK = S.k; prevDir.copy(S.dir);
}
ok('the light stands within half a degree of the body', off < 0.51, off.toFixed(2)); ok('it never jumps while it gives light', turnedLit === 0, turnedLit); ok('its strength changes slowly', jump < 0.12, `most in a minute ${jump.toFixed(3)}`); ok('the whole box is in the picture at every hour', out === 0, out);
ok('a real day costs few shadow pictures', S.turns / 7 < 720, `${(S.turns / 7).toFixed(0)} a day`); ok('north: at noon the sun stands in the south', (() => { const d = towards(180, 40, 180); return d.z < -0.7 && Math.abs(d.x) < 1e-6; })());
const n = S.turns; for (let i = 0; i < 50; i++) S.follow({ sunAlt: 30, sunAz: 150 + i * 0.001, moonAlt: 0, moonAz: 0, moonIllum: 0 }); ok('nothing is drawn anew while it stands', S.turns - n <= 1); S.follow(undefined, 0); ok('without a clock: as composed', S.dir.angleTo(new Vector3(0.5, 0.6, 0.6)) < 1e-3 && S.k === 1);
console.log(bad ? `${bad} failed` : 'all well'); process.exit(bad ? 1 : 0);
