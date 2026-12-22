// The cornice over the gallery: a band of star-and-cross tile, a row of projecting muqarnas niches between pale plaster
// brackets, stepped courses of brick above, then the roof. Tiled on the three north faces (with gaps where niches have
// fallen); elsewhere the tile is gone and the plaster and brick bed shows. The broken units differ on every face.
import { Group, Mesh } from 'three';
import { rng } from '../../tex.js';
import { AG, T8, HC, HM, HR, DOME, archPts, wall, slab, prism, ring, faceM, at, box, merge, worldUV, fromPos } from './plan.js';
import { shared } from './shared.js';
import { BRICK_M, TILE_M } from './tex.js';

export const meta = {
  id: 'soltaniyeh/cornice', name: { fa: 'قطاربندی مقرنس بام', en: 'The muqarnas cornice' }, kind: 'building-part', place: 'soltaniyeh', made: 'code',
  size: { w: 42, d: 42, h: 5.2 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 30000 },
};
const TILED = [1, 0.62, 0.05, 0, 0, 0, 0.05, 0];

export function build(ctx) {
  const S = shared(ctx), r = rng(777), R = (a, b) => a + r() * (b - a), brick = [], tile = [], plaster = [], sg = 2 * AG * T8;
  for (let k = 0; k < 8; k++) {
    const M = faceM(k, AG), n = 13, w = sg / n, y0 = HC + 0.72, y1 = HM;
    brick.push(slab(sg, HC, HR, 0.8).applyMatrix4(M), box(sg + 0.05, 0.1, 0.12, at(M, 0, HC - 0.03, 0.02)));
    // tiled units run together: whole stretches survive or are lost (from the ends of the face inward on 1 and 7)
    for (let i = 0; i < n; i++) {
      const x = -sg / 2 + (i + 0.5) * w, edge = Math.min(i, n - 1 - i) / (n / 2), has = k === 7 ? i < 2 || i > n - 2 : r() < TILED[k] + (TILED[k] > 0.1 && TILED[k] < 0.9 ? (0.45 - edge) * 1.1 : 0), gone = !has && k !== 0 && (k > 1 || r() < 0.62);
      // the flat band: one polygon panel a unit in a plaster frame
      (has ? tile : plaster).push(box(w * 0.98, 0.66, 0.06, at(M, x, HC + 0.38, has ? 0.02 : 0.0)));
      if (has) { plaster.push(box(0.07, 0.66, 0.08, at(M, x - w / 2, HC + 0.38, 0.025))); }
      if (gone) { if (r() < 0.12) plaster.push(box(w * R(0.4, 0.9), R(0.2, 0.5), R(0.08, 0.3), at(M, x, y0 + R(0.1, 0.8), 0.05))); continue; }
      // the niche: a pointed hollow leaning out 0.75 m by its top, its two horns the brackets
      const U = 8, V = 6, H = y1 - y0, d = R(0.62, 0.78), brk = r() < (k ? 0.16 : 0.05) ? R(0.5, 0.8) : 1;
      const P = (i2, j2) => { const u = i2 / U * 2 - 1, v = j2 / V, a = Math.abs(u), lip = Math.pow(v, 1.25) * d, hollow = 1 - 0.8 * Math.pow(1 - a, 0.55) * (1 - 0.55 * Math.pow(v, 5)); return [x + u * w / 2, y0 + v * H * brk, lip * hollow]; };
      const inn = [], horn = [];
      for (let j = 0; j < V; j++) for (let i2 = 0; i2 < U; i2++) { const a = P(i2, j), b = P(i2 + 1, j), c = P(i2 + 1, j + 1), e = P(i2, j + 1); (i2 === 0 || i2 === U - 1 ? horn : inn).push(...a, ...b, ...c, ...a, ...c, ...e); }
      (has ? tile : plaster).push(fromPos(inn).applyMatrix4(M)); plaster.push(fromPos(horn).applyMatrix4(M));
      // its hood: a pointed opening in a thin pale frame that leans out with it, small stalactites between two hoods
      { const f = wall(-w / 2, w / 2, 0, H * brk, 0.09, [archPts(0, H * 0.42, w * 0.36, 0.3, 6, 0.06)].filter(() => brk === 1)), p = f.attributes.position; for (let q = 0; q < p.count; q++) p.setZ(q, p.getZ(q) + 0.04 + Math.pow(Math.max(0, p.getY(q) / H), 0.9) * d); f.computeVertexNormals(); (has && r() < 0.35 ? tile : plaster).push(f.applyMatrix4(at(M, x, y0, 0))); }
      if (r() < 0.85) for (const [q, s] of [[0.5, 0.2], [0.24, 0.13]]) plaster.push(box(s, 0.24, s, at(M, x - w / 2, y0 + H * q, d * q * 0.95 + 0.06)));
      brick.push(box(w * 1.01, 0.1, d, at(M, x, y0 + H * brk + 0.04, d / 2)));
    }
    // stepped courses, their edges broken
    for (const [p, a, b] of [[0.8, HM + 0.02, HM + 0.2], [0.6, HM + 0.2, HM + 0.36], [0.3, HM + 0.36, HR + 0.02], [0.05, HR, HR + 0.22], [-0.25, HR + 0.2, HR + 0.42]]) for (let x = -sg / 2 - p * 0.41; x < sg / 2 + p * 0.41 - 0.05;) {
      const L = Math.min(sg / 2 + p * 0.41 - x, R(0.7, 2.6)), q = p - (r() < 0.1 ? R(0.03, 0.15) : 0);
      if (r() < 0.985) brick.push(box(L, b - a, 0.9, at(M, x + L / 2, (a + b) / 2, q - 0.45))); x += L;
    }
    // where the muqarnas is gone, four corbelled courses carry the eaves
    if (k > 1) for (const [y, p] of [[HC + 0.62, 0.12], [HC + 0.92, 0.26], [HC + 1.22, 0.42], [HC + 1.5, 0.58]]) { const a = k === 7 ? sg * (0.5 - 1 / n) : sg / 2, b = k === 7 ? sg * (0.5 - 2 / n) : sg / 2; brick.push(box(a + b + (k === 7 ? 0 : p * 0.8), 0.16, p, at(M, (a - b) / 2, y, p / 2))); }
  }
  brick.push(ring(DOME.r - 0.4, AG - 0.1, HR + 0.04, 1));
  // the roof rises to the drum: two low steps, then the brick drum under the tile band
  const step = (r0, y0, y1, n, r1) => { brick.push(prism(r0, y0, y1, n, false)); const pos = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, q = r0 / Math.cos(Math.PI / n), P = (t, r) => [Math.sin(t) * r, y1, Math.cos(t) * r]; pos.push(...P(a, r1), ...P(b, q), ...P(b, r1), ...P(a, r1), ...P(a, q), ...P(b, q)); } brick.push(fromPos(pos)); };
  step(DOME.r + 1.0, HR, HR + 0.7, 16, DOME.r); step(DOME.r + 0.35, HR + 0.6, HR + 1.5, 32, DOME.r); step(DOME.r + 0.03, HR + 1.4, DOME.y0 + 0.02, 48, DOME.r - 0.3); step(DOME.r + 0.16, DOME.y0 - 0.32, DOME.y0 - 0.1, 48, DOME.r);
  const G = new Group(); G.name = meta.id;
  const add = (l, mat, s) => { const g = merge(l); worldUV(g, s); const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; G.add(m); };
  add(brick, S.mat.brick, 1 / BRICK_M); add(tile, S.mat.cornice, 1 / TILE_M); add(plaster, S.mat.plaster, 1 / BRICK_M);
  return G;
}
