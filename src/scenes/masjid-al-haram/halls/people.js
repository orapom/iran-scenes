// The people in the halls: on the carpets, facing the Kaaba, sitting, standing in prayer, bowing; a few walking along the
// aisles. One set of library people (src/lib/people.js, palette 'haramHalls') moves with the visitor: whoever is left
// far behind is seated again further on, out of sight, always in the same places.
import { makePeople } from '../../../lib/people.js';
import { eachSlot } from './interior.js';
import { hallAt, floorFree } from './field.js';
import { inside } from './outlines.js';
import { polygon } from '../path.js';
import { OTTO, RING } from '../plan.js';

export const meta = {
  id: 'masjid-al-haram/halls-people', name: { fa: 'نمازگزاران شبستان‌ها', en: 'Worshippers in the halls' }, kind: 'person', place: 'masjid-al-haram', made: 'code',
  size: { w: 90, d: 90, h: 1.8 }, sources: ['places/masjid-al-haram/notes/halls.md#people'], budget: { tris: 160000 },
};
const R = 46, IN = 14;
let floorY = 0;
// walkers stay behind the people at the galleries' rail (the rail is 0.45 m in from the edge line)
const BEHIND = polygon(OTTO.depth + RING.gap + 2.2), clear = (x, z, s) => floorFree(x, z, s) && !inside(BEHIND, x, z);

export function build(ctx, near, { count = 210, walkers = 20 } = {}) {
  const pts = []; for (let i = 0; i < count; i++) { const w = i < walkers, h = (i * 0.618) % 1; pts.push({ x: i * 0.01, y: -50, z: -300, rot: 0, pose: w ? 'walk' : h < 0.6 ? 'sitCross' : h < 0.78 ? 'prayStand' : h < 0.86 ? 'ruku' : h < 0.96 ? 'sujud' : 'stand' }); }
  const crowd = makePeople({ points: pts, palette: 'haramHalls', seed: 77, area: { center: [0, 0], r: 5000 }, minGap: 0.1, ground: () => floorY, lod: { near: 9, far: 24 }, shadow: true });
  crowd.group.name = 'halls-people'; crowd.group.visible = false;
  const still = crowd.people.filter((p) => !p.walking), walk = crowd.people.filter((p) => p.walking), taken = new Map(), last = { x: 1e9, z: 0, y: -1 };
  const cam = { position: null };
  function gather(x, z, s, y) {
    const fresh = Math.hypot(x - last.x, z - last.z) > R || last.y !== y; last.x = x; last.z = z; last.y = y;
    const idle = []; for (const p of still) if (fresh || Math.hypot(p.x - x, p.z - z) > R + 6) { if (p.slot) taken.delete(p.slot); p.slot = null; p.speed = 0; p.x = 5000; p.z = 5000; idle.push(p); } else if (!p.slot) idle.push(p);
    // the carpets round here where someone always is (a fifth of the places), nearest first
    const L = []; eachSlot(x, z, R, s, near, ([a, b, ry, h], i, j) => { for (let k = 0; k < 3; k++) { const q = (h * 97.13 + k * 0.381) % 1; if (q > 0.26) continue; const id = `${s},${i},${j},${k}`; if (taken.has(id)) continue; const u = (k - 1) * 1.25 + (q - 0.13) * 1.5, px = a + Math.cos(ry) * u, pz = b - Math.sin(ry) * u, d = Math.hypot(px - x, pz - z); if (!fresh && d < IN) continue; L.push([d, px, pz, ry + (q - 0.13) * 0.8, id]); } });
    L.sort((a, b) => a[0] - b[0]); for (const e of L) { const p = idle.pop(); if (!p) break; p.x = e[1]; p.z = e[2]; p.y = y; p.rot = /pray|ruku|sujud/.test(p.pose) ? Math.atan2(-p.x, -p.z) : e[3]; p.slot = e[4]; taken.set(e[4], p); }
    for (const p of walk) { if (!fresh && Math.hypot(p.x - x, p.z - z) < R + 8 && p.y === y) continue; for (let t = 0; t < 40; t++) { const a = Math.random() * 6.28, d = (fresh ? 5 : 26) + Math.random() * 18; if (put(p, x + Math.cos(a) * d, z + Math.sin(a) * d, s, y)) break; } }
  }
  // walkers keep to the aisles: the King Fahd axis, the third expansion's axis, the ring and its edge
  function put(p, x, z, s, y) {
    const h = hallAt(x, z); if (!h) return false;
    if (h === 'fahd') { z = -4 + (Math.random() - 0.5) * 5; if (s && x > -182 && x < -160) return false; p.rot = Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2; } else if (h === 'north') { x = 2 + (Math.random() - 0.5) * 4; if (s && z < -285) return false; p.rot = Math.random() < 0.5 ? 0 : Math.PI; } else if (h === 'ring') { const r = Math.hypot(x, z); p.rot = Math.atan2(z / r, -x / r); } else return false;
    if (hallAt(x, z) !== h || !clear(x, z, s)) return false; p.x = x; p.z = z; p.y = y; return true;
  }
  let t0 = -1;
  return { group: crowd.group, crowd,
    update(t, dt, eye, s, y) {
      crowd.group.visible = true; cam.position = eye; floorY = y;
      const moved = Math.hypot(eye.x - last.x, eye.z - last.z) > 6 || last.y !== y;
      if (moved) gather(eye.x, eye.z, s, y);
      else if (t - t0 > 1.5) { t0 = t; for (const p of walk) if (!clear(p.x, p.z, s) || Math.hypot(p.x - eye.x, p.z - eye.z) > R + 10) { for (let k = 0; k < 30; k++) { const a = Math.random() * 6.28, d = 28 + Math.random() * 16; if (put(p, eye.x + Math.cos(a) * d, eye.z + Math.sin(a) * d, s, y)) break; } } }
      crowd.update(t, dt, cam);
      // the library writes only walkers' places again: let everyone count as one for a still moment after moving them
      if (moved) { for (const p of still) p.walking = true; crowd.update(t, 0); for (const p of still) p.walking = false; }
    },
    hide() { crowd.group.visible = false; } };
}
