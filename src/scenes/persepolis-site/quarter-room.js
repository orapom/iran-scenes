// Furnishing a plain room of the soldiers' quarters, towers and stores as built: places along its walls that no doorway, pier or column takes, door leaves standing open, torches on brackets. Everything goes into a Fit
// (hall-fit.js), one a room, so that only the rooms near the eye are drawn.
import { CylinderGeometry, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dye, lathe } from './harem-furniture.js';
import { SOLDIER as S } from './soldier-goods.js';
import { rnd } from './tachara-geo.js';

const hit = (a, b, e) => a[0] < b[1] + e && a[1] > b[0] - e && a[2] < b[3] + e && a[3] > b[2] - e;
export class Room {
  // fit; r: [x0, x1, z0, z1]; doors, posts: rects in the same frame; what is put down is kept clear of by the next
  constructor(fit, r, { doors = [], posts = [], seed = 1 } = {}) { Object.assign(this, { fit, r, doors, posts, taken: [], rnd: rnd(seed) }); }
  free(q, e = 0.05) { return !this.doors.some((d) => hit(q, d, 0.85)) && !this.posts.some((p) => hit(q, p, e)) && !this.taken.some((p) => hit(q, p, e)); }
  // n things l long and d deep with their backs to the walls of `sides`, `gap` between them; make(i) gives the geometry (its back toward -z, its front to +z); share: how many of the places are used
  along(sides, l, d, make, { gap = 0.25, share = 1, h = 1, back = 0.04, max = 99, solid = true, y = 0 } = {}) {
    const [a, b, c, e] = this.r; let n = 0; for (const s of sides) { const u = s === 'n' || s === 's', L = u ? b - a : e - c, k = Math.floor((L - 0.2) / (l + gap)); for (let i = 0; i < k && n < max; i++) { const t = (u ? a : c) + (i + 0.5) * L / k; const q = s === 'n' ? [t - l / 2, t + l / 2, c, c + d] : s === 's' ? [t - l / 2, t + l / 2, e - d, e] : s === 'w' ? [a, a + d, t - l / 2, t + l / 2] : [b - d, b, t - l / 2, t + l / 2];
      if (this.rnd() > share || !this.free(q)) continue; const f = d / 2 + back, [x, z, turn] = s === 'n' ? [t, c + f, 0] : s === 's' ? [t, e - f, Math.PI] : s === 'w' ? [a + f, t, Math.PI / 2] : [b - f, t, -Math.PI / 2]; this.taken.push(q); this.fit.put(make(n), x, z, turn, y, solid ? [l, d, h] : null); if (back >= 0) this.fit.shade(x, z, l * 0.92, d * 0.9, turn, h > 0.3 ? 0.55 : 0.35); n++; } } return this;
  }
  // a thing in the open, w by d round (x, z), if the place is free
  at(geo, x, z, a = 0, body = null) { const w = body ? Math.max(body[0], body[1]) / 2 : 0.2, q = [x - w, x + w, z - w, z + w]; if (this.posts.some((p) => hit(q, p, 0)) || this.taken.some((p) => hit(q, p, 0))) return this; this.taken.push(q); this.fit.put(geo, x, z, a, 0, body); if (body) this.fit.shade(x, z, body[0] * 0.8, body[1] * 0.8, a, 0.5); else this.fit.shade(x, z, 0.16, 0.16, 0, 0.45, 0.12); return this; }
  // a leaf standing open: the doorway's edge (x, z), the way it points
  leaf(x, z, a, w, h = 2.2) { this.fit.put(S.door(w, h, 1 + this.rnd() * 9), x, z, a); this.fit.block(x + Math.cos(a) * w / 2, z - Math.sin(a) * w / 2, w, 0.1, 2, a); return this; }
}
// a torch on the wall: an arm of wood, a basket of bronze, 2.1 m over the floor; its flame's foot for fires(). The wall's face is z = 0, it stands out to +z
export const TORCH = { y: 2.1, out: 0.4 };
export const bracket = () => mergeGeometries([dye(new CylinderGeometry(0.03, 0.035, 0.44, 7).rotateX(Math.PI / 2 - 0.25).translate(0, TORCH.y - 0.05, 0.2), 0x5a3a22), dye(lathe([[0.05, 0], [0.105, 0.15], [0.11, 0.165], [0.1, 0.165], [0.045, 0.01], [0, 0.01]], 14).translate(0, TORCH.y, TORCH.out), 0x7a5c30), dye(new SphereGeometry(0.085, 10, 6).scale(1, 0.5, 1).translate(0, TORCH.y + 0.14, TORCH.out), 0x2a1c14)]);
export const meta = {
  id: 'persepolis-site/quarter-room', name: { fa: 'اثاث اتاق سربازان', en: 'A soldiers\' room furnished' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 6, d: 5, h: 2.4 }, sources: ['places/persepolis-site/NOTES.md#the-soldiers-quarters-the-towers-and-the-stores'], budget: { tris: 40000 },
};
export async function build() { const { Fit } = await import('./hall-fit.js'), fit = new Fit({ lit: (m) => m }), r = new Room(fit, [-3, 3, -2.5, 2.5]); r.along('n', 0.95, 2.0, (i) => S.bed(i, i + 1), { h: 0.2 }).along('s', 0.6, 0.5, (i) => S.pot(['tall', 'water', 'jug'][i % 3], i)); fit.put(bracket(), 0, -2.5); return fit.build('room'); }
