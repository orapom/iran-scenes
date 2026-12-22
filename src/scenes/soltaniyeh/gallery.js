// The open gallery round the third storey: three pointed arches a face behind pale carved sill panels, their frames of
// blue tile whole on the north faces and all but gone on the others, a 3.4 m corridor behind with its own small
// openings and doors, and over it the famous vaults, plastered and painted red with cream strapwork, one star to a bay.
import { Group, Mesh, Vector2, Float32BufferAttribute } from 'three';
import { rng } from '../../tex.js';
import { AG, GT, CORR, ACORE, T8, HG, HC, archPts, archRise, slab, wall, plate, prism, ring, faceM, at, box, merge, worldUV, fromPos } from './plan.js';
import { shared } from './shared.js';
import { BRICK_M, TILE_M } from './tex.js';

export const meta = {
  id: 'soltaniyeh/gallery', name: { fa: 'ایوان‌های گرداگرد گنبد', en: 'The open gallery' }, kind: 'building-part', place: 'soltaniyeh', made: 'code',
  size: { w: 40.4, d: 40.4, h: 7.3 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 26000 },
};
// the arches on every face: [middle, springing, half-width]
export const GA = [[0, 21.65, 2.02], [-4.5, 22.3, 1.2], [4.5, 22.3, 1.2]];
const EF = 0.3, SILL = 1.1;
export const TILED = { 0: 1, 1: 0.9, 7: 0.94 };   // how much of its tile each face keeps

