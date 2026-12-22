// The roofs of the Nasir al-Mulk Mosque seen from above (aerial views SOURCES.md a01, r38, NOTES.md#roofs): flat
// mud-and-straw (kahgel) roofs from which rise rows of low cupolas, one over each vaulted bay below, each a shallow
// pointed cap on a short round drum; round the edges a low brick parapet with a coping. Shared by the hall's roof,
// the ranges and the east wing; geometry only (the caller lays it in its own frame and material).
import { LatheGeometry, Vector2, BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';

export const meta = {
  id: 'nasir-al-mulk/roof-cupolas', name: { fa: 'گنبدک‌های بام', en: 'Roof cupolas and parapets' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'code', size: { w: 3, d: 3, h: 1.2 }, sources: ['NOTES.md#roofs', 'SOURCES.md r38'], budget: { tris: 220 },
};

// one cupola of base radius r on the roof at (u, y, v): a drum 0.25 m high, then a shallow pointed cap rising `rise`
export function cupolaGeo(u, y, v, r, rise = r * 0.55) {
  const prof = [[r + 0.08, 0], [r + 0.08, 0.06], [r, 0.08], [r, 0.25]];
  for (let k = 1; k <= 8; k++) { const t = k / 8, a = t * Math.PI / 2; prof.push([r * Math.cos(a) * (1 - 0.12 * t), 0.25 + rise * Math.pow(Math.sin(a), 0.85)]); }
  prof.push([0.001, 0.25 + rise + 0.05]);
  return new LatheGeometry(prof.map(([a, b]) => new Vector2(Math.max(a, 0.001), b)), 18).translate(u, y, v);
}
// a parapet round a rectangle u0..u1 x v0..v1 at roof height y (h high, t thick), with a projecting coping
export function parapetGeos(u0, u1, v0, v1, y, h = 0.6, t = 0.3) {
  const L = u1 - u0, D = v1 - v0, out = [];
  for (const [w, d, cu, cv] of [[L, t, (u0 + u1) / 2, v0 + t / 2], [L, t, (u0 + u1) / 2, v1 - t / 2], [t, D, u0 + t / 2, (v0 + v1) / 2], [t, D, u1 - t / 2, (v0 + v1) / 2]]) {
    out.push(new BoxGeometry(w, h, d).translate(cu, y + h / 2, cv));
    out.push(new BoxGeometry(w + 0.08, 0.08, d + 0.08).translate(cu, y + h + 0.04, cv));
  }
  return out;
}
// a low parapet with a coping along any outline [[u, v], ...] (closed unless open: true), inside its edge
export function rimGeos(pts, y, { h = 0.35, t = 0.22, open = false } = {}) {
  const out = [], n = pts.length; let area = 0; pts.forEach(([a, b], i) => { const [c, d] = pts[(i + 1) % n]; area += a * d - c * b; });
  for (let i = 0; i < (open ? n - 1 : n); i++) { const p = pts[i], q = pts[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]), r = -Math.atan2(q[1] - p[1], q[0] - p[0]), s = area > 0 ? 1 : -1;
    for (const [w, H, d, yy] of [[L, h, t, y], [L + 0.05, 0.07, t + 0.09, y + h]]) out.push(new BoxGeometry(w, H, d).translate(L / 2, yy + H / 2, s * t / 2).rotateY(r).translate(p[0], 0, p[1])); }
  return out;
}
export function build() {
  const g = new Group(), m = new MeshStandardMaterial({ color: 0xb59a78, roughness: 1 });
  g.add(new Mesh(cupolaGeo(0, 0, 0, 1.3), m)); for (const p of parapetGeos(-1.8, 1.8, -1.8, 1.8, 0)) g.add(new Mesh(p, m));
  return g;
}
