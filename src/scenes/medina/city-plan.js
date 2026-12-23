// The buildings round the mosque and Al-Baqi, one list for both views: OpenStreetMap's footprints (as upright boxes), the
// estimates of baqi/PLAN.md only where OSM has nothing, then a made-up ring for the skyline. No two overlap: a later box is
// cut back from an earlier one or left out; none reaches into Al-Baqi. Box: [x, z, width, depth, height].
import { OSM } from '../prophets-mosque/osm.js';
import { OUTLINE, inside } from '../baqi/plan.js';
import { open } from './open-land.js';
import { ROADS } from './roads-data.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'medina/city-plan', name: { fa: 'نقشهٔ شهر پیرامون', en: 'Plan of the city around' }, kind: 'building', place: 'prophets-mosque', made: 'code',
  size: { w: 1900, d: 1900, h: 70 }, sources: ['places/prophets-mosque/SOURCES.md#other-sources', 'src/scenes/baqi/PLAN.md#25-ground-and-grave-fields'], budget: { tris: 6000 },
};
// read from satellite and photos for Al-Baqi's first version
const ESTIMATES = [[334, 220, 58, 28, 42], [387, 220, 28, 28, 44], [432, 220, 56, 30, 42], [492, 222, 38, 34, 40], [523, 240, 34, 34, 42], [259, 265, 66, 24, 46], [325, 280, 48, 46, 48], [570, 292, 40, 40, 50]];

// does the box touch Al-Baqi? (its rim and middle every 4 m, and the outline's corners)
export function inBaqi([x, z, w, d], m = 1) {
  const a = w / 2 + m, b = d / 2 + m; if (x + a < 241 || OUTLINE.some(([u, v]) => Math.abs(u - x) < a && Math.abs(v - z) < b)) return x + a >= 241;
  const nx = Math.ceil(a / 2), nz = Math.ceil(b / 2);
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (inside(x - a + 2 * a * i / nx, z - b + 2 * b * j / nz)) return true;
  return false;
}
const over = (p, q) => [(p[2] + q[2]) / 2 - Math.abs(p[0] - q[0]), (p[3] + q[3]) / 2 - Math.abs(p[1] - q[1])];
// add b to the list, cut back where it meets what stands there (at most to 60 % of its width), else not at all
function add(L, b, cut = true) {
  b = [...b];
  for (let n = 0; n < 6; n++) {
    const q = L.find((o) => { const [u, v] = over(b, o); return u > 0.01 && v > 0.01; }); if (!q) break;
    if (!cut) return; const [u, v] = over(b, q), k = u < v ? 0 : 1, t = Math.min(u, v) + 0.5, s = Math.sign(b[k] - q[k]) || 1; b[k + 2] -= t; b[k] += s * t / 2;
  }
  if (L.some((o) => { const [u, v] = over(b, o); return u > 0.01 && v > 0.01; })) return;
  return b;
}
// roofs over the mosque's parapet in day02, whose camera was solved from the domes and minarets (NOTES.md of the mosque, "The hotels to
// the north"): 52-57 m; the other untagged hotels stay at 45 m
const FROM_PHOTO = [[-158.9, -458.4, 53], [-72.4, -462.9, 54], [76.4, -442.1, 57], [104, -484, 52]];
// built as themselves: the six red-roofed buildings, Ghamamah, Abu Bakr, Ali and Dhu al-Nurayn (nearby/)
const OWN = [[-54, 154], [-420, 154], [-480, 113], [-480, 23], [-162, 399]];
// does an invented block stand on a real street? (every 5 m along the streets)
const onRoad = ([x, z, w, d]) => ROADS.some(([rw, , L]) => { for (let i = 2; i < L.length; i += 2) { const [a, b, c, e] = [L[i - 2], L[i - 1], L[i], L[i + 1]], n = Math.ceil(Math.hypot(c - a, e - b) / 5) || 1; for (let j = 0; j <= n; j++) if (Math.abs(a + (c - a) * j / n - x) < (w + rw) / 2 && Math.abs(b + (e - b) * j / n - z) < (d + rw) / 2) return true; } return false; });
let count = 0;
export const BLOCKS = (() => {
  const L = [], put = (list, cut) => { for (const o of list) { const b = add(L, o, cut); if (b && b[2] > o[2] * 0.6 && b[3] > o[3] * 0.6 && !inBaqi(b)) L.push(b.slice(0, 5)); } };
  // OSM also tags the domes and the pulpit as buildings: nothing inside the mosque's own outline is a city block. Small ones
  // first, so that a wide podium gives way to the hotels that stand on it.
  const city = OSM.filter((b) => b[5] === 'city' && !open(b) && !OWN.some(([x, z]) => Math.abs(b[0] - x) < 2 && Math.abs(b[1] - z) < 2) && !(b[0] > -205 && b[0] < 220 && b[1] > -310 && b[1] < -10)).map((b) => { const p = FROM_PHOTO.find(([x, z]) => x === b[0] && z === b[1]); return p ? [...b.slice(0, 4), p[2]] : b; });
  put([...city].sort((a, b) => b[4] - a[4] || a[2] * a[3] - b[2] * b[3]), true); put(ESTIMATES, false); count = L.length;
  const r = rng(431), ring = [];   // blocks beyond 480 m (none nearer than the OSM ones)
  for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, d = 520 + r() * 420; const x = Math.sin(a) * d, z = -Math.cos(a) * d, w = 30 + r() * 40, b = 25 + r() * 35; let h = 20 + r() * 40 * (d < 700 ? 1.2 : 0.8);
    // west of Al-Baqi the photographed town stays under 2.4 degrees from Uthman's grave, and the ridge shows over it
    const e = Math.hypot(x - 590, z + 46), az = Math.atan2(x - 590, -(z + 46)) * 180 / Math.PI + 360; if (az > 240 && az < 292) h = Math.min(h, 5.6 + e * 0.036); ring.push([x, z, w, b, h]); }
  put(ring.filter((b) => !open(b)).map((b) => { let q = b; for (let i = 0; i < 4 && onRoad(q); i++) q = [q[0], q[1], q[2] * 0.75, q[3] * 0.75, q[4]]; return q; }).filter((b) => !onRoad(b)), true); return L;   // none where the satellite picture shows open or cleared ground
})();
export const NEAR = BLOCKS.slice(0, count), RING = BLOCKS.slice(count);   // built in full (hotels.js); plain blocks for the skyline

import { InstancedMesh, BoxGeometry, MeshStandardMaterial, Matrix4 } from 'three';
export function build() { const im = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: 0xcabfae }), BLOCKS.length), m = new Matrix4(); BLOCKS.forEach(([x, z, w, d, h], i) => im.setMatrixAt(i, m.makeScale(w, h, d).setPosition(x, h / 2, z))); return im; }
