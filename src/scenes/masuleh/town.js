// The town: every house of the plan built with the house kit (houses.js) at the place worked out for it (place.js), the
// bazaar's shops and awnings, the hotel and the walled yard, the stairs in the lanes, stone walls under the lanes,
// street lamps and the poles and wires along the roads. Deterministic: the same town every time.
import { Vector3 } from 'three';
import { Geo } from './geo.js';
import { ROADS, COURT } from './plan.js';
import { sample, inPoly } from './lines.js';

const UP = new Vector3(0, 1, 0), STONE = [0.3, 0.285, 0.25];

export function* buildTown(env, { G, T, P }) {
  const { walls, roofs, wins, kit, r, R, pick, lampList, folk } = env, over = new Geo();   // over: what hangs overhead (awnings, wires): not walked on
  const suv = (f, x, y, z) => f === 't' ? [x / 2, z / 2] : [(x + z) / 2, y / 2], buv = kit.ruvB;
  const lane = (h) => { const [x, z] = h.at(0, 2.2), p = G.nearPath(x, -z, 7); return p ? p.d : 99; };

  let n = 0; for (const h of P.list) {
    if (++n % 24 === 0) yield;
    if (h.kind === 'shrine' || h.kind === 'talar') continue;
    if (h.kind === 'yard') { yard(h); continue; }
    if (h.kind === 'hotel' || h.kind === 'hall') {
      const pale = h.kind === 'hotel' ? [0.8, 0.72, 0.5] : [0.66, 0.6, 0.48];
      kit.house(h, { plain: true, metal: true, tint: pale, lamp: 0.9 }); continue;
    }
    const shop = h.kind === 'shop', d = lane(h), m = h.opt.includes('m');
    const rec = kit.house(h, { shop: shop || (d < 3 && r() < 0.12), gallery: shop, plain: shop || h.w < 6 || m, ruin: h.kind === 'ruin', metal: m, lamp: shop ? 0 : d < 5 ? 0.55 : 0.2 });
    if (shop) awnings(rec, h.i % 3 === 0);
    else retain(h);
  }

  // cloth and tarpaulin on poles over the shopfronts, overlapping into one broken run (flickr022, page188)
  function awnings(h) {
    for (const g of [roofs, over]) g.setFrame(new Vector3(h.xc, h.yb, h.z0), h.Rv, UP, h.Fv);
    for (let x = -h.w / 2 + R(0, 0.5); x < h.w / 2 - 1;) {
      const aw = Math.min(R(2.2, 4.6), h.w / 2 - x + 0.4), y0 = R(2.5, 2.85), dp = R(1.8, 3.4), y1 = y0 - R(0.25, 0.7), sag = R(0.08, 0.25), ac = pick([[0.2, 0.36, 0.66], [0.26, 0.44, 0.72], [0.5, 0.53, 0.56], [0.58, 0.58, 0.56], [0.36, 0.42, 0.5], [0.46, 0.48, 0.5], [0.66, 0.65, 0.6]]);
      const n = 5, at = (i, k) => { const t = i / n, s = k / 2; return [x + aw * t, y0 + (y1 - y0) * s - sag * Math.sin(Math.PI * t) * Math.sin(Math.PI * Math.min(1, s + 0.2)), 0.05 + dp * s]; };
      for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const c = ac.map((v) => v * R(0.88, 1.08)); kit.quadN(over, at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), [0, 0.96, 0.28], [[0, 0], [0.3, 0], [0.3, 0.3], [0, 0.3]], c); kit.quadN(over, at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), [0, -0.96, -0.28], [[0, 0], [0.3, 0], [0.3, 0.3], [0, 0.3]], c.map((v) => v * 0.55)); }
      for (const px of [x + 0.1, x + aw - 0.1]) over.box(px - 0.04, px + 0.04, 0, y1, dp - 0.1, dp - 0.02, 'fblr', buv, () => [0.2, 0.16, 0.12]);
      // goods set out under it: low benches and baskets
      if (r() < 0.75) { const bw = Math.min(aw - 0.4, R(1, 2.4)), bx = x + 0.2; over.box(bx, bx + bw, 0, 0.55, 0.25, 0.95, 'fblrt', buv, (f) => f === 't' ? pick([[0.5, 0.2, 0.14], [0.55, 0.42, 0.2], [0.3, 0.38, 0.2], [0.24, 0.3, 0.45]]) : [0.24, 0.17, 0.1]); }
      const p = roofs.w(x + aw / 2, y1 - 0.25, dp * 0.45); if (r() < 0.8) lampList.push([p[0], p[1], p[2], R(0.4, 0.62), 1]);
      if (r() < 0.8) { const q = roofs.w(x + aw / 2 + R(-1, 1), 0, dp + R(0.3, 1.5)); if (!P.inside(q[0], q[2], 0.4)) folk.push({ x: q[0], y: T.heightAt(q[0], q[2]), z: q[2] }); }
      x += aw - R(0, 0.5);
    }
  }
  // a dry-stone wall under the lane before a house, where the ground falls away and no roof takes the lane
  function retain(h) {
    const [x, z] = h.at(0, 5.4); if (P.inside(x, z, 1) || G.nearPath(x, -z, 4) || r() < 0.12) return;
    const y1 = h.yb - 0.02, y0 = T.heightAt(x, z); if (y1 - y0 < 1.1) return;
    const [ax, az] = h.at(-h.w / 2 + R(0, 1), 3.0), [bx, bz] = h.at(h.w / 2 - R(0, 1), 3.0); if (P.inside(ax, az, 0.3) || P.inside(bx, bz, 0.3)) return;
    kit.retaining(ax, az, bx, bz, y0, y1);
  }
  // the walled concrete yard of the upper track
  function yard(h) {
    const f = (x0, x1, z0, z1, y1) => walls.box(x0, x1, -4, y1, z0, z1, 'fblrt', (q, x, y, z) => [(x + z) / 6, y / 12], () => [0.5, 0.48, 0.43], { aW: [2, 3, 0.1, 0.95] });
    walls.setFrame(new Vector3(h.x, h.yb, h.z), new Vector3(h.rx, 0, h.rz), UP, new Vector3(h.fx, 0, h.fz)); const w = h.w / 2;
    f(-w, w, -0.35, 0, 1.1); f(-w, w, -h.D, -h.D + 0.35, 2.6); f(-w, -w + 0.35, -h.D, 0, 1.8); f(w - 0.35, w, -h.D, 0, 1.8);
  }

  // ---- the stairs: wherever a walk climbs, real steps of rough stone, 17 cm high, lie along it
  const RISE = 0.17;
  for (const W of T.walks) {
    if (W.k === 'path') continue; const q = W.q, hw = W.w / 2;
    for (let i = 0; i < q.length - 1; i++) {
      const dh = W.h[i + 1] - W.h[i], steep = Math.abs(dh); if (steep < (W.k === 'steps' ? 0.12 : 0.24)) continue;
      const [x, n, dx, dn] = q[i]; if (P.inside(x, -n, -0.2) || P.inside(x + dx, -(n + dn), -0.2)) continue;
      const s = dh > 0 ? 1 : -1, b = dh > 0 ? [x, -n] : [x + dx, -(n + dn)], y0 = Math.min(W.h[i], W.h[i + 1]), k = Math.min(9, Math.max(1, Math.round(steep / RISE)));
      roofs.setFrame(new Vector3(b[0], y0, b[1]), new Vector3(-dn * s, 0, -dx * s), UP, new Vector3(-dx * s, 0, dn * s));   // climbing away along -F
      for (let j = 0; j < k; j++) { const t = R(0.8, 1.08); roofs.box(-hw, hw, -0.7, (j + 1) * steep / k + 0.03, -1.02, -j / k, 'ftlr', suv, (f) => STONE.map((c) => c * t * (f === 't' ? 1.25 : 0.72))); }
    }
    if (r() < 0.9) for (let i = 6; i < q.length; i += 9 + Math.floor(r() * 16)) { const [x, n] = q[i]; if (r() < 0.55 && !P.inside(x, -n)) folk.push({ x, y: Math.max(T.heightAt(x, -n), W.h[i]), z: -n, walk: false }); }
  }

  // ---- street lamps on posts beside the lanes and the lower road; poles and wires along the upper road
  const post = (x, z, h, arm, kind, str) => { const y = T.heightAt(x, z); over.setFrame(new Vector3(x, y, z), new Vector3(1, 0, 0), UP, new Vector3(0, 0, 1)); over.box(-0.06, 0.06, -0.3, h, -0.06, 0.06, 'fblr', buv, () => [0.17, 0.17, 0.16]); if (kind != null) { over.box(-0.05, 0.9 * arm, h - 0.08, h, -0.05, 0.05, 'fbtd', buv, () => [0.17, 0.17, 0.16]); lampList.push([x + 0.8 * arm, y + h - 0.2, z, str, kind]); } return [x, y + h, z]; };
  for (const W of T.walks) for (let i = 8 + Math.floor(r() * 12); i < W.q.length; i += 17 + Math.floor(r() * 18)) { const [x, n, dx, dn] = W.q[i], s = r() < 0.5 ? 1 : -1, X = x - dn * s * (W.w / 2 + 0.3), Z = -(n + dx * s * (W.w / 2 + 0.3)); if (!P.inside(X, Z, 0.4)) post(X, Z, 4.4, s, 0, R(0.8, 1.2)); }
  const line = (Rd, step, off, h, lamp, x0, x1) => { let prev = null; sample(Rd.p, step).forEach(([x, n, dx, dn]) => { if (x < x0 || x > x1 || Math.abs(n) > 330) { prev = null; return; } const X = x - dn * off, Z = -(n + dx * off), t = post(X, Z, h, 1, lamp ? 0 : null, 1.5); if (prev) wire(prev, t); prev = t; }); };
  function wire(a, b) { const d = new Vector3(b[0] - a[0], 0, b[2] - a[2]), l = d.length(); d.divideScalar(l); over.setFrame(new Vector3(...a), d, UP, new Vector3(-d.z, 0, d.x)); const n = 6, y = (t) => (b[1] - a[1]) * t - 0.9 * 4 * t * (1 - t); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n; for (const nz of [1, -1]) kit.quadN(over, [l * t0, y(t0) - 0.02, 0], [l * t1, y(t1) - 0.02, 0], [l * t1, y(t1) + 0.02, 0], [l * t0, y(t0) + 0.02, 0], [0, 0, nz], [[0, 0], [1, 0], [1, 1], [0, 1]], [0.05, 0.05, 0.05]); } }
  line(ROADS[0], 30, 4.7, 7, true, -320, 520); line(ROADS[1], 38, -3.6, 7, false, -330, 560); line(ROADS[2], 34, 2.6, 6, false, -40, 320);

  // ---- the bridges: the decks where the roads and the footpath cross the river
  const nr = G.nearRiver, footY = (T.heightAt(-129, 262) + T.heightAt(-140, 233)) / 2;
  for (const [p, w, hh] of [[[[-133, -275], [-129, -262], [-137, -246], [-140, -233]], 2.6, 0], ...ROADS.filter((q) => q.k === 'asphalt').map((q) => [q.p, q.w, q])]) for (const [x, n, dx, dn] of sample(p, 2)) { const v = nr(x, n, 9); if (!v || v.d > 8) continue; const rd = hh ? G.nearRoad(x, n, 3) : null, y = rd ? G.alongH(rd.item, rd.s) : footY; roofs.setFrame(new Vector3(x, Math.max(y, G.waterAt(v.s) + 2.6), -n), new Vector3(dx, 0, -dn), UP, new Vector3(dn, 0, dx)); roofs.box(-1.1, 1.1, -0.5, 0.04, -w / 2, w / 2, 'tdfb', suv, (f) => f === 't' ? [0.3, 0.29, 0.27] : [0.42, 0.4, 0.36]); for (const s of [-1, 1]) roofs.box(-1.1, 1.1, 0, 0.75, s * w / 2 - 0.1, s * w / 2 + 0.1, 'fbt', suv, () => [0.45, 0.43, 0.39]); }

  // ---- the grave slabs in the shrine's yard, set level in the paving (flickr029); plain: their texts are not known
  for (let k = 0; k < 90; k++) { const x = R(-30, -4), n = R(-64, -37); if (!inPoly(COURT, x, n) || !inPoly(COURT, x + 1, n + 0.6) || !inPoly(COURT, x - 1, n - 0.6) || P.inside(x, -n, 1.1)) continue; const pth = G.nearPath(x, n, 3); if (pth && pth.d < 0.9) continue; const y = T.heightAt(x, -n), a = 0.25 + R(-0.08, 0.08), c = pick([[0.09, 0.09, 0.1], [0.4, 0.4, 0.38], [0.16, 0.16, 0.17], [0.55, 0.52, 0.46], [0.3, 0.29, 0.27]]); roofs.setFrame(new Vector3(x, y, -n), new Vector3(Math.cos(a), 0, Math.sin(a)), UP, new Vector3(-Math.sin(a), 0, Math.cos(a))); roofs.box(-0.85, 0.85, -0.3, 0.07, -0.36, 0.36, 'fblrt', suv, (f) => f === 't' ? c : c.map((v) => v * 0.6)); }
  return { over };
}
