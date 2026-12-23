// Muqarnas as staggered nets of hanging cups, for any plan: the gilded hood of the gold iwan of Najaf seen from below (photo a13).
// Every cell is a cup that bulges forward under the next tier: a polished band, half round in plan, hangs along its front
// edge; behind the band the cup opens upward and turns dark; between two cups a pair of ribs runs down and back to one foot,
// which stands on the middle of the cup below. (scallops.js is the other kind: scoops hollowed into a corbelled wall.)
//
//   cups({ lines: [t => [x, z], ...N+1], ys: [y0 .. yN], counts: [n0 .. nN-1], bulge: 0.2, band: 0.12 })
//     lines[k](t): plan position of the foot of tier k at t = 0..1, lines[k + 1] stands forward of it; counts[k]: cups in tier k
//     (n and n + 1 by turns stagger them); where two lines lie closer than `min` the wall runs on, plain.
//     bulge: how far a cup swells before its line, as a share of its width; band: height of its edge in metres; seg: facets
//     net: true: closed tiers of true pointed niches over the same lines (muqarnas-vault.js; `cells`, `depth`, `facets`, `light`; uv then 0..1 over a cell of muqSheets)
//   Returns non-indexed, flat-shaded geometry: `color` = occlusion (dark up in the cups, bright on bands and ribs), uv = 0..1 over a cell.
import { BufferGeometry, Float32BufferAttribute, Mesh, DoubleSide } from 'three';
import { shrineShared } from './context.js';
import { muqarnasNet } from './muqarnas-vault.js';
import { goldMaterial } from './gold.js';
import { shelf } from './scallops.js';

export const meta = {
  id: 'shared/muqarnas-cups', name: { fa: 'مقرنس کاسه‌ای', en: 'Muqarnas in tiers of hanging cups' },
  kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 4.06, d: 1.7, h: 3.7 },
  sources: ['src/lib/shrine/SOURCES.md', 'places/imam-ali-shrine/NOTES.md#gold-iwan'],
  budget: { tris: 24000 },
};

export function cups(o) {
  if (o.net) return muqarnasNet(o);
  const { lines, ys, counts } = o, seg = o.seg ?? 8, bulge = o.bulge ?? 0.3, bh = o.band ?? 0.12, min = o.min ?? 0.07, dark = o.dark ?? 0.05, P = [], C = [], U = [];
  const tri = (a, b, c) => { for (const q of [a, b, c]) { P.push(q[0], q[1], q[2]); C.push(q[3], q[3], q[3]); U.push(q[4], q[5]); } }, quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  for (let k = 0; k < counts.length; k++) {
    const back = lines[k], front = lines[k + 1], y0 = ys[k], y1 = ys[k + 1], H = y1 - y0, n = counts[k];
    for (let i = 0; i < n; i++) {
      const a = front(i / n), b = front((i + 1) / n), w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; let prev = null;
      for (let j = 0; j <= seg; j++) {
        const x = -Math.cos(Math.PI * j / seg), t = (i + 0.5 + x * 0.5) / n, B = back(t), F = front(t), gx = F[0] - B[0], gz = F[1] - B[1], g = Math.hypot(gx, gz), e = Math.sqrt(Math.max(0, 1 - x * x)), u = (x + 1) / 2, has = g > min;
        if (!has) { const c = [[...pt(B, 0), y0], [...pt(B, 0), y1]].map(([px, pz, y], q) => [px, y, pz, 0.92, u, q]); if (prev && prev.plain) quad(prev[0], c[0], c[1], prev[1]); c.plain = true; if (prev && !prev.plain) quad([prev[0][0], y0, prev[0][2], 0.6, u, 0], c[0], c[1], prev[prev.length - 1]); prev = c; continue; }
        const nx = gx / g, nz = gz / g, sw = Math.min(bulge * w, g * 0.55) * e, at = (q, out, y, ao, v) => [B[0] + gx * q + nx * out, y, B[1] + gz * q + nz * out, ao, u, v];
        const rib = (h) => Math.pow(h, 0.62), hollow = (h) => rib(h) * (1 - Math.pow(e, 0.75)) + 0.02 * e, yb = y1 - bh, s = [];
        // the cup's inside, from the foot of the ribs up behind the band; then the band itself, and the shelf over it
        for (const h of [0, 0.22, 0.45, 0.66]) s.push(at(hollow(h), 0, y0 + (yb - y0) * h / 0.66, (1 - e) * 0.85 + e * (0.5 - 0.62 * h) + dark, h));
        s.push(at(Math.max(hollow(0.8), 0.3 * e), 0, y1 - bh * 0.35, dark + 0.4 * (1 - e), 0.8), at(0.9 + 0.1 * (1 - e), sw - 0.05 * e, y1 - 0.012, dark + 0.2, 0.85));
        s.push(at(1, sw - 0.03 * e, yb, 0.35, 0.86), at(1, sw, yb, 1, 0.88), at(1, sw + 0.012 * e, y1, 1, 0.97), at(0.6, 0, y1 + 0.004, 0.5, 1));
        if (prev && prev.plain) quad(prev[0], s[0], s[s.length - 1], prev[1]); else if (prev) for (let m = 0; m < s.length - 1; m++) quad(prev[m], s[m], s[m + 1], prev[m + 1]);
        prev = s;
      }
    }
  }
  function pt(q) { return [q[0], q[1]]; }
  const G = new BufferGeometry(); G.setAttribute('position', new Float32BufferAttribute(P, 3)); G.setAttribute('color', new Float32BufferAttribute(C, 3)); G.setAttribute('uv', new Float32BufferAttribute(U, 2)); G.computeVertexNormals(); return G;
}

// alone in the part viewer: the gilded tiers of an iwan's hood, on a straight wall
export function build(ctx) {
  const S = shrineShared(ctx), lines = [0, 1, 2, 3, 4].map((k) => (t) => [-2 + 4 * t, k * 0.3]), m = goldMaterial(S, null, { color: 0xe2ab4e, rough: 0.17, flood: 0.5, key: 'cups' }); m.vertexColors = true; m.side = DoubleSide;
  const h = new Mesh(cups({ lines, ys: [0, 0.4, 0.8, 1.2, 1.6], cells: 7, depth: 0.5, net: true }), m); h.position.y = 2; h.castShadow = h.receiveShadow = true; const G = shelf(h, 2, 1.6, 1.2); G.userData.applyColors = (c, night) => { S.setNight(night); S.dress(G, night); }; return G;
}
