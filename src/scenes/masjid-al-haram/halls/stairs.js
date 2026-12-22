// The escalators between the floors: by the King Fahd gate two flights a floor with a landing half way (south tower:
// ground to first floor; north tower: first floor to roof), and in the third expansion four single flights,
// with two more on to its upper block. Placed as
// mapped (outlines.js). Steps are real steps (0.17 m), so they are walked on; steel sides and dark handrails.
import { Group, MeshStandardMaterial } from 'three';
import { box, merge, mesh } from './geo.js';
import { STAIRS_S, STAIRS_N, STAIRS_NORTH, STAIRS_UP } from './outlines.js';

export const meta = {
  id: 'masjid-al-haram/halls-escalators', name: { fa: 'پله‌برقی‌های شبستان‌ها', en: 'Escalators of the halls' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 7.7, d: 20.8, h: 13.2 }, sources: ['places/masjid-al-haram/notes/halls.md#stairs'], budget: { tris: 16000 },
};
// one flight from (x0, z0, y0) up to (x1, z1, y1), `w` wide: { steps, sides, rails } geometries
export function flight(x0, z0, y0, x1, z1, y1, w) {
  const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round((y1 - y0) / 0.17), rise = (y1 - y0) / n, run = l / n, ry = Math.atan2(x1 - x0, z1 - z0), steps = [], sides = [], rails = [], pitch = Math.atan2(y1 - y0, l), L = Math.hypot(l, y1 - y0);
  for (let i = 0; i < n; i++) steps.push(box(w, rise + 0.02, run + 0.01, 0, y0 + (i + 0.5) * rise, (i + 0.5) * run));
  const under = box(w + 0.3, 0.5, L, 0, 0, 0); under.rotateX(-pitch); under.translate(0, (y0 + y1) / 2 - 0.5, l / 2); sides.push(under);
  for (const s of [-1, 0, 1]) {
    const p = box(0.12, 0.9, L, 0, 0, 0); p.rotateX(-pitch); p.translate(s * w / 2, (y0 + y1) / 2 + 0.45, l / 2); sides.push(p);
    const r = box(0.16, 0.08, L + 0.5, 0, 0, 0); r.rotateX(-pitch); r.translate(s * w / 2, (y0 + y1) / 2 + 0.96, l / 2); rails.push(r);
  }
  // for explore mode: the sides as short boxes that climb with the steps (one long sloping box would block the whole flight)
  const posts = [], m = Math.ceil(l); for (let i = 0; i < m; i++) for (const s of [-1, 0, 1]) { const t = (i + 0.5) / m, a = s * w / 2; posts.push([x0 + (x1 - x0) * t + Math.cos(ry) * a, y0 + (y1 - y0) * t + 0.1, z0 + (z1 - z0) * t - Math.sin(ry) * a, 0.12, 1, l / m, ry]); }
  const place = (g) => { const m = merge(g); m.rotateY(ry); m.translate(x0, 0, z0); return m; };
  return { steps: place(steps), sides: place(sides), rails: place(rails), posts };
}
export function build({ M } = {}) {
  const G = new Group(); G.name = 'halls-escalators';
  const steel = new MeshStandardMaterial({ color: 0x9a9c9e, metalness: 0.55, roughness: 0.45, emissive: 0x8a8984, emissiveIntensity: 0.55 }), tread = new MeshStandardMaterial({ color: 0x5b5d60, metalness: 0.4, roughness: 0.55, emissive: 0x4a4a48, emissiveIntensity: 0.6 }), pale = new MeshStandardMaterial({ color: 0xd8d4ca, roughness: 0.6, emissive: 0xd8d2c4, emissiveIntensity: 0.6 }), dark = new MeshStandardMaterial({ color: 0x17181a, roughness: 0.6 });
  const out = { south: [], north: [], fan: [], up: [] };
  const W = 3.4, one = (key, ...a) => { const f = flight(...a), s = mesh(f.steps, tread, 'steps'), k = mesh(f.sides, steel, 'sides'), r = mesh(f.rails, dark, 'rails'); G.add(s, k, r); out[key].push({ ground: s, posts: f.posts }); };
  for (const [key, S] of [['south', STAIRS_S], ['north', STAIRS_N]]) {
    const ym = (S.y0 + S.y1) / 2, end = S.turn > S.foot ? S.z1 : S.z0;
    one(key, S.up, S.foot, S.y0, S.up, S.turn, ym, W); one(key, S.back, S.turn, ym, S.back, S.foot, S.y1, W);
    const land = mesh(box(S.x1 - S.x0, 0.4, Math.abs(end - S.turn), (S.x0 + S.x1) / 2, ym - 0.2, (end + S.turn) / 2), pale, 'landing'); G.add(land); out[key].push({ ground: land });
  }
  for (const [a, b, c, d] of STAIRS_NORTH) one('fan', a, b, 0, c, d, 13.2, 3.4);
  for (const [a, b, c, d] of STAIRS_UP) one('up', a, b, 13.2, c, d, 23.4, 3.4);
  G.userData.flights = out; return G;
}
