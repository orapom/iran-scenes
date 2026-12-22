// A minaret (two stand at the ends of the front; photo c2015-minaret, sizes PLAN.md#minarets): a round shaft 2.6 m
// across on a pale stone foot, a band of sura al-Qadr over it, tiled in yellow and navy lozenges on turquoise, the band of sura al-Zalzala between two
// scroll bands, three tiers of tiled muqarnas, the balcony on twelve gilded columns with pierced panels, a flared
// twelve-sided eave, a ribbed cap with its small bulb and finial. Built round its own axis at the origin, y from the court.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { MINARET } from './plan.js';
import { shared } from './context.js';
import { Bag, box, quads } from './kit.js';
import { BANDS, SHAFT } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/minaret', name: { fa: 'گلدسته', en: 'Minaret' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 5.1, d: 5.1, h: 30 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#minarets', 'places/alaeddin-hossein-shrine/NOTES.md#minarets'],
  budget: { tris: 40000 },
};

const lathe = (p, n = 48, flat = false) => { let g = new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), n, n === 12 ? Math.PI / 12 : 0); if (flat) { g = g.toNonIndexed(); g.computeVertexNormals(); } return g; };
// a ring of n pointed niches at radius r1 between y0 and y1, cut back to r0: one tier of the muqarnas
function tier(r0, r1, y0, y1, n, shift) {
  const P = [], U = [], PH = 8, PS = 4, h = (y1 - y0) * 0.86, up = (x) => Math.sqrt(Math.max(0, 1 - x * x)) * 0.62 + (1 - Math.abs(x)) * 0.38;
  const at = (i, x, r, y) => { const a = (i + shift + 0.5 + x * 0.5) / n * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, tri = (a, b, c, ua, ub, uc) => { P.push(...a, ...b, ...c); U.push(...ua, ...ub, ...uc); };
  for (let i = 0; i < n; i++) {
    const g = []; for (let s = 0; s <= PS; s++) { const q = s / PS * Math.PI / 2, c = Math.cos(q), k = Math.sin(q); g.push(Array.from({ length: PH + 1 }, (_, j) => { const x = -1 + 2 * j / PH; return [at(i, x * 0.9 * (0.35 + 0.65 * c), r1 + (r0 - r1) * k, y0 + h * up(x) * (0.25 + 0.75 * c)), [(i % 2) * 0.5 + 0.25 + x * 0.2, 0.14 + 0.8 * (h * up(x) * (0.25 + 0.75 * c)) / (y1 - y0)]]; })); }
    for (let s = 0; s < PS; s++) for (let j = 0; j < PH; j++) { const [a, b, c, d] = [g[s][j], g[s][j + 1], g[s + 1][j + 1], g[s + 1][j]]; tri(a[0], b[0], c[0], a[1], b[1], c[1]); tri(a[0], c[0], d[0], a[1], c[1], d[1]); }
    for (let j = 0; j < PH; j++) { const x0 = -1 + 2 * j / PH, x1 = -1 + 2 * (j + 1) / PH, a = at(i, x0 * 0.9, r1, y0 + h * up(x0)), b = at(i, x1 * 0.9, r1, y0 + h * up(x1)), c = at(i, x1, r1, y1), d = at(i, x0, r1, y1), e = [0.02, 0.05]; tri(a, b, c, e, e, e); tri(a, c, d, e, e, e); }
    for (const s of [-1, 1]) { const a = at(i, s * 0.9, r1, y0), b = at(i, s, r1, y0), c = at(i, s, r1, y1), d = at(i, s * 0.9, r0, y0 - 0.12), e = [0.05, 0.05]; s > 0 ? tri(a, b, c, e, e, e) : tri(b, a, c, e, e, e); s > 0 ? tri(d, b, a, e, e, e) : tri(d, a, b, e, e, e); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
export function build(ctx) {
  const { M } = shared(ctx), Q = MINARET, B = new Bag('minaret'), [b0, b1] = Q.band;
  // the foot, the band at the shaft's base, the shaft
  B.add(M.plinth, lathe([[Q.foot + 0.05, 0], [Q.foot, 0.1], [Q.foot, 1.45], [Q.foot - 0.06, 1.55], [Q.r0, 1.6]]));
  const shaft = lathe([[Q.r0, 1.6], [Q.r0, 6], [Q.r0 - 0.03, 12], [Q.r1, b0 - 0.22]], 56), u = shaft.attributes.uv, p = shaft.attributes.position, n = 14;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * n, p.getY(i) / SHAFT.h); B.add(M.shaft, shaft);
  const ring = (mat, y0, y1, r, uv) => { const g = lathe([[r, y0], [r, y1]], 56), a = g.attributes.uv; for (let i = 0; i < a.count; i++) { const [x, v] = uv(a.getX(i), a.getY(i)); a.setXY(i, x, v); } B.add(mat, g); };
  const [v0, v1] = BANDS.zalzala; ring(M.band, b0, b1, Q.r1 + 0.012, (x, v) => [x, v0 + v * (v1 - v0)]); ring(M.qadr, 1.72, 2.5, Q.r0 + 0.012, (x, v) => [x, v]);
  for (const [y0, y1] of [[b0 - 0.24, b0], [b1, b1 + 0.24]]) ring(M.vault, y0, y1, Q.r1 + 0.02, (x, v) => [x * 8, 0.1 + v * 0.24]);
  for (const y of [1.66, 2.55]) B.add(M.vault, new TorusGeometry(Q.r0 + 0.01, 0.035, 6, 56).rotateX(Math.PI / 2).translate(0, y, 0));
  // the muqarnas, the check band under the balcony
  const y = (k) => Q.muq[0] + (Q.muq[1] - Q.muq[0]) * k; B.add(M.deep, lathe([[Q.r1, b1 + 0.2], [Q.r1 + 0.03, y(0.4)], [1.5, y(0.7)], [1.8, y(1)]], 24));
  B.add(M.cells, tier(Q.r1 - 0.02, Q.r1 + 0.2, y(0), y(0.36), 16, 0)); B.add(M.cells, tier(Q.r1 + 0.1, Q.r1 + 0.5, y(0.3), y(0.7), 16, 0.5)); B.add(M.cells, tier(Q.r1 + 0.35, Q.rb - 0.04, y(0.64), y(1), 24, 0.25));
  const chk = lathe([[Q.rb - 0.02, Q.muq[1]], [Q.rb, Q.muq[1] + 0.03], [Q.rb, Q.balc]], 12, true), cu = chk.attributes.uv; for (let i = 0; i < cu.count; i++) cu.setX(i, cu.getX(i) * 18); B.add(M.check, chk); B.add(M.plinth, new CylinderGeometry(Q.rb, Q.rb, 0.04, 12, 1, false, Math.PI / 12).translate(0, Q.balc, 0));
  // twelve columns with stepped capitals, pierced panels between them
  const rc = 1.86, yc = 25.12;
  for (let i = 0; i < 12; i++) {
    const a = (i + 0.5) / 12 * Math.PI * 2, X = Math.sin(a) * rc, Z = Math.cos(a) * rc, put = (g) => B.add(M.gold, g.rotateY(a).translate(X, 0, Z));
    put(new CylinderGeometry(0.055, 0.06, yc - Q.balc, 8).translate(0, (yc + Q.balc) / 2, 0)); for (const [w, y0, h] of [[0.09, yc - 0.42, 0.1], [0.12, yc - 0.32, 0.1], [0.16, yc - 0.22, 0.1], [0.2, yc - 0.12, 0.12]]) put(box(-w, w, y0, y0 + h, -w, w));
    const b = (i + 1) / 12 * Math.PI * 2, w = rc * Math.sin(Math.PI / 12) - 0.05, r = rc * Math.cos(Math.PI / 12), L = [], y0 = Q.balc + 0.06, y1 = Q.balc + 0.78, m = (y0 + y1) / 2, t = 0.012, bar = (x0, ya, x1, yb, e = t) => { const l = Math.hypot(x1 - x0, yb - ya), nx = -(yb - ya) / l * e, ny = (x1 - x0) / l * e; L.push([[x0 - nx, ya - ny, 0], [x1 - nx, yb - ny, 0], [x1 + nx, yb + ny, 0], [x0 + nx, ya + ny, 0], [0, 0, 1], [[0, 0], [0, 1], [1, 1], [1, 0]]]); };
    bar(-w, y0, w, y0, 0.02); bar(-w, y1, w, y1, 0.02); bar(-w, y0, -w, y1, 0.015); bar(w, y0, w, y1, 0.015);
    for (let k = 0; k < 10; k++) { const c = k / 10 * Math.PI * 2, d = (k + 1) / 10 * Math.PI * 2, e = (k + 0.5) / 10 * Math.PI * 2, q = 0.19, lim = Math.min(w / Math.max(1e-3, Math.abs(Math.cos(e))), 0.36 / Math.max(1e-3, Math.abs(Math.sin(e)))); bar(0, m, Math.cos(c) * q, m + Math.sin(c) * q); bar(Math.cos(c) * q, m + Math.sin(c) * q, Math.cos(e) * 0.27, m + Math.sin(e) * 0.27); bar(Math.cos(d) * q, m + Math.sin(d) * q, Math.cos(e) * 0.27, m + Math.sin(e) * 0.27); bar(Math.cos(e) * 0.27, m + Math.sin(e) * 0.27, Math.cos(e) * lim, m + Math.sin(e) * lim); }
    const g = quads(L); B.add(M.gold, g.rotateY(b).translate(Math.sin(b) * r, 0, Math.cos(b) * r));
  }
  // the round core inside the balcony, lit red by night, with a ring of tubes under the eave (c2018)
  B.add(M.cupIn, new CylinderGeometry(0.95, 0.95, yc - Q.balc + 0.2, 24, 1, true).translate(0, (yc + Q.balc) / 2, 0)); for (const y of [yc - 0.03, Q.balc + 1.5]) if (y > yc - 0.1) B.add(M.redTube, new TorusGeometry(1.55, 0.02, 5, 40).rotateX(Math.PI / 2).translate(0, y, 0));
  // the eave: a dentil ring, the flared twelve-sided skirt, its lit underside, the ribbed cap, the bulb, the finial
  B.add(M.gold, lathe([[rc + 0.02, yc], [rc + 0.12, yc + 0.04], [rc + 0.12, yc + 0.2]], 12, true)); for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r = 1.95; B.add(M.gold, box(-0.045, 0.045, yc + 0.06, yc + 0.16, 0, 0.07).rotateY(a).translate(Math.sin(a) * r, 0, Math.cos(a) * r)); }
  B.add(M.cupIn, lathe([[0.02, yc + 0.35], [1.2, yc + 0.3], [rc + 0.05, yc + 0.1]], 24)); B.add(M.gold, lathe([[rc + 0.1, yc + 0.18], [rc + 0.18, yc + 0.42], [2.28, yc + 0.68], [Q.re, Q.eave - 0.1], [Q.re, Q.eave], [1.9, Q.eave + 0.12], [1.62, Q.eave + 0.2]], 12, true));
  const cap = lathe([[1.62, 26.2], [1.6, 26.45], [1.46, 26.8], [1.16, 27.1], [0.78, 27.28], [0.5, 27.36], [0.42, 27.5], [0.42, 27.72], [0.5, 27.95], [0.54, 28.2], [0.48, 28.45], [0.3, 28.68], [0.12, 28.85], [0.05, 29.05]], 48), q = cap.attributes.position;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), a = Math.atan2(x, z), k = 1 - 0.035 * Math.pow(Math.abs(Math.cos(a * 6)), 8); q.setX(i, x * k); q.setZ(i, z * k); } cap.computeVertexNormals(); B.add(M.gold, cap);
  B.add(M.gold, new CylinderGeometry(0.02, 0.03, 0.75, 8).translate(0, 29.3, 0)); for (const [r, h] of [[0.09, 29.15], [0.06, 29.35]]) B.add(M.gold, new SphereGeometry(r, 10, 8).translate(0, h, 0)); B.add(M.gold, new TorusGeometry(0.17, 0.022, 6, 24).translate(0, 29.72, 0)); B.add(M.gold, new CylinderGeometry(0.018, 0.018, 0.4, 6).translate(0, 29.75, 0));
  const G = new Group(); G.name = 'minaret'; G.add(B.group((m) => m !== M.cupIn && m !== M.redTube)); return G;
}
