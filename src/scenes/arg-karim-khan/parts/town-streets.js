// The ground of the town beyond the paved square, and the mapped streets on it: asphalt, stone kerbs, pavements and lane marks, in one mesh.
import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial, ShapeUtils, Vector2 } from 'three';
import { BEND, LINES, SQUARE, inSquare, inside, roadGap } from '../town-layout.js';

export const meta = {
  id: 'arg-karim-khan/town-streets', name: { fa: 'خیابان‌های پیرامون ارگ', en: 'Streets round the citadel' },
  kind: 'terrain', place: 'arg-karim-khan', made: 'code', size: { w: 1400, d: 1400, h: .15 },
  sources: ['OpenStreetMap street lines (sitemap-around.js)', 'pass 2 photo 020'], budget: { tris: 20000 },
};
const GROUND = new Color(0xb3aa9b), WALK = new Color(0xb9b2a5), ROAD = new Color(0x75787c), KERB = new Color(0xc9c2b4), MARK = new Color(0xd9d7d0);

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
        if (l.pts.length < 4 || !clear(l.half, .3) || mid(l.half).some(([x, , z]) => inside(BEND.fill, x, z))) continue;
        const o0 = s * l.half, o1 = s * (l.half + .25);
        strip(i, Math.min(o0, o1), Math.max(o0, o1), .15, KERB);
        const n = [-side[i][0] * s, 0, -side[i][1] * s], a = at(i, o0, .03), b = at(i + 1, o0, .03), c = at(i + 1, o0, .15), d = at(i, o0, .15);
        quad(a, b, c, d, KERB, n);
        if (clear(l.half + 3, .3) && !mid(l.half + 1.5).some(([x, , z]) => inSquare(x, z))) strip(i, Math.min(s * (l.half + .2), s * (l.half + 3)), Math.max(s * (l.half + .2), s * (l.half + 3)), .1, WALK);
      }
    }
  }
  const up = (p, [a, b, c]) => (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]) < 0 ? [a, b, c] : [a, c, b];   // seen from above
  // round the joints where one mapped line ends on another, so that no wedge of bare ground shows between them
  const ends = LINES.flatMap((l) => [l.pts[0], l.pts.at(-1)].filter((p) => l.draw(p)).map((p) => ({ p, half: l.half })));
  ends.forEach(({ p: [x, z], half }, i) => {
    const twin = ends.findIndex((e, j) => j !== i && e.p[0] === x && e.p[1] === z); if (twin < i) return;
    const R = Math.min(half, ends[twin].half), q = (k) => [x + Math.cos(k * Math.PI / 8) * R, .036, z + Math.sin(k * Math.PI / 8) * R];
    for (let k = 0; k < 16; k++) for (const v of [[x, .036, z], q(k + 1), q(k)]) { P.push(...v); N.push(0, 1, 0); C.push(ROAD.r, ROAD.g, ROAD.b); }
  });
  for (const t of ShapeUtils.triangulateShape(BEND.fill.map((p) => new Vector2(...p)), [])) for (const k of up(BEND.fill, t)) { P.push(BEND.fill[k][0], .02, BEND.fill[k][1]); N.push(0, 1, 0); C.push(ROAD.r, ROAD.g, ROAD.b); }
  for (const [line, s] of [[BEND.outer, 1], [BEND.inner, 1]]) line.slice(1).forEach((q, i) => {
    const p = line[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / L * s, 0, -(q[0] - p[0]) / L * s], o = ([x, z], y, w) => [x + n[0] * w, y, z + n[2] * w];
    quad(o(p, .15, 0), o(q, .15, 0), o(q, .15, .25), o(p, .15, .25), KERB); quad(o(p, 0, 0), o(q, 0, 0), o(q, .15, 0), o(p, .15, 0), KERB, n.map((v) => -v)); quad(o(p, 0, .25), o(q, 0, .25), o(q, .15, .25), o(p, .15, .25), KERB, n);
  });
  const g = new BufferGeometry();
  for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new Float32BufferAttribute(a, 3));
  const m = new Mesh(g, new MeshLambertMaterial({ vertexColors: true, side: 2 })); m.name = 'Town streets'; return m;
}
