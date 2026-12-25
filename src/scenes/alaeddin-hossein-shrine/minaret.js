// A minaret (two stand at the ends of the front; photo c2015-minaret, sizes PLAN.md#minarets): a round shaft 2.6 m
// across on a pale stone foot, a band of sura al-Qadr over it, tiled in yellow and navy lozenges on turquoise, the band of sura al-Zalzala (minarets.js) between two
// scroll bands, three tiers of tiled muqarnas, the balcony on twelve gilded columns with pierced panels, a flared
// twelve-sided eave, a ribbed cap with its small bulb and finial. Built round its own axis at the origin, y from the court.
import { CylinderGeometry, Group, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { MINARET } from './plan.js';
import { shared } from './context.js';
import { Bag, box, quads } from './kit.js';
import { LOZ } from './minaret-tiles.js';
import { rings } from './muqarnas.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/minaret', name: { fa: 'گلدسته', en: 'Minaret' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 5.1, d: 5.1, h: 30 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#minarets', 'places/alaeddin-hossein-shrine/NOTES.md#minarets'],
  budget: { tris: 40000 },
};

const lathe = (p, n = 48, flat = false) => { let g = new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), n, n === 12 ? Math.PI / 12 : 0); if (flat) { g = g.toNonIndexed(); g.computeVertexNormals(); } return g; };
export function build(ctx) {
  const { M } = shared(ctx), Q = MINARET, B = new Bag('minaret'), [b0, b1] = Q.band;
  // the foot, the band at the shaft's base, the shaft
  // pale stone, smooth, with a moulding of a round, a hollow and a flat band at its head (dh-minaret-east-low)
  B.add(M.plinth, lathe([[Q.foot + 0.012, 0], [Q.foot, 0.02], [Q.foot, 1.17], [Q.foot + 0.022, 1.185], [Q.foot + 0.03, 1.205], [Q.foot + 0.022, 1.225], [Q.foot + 0.008, 1.235], [Q.foot + 0.016, 1.28], [Q.foot + 0.04, 1.32], [Q.foot + 0.078, 1.345], [Q.foot + 0.082, 1.35], [Q.foot + 0.084, 1.435], [Q.foot + 0.074, 1.45], [Q.r0, 1.455]]));
  const shaft = lathe([[Q.r0, 1.44], [Q.r0, 6], [Q.r0 - 0.03, 12], [Q.r1, b0 - 0.17]], 56), u = shaft.attributes.uv, p = shaft.attributes.position, n = LOZ.n;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * n - 0.258, (p.getY(i) - 2.74) / LOZ.h);   // a yellow column 21 degrees from the front, the lowest navy lozenges cut in half by the strip of stars (dh-front-night2, dh-west-above)
  B.add(M.shaft, shaft); 
  const ring = (mat, y0, y1, r, uv) => { const g = lathe([[r, y0], [r, y1]], 56), a = g.attributes.uv; for (let i = 0; i < a.count; i++) { const [x, v] = uv(a.getX(i), a.getY(i)); a.setXY(i, x, v); } B.add(mat, g); };
  ring(M.wgNavy, b0 - 0.2, b1 + 0.2, Q.r1 + 0.004, (x, v) => [x, v]);   // the shaft's own body behind the written band: until pass 20 one saw the sky through the joints over and under it
  for (const [y0, y1] of [[b0 - 0.19, b0], [b1, b1 + 0.19]]) ring(M.vine, y0, y1, Q.r1 + 0.02, (x, v) => [x * 13, v]);
  // from below, measured on dh-west-above and dh-front-night2: brick on end, turquoise vine, the written band (minarets.js), vine, a yellow roll, white stars on navy
  for (const [y0, y1] of [[1.55, 1.72], [2.333, 2.51]]) ring(M.budVine, y0, y1, Q.r0 + 0.014, (x, v) => [x * 20, v]); ring(M.mold, 1.45, 1.55, Q.r0 + 0.016, (x, v) => [v, x * 2 * Math.PI * Q.r0]); ring(M.starStrip, 2.575, 2.74, Q.r0 + 0.012, (x, v) => [x * 52, v]);
  B.add(M.footYellow, lathe([[Q.r0, 2.51], [Q.r0 + 0.02, 2.52], [Q.r0 + 0.026, 2.5425], [Q.r0 + 0.02, 2.565], [Q.r0, 2.575]], 56));
  // the muqarnas, the check band under the balcony
  const y = (k) => Q.muq[0] + (Q.muq[1] - Q.muq[0]) * k; rings(B, M.muq, y);
  const chk = lathe([[Q.rb - 0.02, Q.muq[1]], [Q.rb, Q.muq[1] + 0.03], [Q.rb, Q.balc]], 12, true), cu = chk.attributes.uv, cp = chk.attributes.position; for (let i = 0; i < cu.count; i++) cu.setXY(i, cu.getX(i) * 48, (cp.getY(i) - Q.muq[1]) / (Q.balc - Q.muq[1])); B.add(M.check, chk); B.add(M.plinth, new CylinderGeometry(Q.rb, Q.rb, 0.04, 12, 1, false, Math.PI / 12).translate(0, Q.balc, 0));
  // twelve columns with stepped capitals, pierced panels between them
  const rc = 1.86, yc = 25.12;
  for (let i = 0; i < 12; i++) {
    const a = (i + 0.5) / 12 * Math.PI * 2, X = Math.sin(a) * rc, Z = Math.cos(a) * rc, put = (g) => B.add(M.gold, g.rotateY(a).translate(X, 0, Z));
    put(new CylinderGeometry(0.052, 0.054, yc - Q.balc, 8).translate(0, (yc + Q.balc) / 2, 0)); [[0.062, 0.085, 0.43], [0.072, 0.105, 0.34], [0.088, 0.128, 0.25], [0.105, 0.15, 0.15]].forEach(([r0, r1, d], q) => put(new CylinderGeometry(r1, r0, q === 3 ? 0.15 : 0.1, 8, 1, false, q % 2 ? Math.PI / 8 : 0).toNonIndexed().translate(0, yc - d + (q === 3 ? 0.075 : 0.05), 0)));   // cut prisms in four rows, each turned against the one below (c2015-minaret at full size)
    const b = (i + 1) / 12 * Math.PI * 2, w = rc * Math.sin(Math.PI / 12) - 0.05, r = rc * Math.cos(Math.PI / 12), L = [], y0 = Q.balc + 0.06, y1 = Q.balc + 0.78, m = (y0 + y1) / 2, t = 0.012, bar = (x0, ya, x1, yb, e = t) => { const l = Math.hypot(x1 - x0, yb - ya), nx = -(yb - ya) / l * e, ny = (x1 - x0) / l * e; L.push([[x0 - nx, ya - ny, 0], [x1 - nx, yb - ny, 0], [x1 + nx, yb + ny, 0], [x0 + nx, ya + ny, 0], [0, 0, 1], [[0, 0], [0, 1], [1, 1], [1, 0]]]); };
    bar(-w, y0, w, y0, 0.02); bar(-w, y1, w, y1, 0.02); bar(-w, y0, -w, y1, 0.015); bar(w, y0, w, y1, 0.015);
    for (let k = 0; k < 10; k++) { const c = k / 10 * Math.PI * 2, d = (k + 1) / 10 * Math.PI * 2, e = (k + 0.5) / 10 * Math.PI * 2, q = 0.19, lim = Math.min(w / Math.max(1e-3, Math.abs(Math.cos(e))), 0.36 / Math.max(1e-3, Math.abs(Math.sin(e)))); bar(0, m, Math.cos(c) * q, m + Math.sin(c) * q); bar(Math.cos(c) * q, m + Math.sin(c) * q, Math.cos(e) * 0.27, m + Math.sin(e) * 0.27); bar(Math.cos(d) * q, m + Math.sin(d) * q, Math.cos(e) * 0.27, m + Math.sin(e) * 0.27); bar(Math.cos(e) * 0.27, m + Math.sin(e) * 0.27, Math.cos(e) * lim, m + Math.sin(e) * lim); }
    const g = quads(L); B.add(M.gold, g.rotateY(b).translate(Math.sin(b) * r, 0, Math.cos(b) * r));
  }
  // open all round: one sees the sky through it; a post like the others stands in the middle (c2015-minaret enlarged). Under the eave a ring of tubes, red by night (c2018), with small red and green bulbs (dh-minaret-east-up)
  { const y1 = yc + 0.3, put = (g) => B.add(M.gold, g); put(new CylinderGeometry(0.052, 0.054, y1 - Q.balc, 8).translate(0, (y1 + Q.balc) / 2, 0)); [[0.062, 0.085, 0.43], [0.072, 0.105, 0.34], [0.088, 0.128, 0.25], [0.105, 0.15, 0.15]].forEach(([r0, r1, d], q) => put(new CylinderGeometry(r1, r0, q === 3 ? 0.15 : 0.1, 8, 1, false, q % 2 ? Math.PI / 8 : 0).toNonIndexed().translate(0, y1 - d + (q === 3 ? 0.075 : 0.05), 0))); }
  B.add(M.redTube, new TorusGeometry(1.55, 0.02, 5, 40).rotateX(Math.PI / 2).translate(0, yc - 0.03, 0)); for (let i = 0; i < 24; i++) { const a = (i + 0.35) / 24 * Math.PI * 2; B.add(i % 2 ? M.bulbG : M.bulbR, new SphereGeometry(0.03, 8, 6).translate(Math.sin(a) * 1.55, yc - 0.085, Math.cos(a) * 1.55)); }
  // the eave: a dentil ring, the flared twelve-sided skirt, its lit underside, the ribbed cap, the bulb, the finial
  B.add(M.gold, lathe([[rc + 0.02, yc], [rc + 0.12, yc + 0.04], [rc + 0.12, yc + 0.2]], 12, true)); for (let i = 0; i < 12; i++) for (let j = 0; j < 11; j++) for (const q of [0, 1]) { const a = (i + 1) / 12 * Math.PI * 2, s = 2 * (rc + 0.1) * Math.sin(Math.PI / 12), r = (rc + 0.1) * Math.cos(Math.PI / 12) + q * 0.045; B.add(M.gold, new CylinderGeometry(0.052, 0.03, 0.085, 4).toNonIndexed().translate(((j + 0.5 + q * 0.5) / 11 - 0.5) * s, yc + 0.045 + q * 0.085, r).rotateY(a)); }   // two rows of small prisms, one half a step on from the other
  B.add(M.lanternTop, lathe([[0.02, yc + 0.36], [1.0, yc + 0.27], [rc + 0.05, yc + 0.1]], 12, true)); B.add(M.gold, lathe([[rc + 0.1, yc + 0.18], [rc + 0.115, yc + 0.28], [rc + 0.15, yc + 0.4], [rc + 0.215, yc + 0.52], [rc + 0.31, yc + 0.63], [rc + 0.44, yc + 0.72], [rc + 0.58, yc + 0.78], [Q.re, Q.eave - 0.1], [Q.re, Q.eave], [1.9, Q.eave + 0.12], [1.62, Q.eave + 0.2]], 12, true));
  const cap = lathe([[1.62, 26.2], [1.6, 26.45], [1.46, 26.8], [1.16, 27.1], [0.78, 27.28], [0.5, 27.36], [0.42, 27.5], [0.42, 27.72], [0.5, 27.95], [0.54, 28.2], [0.48, 28.45], [0.3, 28.68], [0.12, 28.85], [0.05, 29.05]], 48), q = cap.attributes.position;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), a = Math.atan2(x, z), k = 1 - 0.035 * Math.pow(Math.abs(Math.cos(a * 6)), 8); q.setX(i, x * k); q.setZ(i, z * k); } cap.computeVertexNormals(); B.add(M.gold, cap);
  B.add(M.gold, new CylinderGeometry(0.02, 0.03, 0.75, 8).translate(0, 29.3, 0)); for (const [r, h] of [[0.09, 29.15], [0.06, 29.35]]) B.add(M.gold, new SphereGeometry(r, 10, 8).translate(0, h, 0)); B.add(M.gold, new TorusGeometry(0.17, 0.022, 6, 24).translate(0, 29.72, 0)); B.add(M.gold, new CylinderGeometry(0.018, 0.018, 0.4, 6).translate(0, 29.75, 0));
  const G = new Group(); G.name = 'minaret'; G.add(B.group((m) => m !== M.lanternTop && m !== M.redTube)); return G;
}