export function build(ctx) {
  const S = shared(ctx), r = rng(1310), R = (a, b) => a + r() * (b - a);
  const brick = [], inner = [], tile = [], sill = [], rope = [], red = [], redUV = [], sg = 2 * AG * T8;
  for (let k = 0; k < 8; k++) {
    const M = faceM(k, AG), keep = TILED[k] ?? 0.14;
    brick.push(slab(sg, HG, HC, GT, GA.map(([cx, y0, a]) => archPts(cx, y0, a, EF, 14, HG + SILL))).applyMatrix4(M));
    for (const [cx, y0, a] of GA) {
      // the sill panel: a pale slab with a raised border, and the coping behind it
      sill.push(box(2 * a - 0.02, SILL - 0.12, 0.1, at(M, cx, HG + SILL / 2, 0.0)));
      for (const y of [HG + 0.1, HG + SILL - 0.06]) sill.push(box(2 * a + 0.06, 0.12, 0.16, at(M, cx, y, 0.02)));
      for (const s of [-1, 1]) sill.push(box(0.12, SILL - 0.1, 0.14, at(M, cx + s * (a - 0.05), HG + SILL / 2, 0.02)));
      const x0 = cx - a - 0.4, x1 = cx + a + 0.4, top = y0 + archRise(a, EF) + 0.5, arc = archPts(cx, y0, a + 0.04, EF, 14), mid = 14;
      if (keep > 0.5) for (const s of [-1, 1]) {
        // a rope of cobalt and turquoise along the arch, and
        // a spandrel each side of the arch's point, then the strip down beside the opening to the sill
        const pts = s < 0 ? [new Vector2(x0, y0), ...arc.slice(0, mid + 1), new Vector2(cx, top), new Vector2(x0, top)] : [...arc.slice(mid), new Vector2(x1, y0), new Vector2(x1, top), new Vector2(cx, top)];
        tile.push(plate(pts, null, 0.04).applyMatrix4(at(M, 0, 0, -0.012)));
        { const o = s < 0 ? archPts(cx, y0, a + 0.2, EF, 14).slice(0, mid + 1) : archPts(cx, y0, a + 0.2, EF, 14).slice(mid), q = s < 0 ? arc.slice(0, mid + 1) : arc.slice(mid); rope.push(plate([...o, ...q.reverse()].map((v) => new Vector2(v.x, v.y)), null, 0.05).applyMatrix4(at(M, 0, 0, -0.006))); }
        const low = r() < keep * 0.8 ? HG + SILL : HG + SILL + R(0.4, 2);
        tile.push(box(0.36, y0 - low, 0.04, at(M, s < 0 ? x0 + 0.18 : x1 - 0.18, (y0 + low) / 2, 0.008)));
      } else {
        // the bed of plaster the tile was set in, with a few rags of tile along the arch
        for (let i = 0; i < arc.length - 1; i++) if (r() < 0.3) { const p = arc[i], q = arc[i + 1], w = R(0.1, 0.26), dx = p.x - cx, u = Math.hypot(dx, p.y - y0 + 0.6) || 1, ox = dx / u * w, oy = (p.y - y0 + 0.6) / u * w; tile.push(plate([p, q, new Vector2(q.x + ox, q.y + oy), new Vector2(p.x + ox, p.y + oy)].map((v) => new Vector2(v.x, v.y)), null, 0.03).applyMatrix4(at(M, 0, 0, -0.012))); }
      }
      // thin raised brick frame round the whole panel
      for (const s of [-1, 1]) brick.push(box(0.09, top - HG + 0.1, 0.07, at(M, s < 0 ? x0 - 0.05 : x1 + 0.05, (top + HG) / 2, 0.02)));
      brick.push(box(x1 - x0 + 0.2, 0.09, 0.07, at(M, cx, top + 0.05, 0.02)));
    }
    for (const x of [-6.9, 6.9]) for (const y of [21.2]) if (r() < 0.8) inner.push(box(0.22, 0.6, 0.03, at(M, x, y, 0)));
    // the corridor: back wall with a blind arch and small doors, a rib between the bays, a painted vault over each bay
    const zc = -GT - CORR / 2, span = CORR / 2, yS = HG + 4.0, edges = [-(AG + zc) * T8 - 0.1, -2.75, 2.75, (AG + zc) * T8 + 0.1], pr = archPts(0, yS, span, 0.3, 9);
    const g = [];
    for (let b = 0; b < 3; b++) for (let i = 0; i < pr.length - 1; i++) {
      const p = pr[i], q = pr[i + 1], n = 6, v0 = i / (pr.length - 1), v1 = (i + 1) / (pr.length - 1);
      for (let j = 0; j < n; j++) {
        // each bay swells up a little in its middle, as a shallow domical vault
        const u0 = j / n, u1 = (j + 1) / n, X = (u) => edges[b] + (edges[b + 1] - edges[b]) * u, Y = (pt, u, v) => pt.y + 0.55 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
        const P = [[X(u0), Y(p, u0, v0), zc + p.x], [X(u1), Y(p, u1, v0), zc + p.x], [X(u1), Y(q, u1, v1), zc + q.x], [X(u0), Y(q, u0, v1), zc + q.x]], T = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
        for (const id of [0, 2, 1, 0, 3, 2]) { g.push(...P[id]); redUV.push(...T[id]); }
      }
    }
    red.push(fromPos(g).applyMatrix4(M));
    for (const x of [-2.75, 2.75]) {   // the transverse arch between two bays
      const o = archPts(0, yS - 0.05, span, 0.3, 9, HG), i2 = archPts(0, yS - 0.05, span - 0.32, 0.3, 9, HG);
      const g = plate([...o, ...i2.reverse()].map((v) => new Vector2(v.x, v.y)), null, 0.5); g.rotateY(Math.PI / 2); g.translate(x - 0.25, 0, zc); inner.push(g.applyMatrix4(M));
    }
    const B = faceM(k, ACORE), hw = ACORE * T8;
    inner.push(wall(-hw, hw, HG, yS + 0.3, 0.3, [archPts(0, HG + 2.4, 1.1, 0.3, 8, HG + 0.3), archPts(-4.4, HG + 1.5, 0.42, 0.3, 6, HG + 0.02), archPts(4.4, HG + 1.5, 0.42, 0.3, 6, HG + 0.02)]).applyMatrix4(at(B, 0, 0, 0.3)));
  }
  inner.push(prism(ACORE + 0.02, HG, HC, 8, false));
  const G = new Group(); G.name = meta.id;
  const add = (g, mat, scale) => { if (scale) worldUV(g, scale); const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; G.add(m); return m; };
  add(merge(brick), S.mat.brick, 1 / BRICK_M); add(merge(inner), S.mat.gallery, 1 / BRICK_M); add(merge(tile), S.mat.tile, 1 / TILE_M); add(merge(rope), S.mat.cornice, 1 / TILE_M / 0.6); add(merge(sill), S.mat.sill, 1 / 1.2);
  const rg = merge(red); rg.setAttribute('uv', new Float32BufferAttribute(redUV, 2)); add(rg, S.mat.vault);
  const fl = add(ring(ACORE, AG - GT + 0.05, HG + 0.02, 1), S.mat.galleryFloor, 1 / S.PAVE_M); G.userData.floor = fl;
  return G;
}
