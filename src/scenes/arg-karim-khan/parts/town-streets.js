// The ground of the town beyond the paved square, and the mapped streets on it: asphalt, stone kerbs, pavements and lane marks, in one mesh.
import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { LINES, SQUARE, inSquare, roadGap } from '../town-layout.js';

export const meta = {
  id: 'arg-karim-khan/town-streets', name: { fa: 'خیابان‌های پیرامون ارگ', en: 'Streets round the citadel' },
  kind: 'terrain', place: 'arg-karim-khan', made: 'code', size: { w: 1400, d: 1400, h: .15 },
  sources: ['OpenStreetMap street lines (sitemap-around.js)', 'pass 2 photo 020'], budget: { tris: 20000 },
};
const GROUND = new Color(0xb3aa9b), WALK = new Color(0xb9b2a5), ROAD = new Color(0x62656a), KERB = new Color(0xc9c2b4), MARK = new Color(0xd9d7d0);

export function build() {
  const P = [], C = [], N = [];
  const quad = (a, b, c, d, col, n = [0, 1, 0]) => { for (const p of [a, b, c, a, c, d]) { P.push(...p); N.push(...n); C.push(col.r, col.g, col.b); } };
  const flat = (x0, x1, z0, z1, y, col) => quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], col);
  const { x: X, z: Z } = SQUARE, R = 700;
  flat(-R, -X, -R, R, 0, GROUND); flat(X, R, -R, R, 0, GROUND); flat(-X, X, -R, -Z, 0, GROUND); flat(-X, X, Z, R, 0, GROUND);
  for (const l of LINES) {
    const side = l.pts.map(([x, z], i) => { const a = l.pts[Math.max(0, i - 1)], b = l.pts[Math.min(l.pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
    const at = (i, o, y) => [l.pts[i][0] + side[i][0] * o, y, l.pts[i][1] + side[i][1] * o], strip = (i, o0, o1, y, col) => quad(at(i, o0, y), at(i, o1, y), at(i + 1, o1, y), at(i + 1, o0, y), col);
    for (let i = 0; i < l.pts.length - 1; i++) {
      if (!l.draw(l.pts[i]) || !l.draw(l.pts[i + 1])) continue;
      strip(i, -l.half, l.half, .04, ROAD);
      if (i % 2 && l.half > 4) strip(i, -.06, .06, .055, MARK);
      for (const s of [-1, 1]) {
        const mid = (o) => [0, 1].map((k) => at(i + k, s * o, 0)), clear = (o, g) => mid(o).every(([x, , z]) => roadGap(x, z, l.k) > g);
        if (!clear(l.half, .3)) continue;
        const o0 = s * l.half, o1 = s * (l.half + .25);
        strip(i, Math.min(o0, o1), Math.max(o0, o1), .15, KERB);
        const n = [-side[i][0] * s, 0, -side[i][1] * s], a = at(i, o0, .03), b = at(i + 1, o0, .03), c = at(i + 1, o0, .15), d = at(i, o0, .15);
        quad(a, b, c, d, KERB, n);
        if (clear(l.half + 3, .3) && !mid(l.half + 1.5).some(([x, , z]) => inSquare(x, z))) strip(i, Math.min(s * (l.half + .2), s * (l.half + 3)), Math.max(s * (l.half + .2), s * (l.half + 3)), .1, WALK);
      }
    }
  }
  const g = new BufferGeometry();
  for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new Float32BufferAttribute(a, 3));
  const m = new Mesh(g, new MeshLambertMaterial({ vertexColors: true, side: 2 })); m.name = 'Town streets'; return m;
}
