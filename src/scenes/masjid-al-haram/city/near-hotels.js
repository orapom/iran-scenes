// The hotels and the palace that stand round the plazas, on their surveyed outlines (gates/survey.js BUILDINGS), each with its own
// front as photos show it (city-06, 08, 30; gates-15, 22; halls-31, 33): the beige hotel with blue windows and rows of
// arches on the south, the white marble ones hung with brown wooden bays on the south-west, the grey-brown ribbed block
// before the King Fahd gate, the striped tower and the palace on its rock on the south-east. No names, no signs.
import { Group, Matrix4, Mesh } from 'three';
import { rng } from '../../../tex.js';
import { BUILDINGS } from '../gates/survey.js';
import { hookNight } from '../gates/materials.js';
import { CityKit, orient, offset } from './kit.js';
import { cityMaterial } from './material.js';
import { tower } from './towers.js';
import { crown } from './hotel-crown.js';

export const meta = {
  id: 'masjid-al-haram/near-hotels', name: { fa: 'هتل‌های کنار میدان‌ها', en: 'The hotels round the plazas' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 830, d: 470, h: 160 }, sources: ['places/masjid-al-haram/notes/city.md#hotels'], budget: { tris: 45000 },
};
const HOW = {
  210564288: { sheet: 'beige', tint: '#fff6ea', trim: '#e9d6b8', arcade: true, lit: 0.3, light: 'flood', step: 41, rows: true, pier: 13.6 },
  210564287: { sheet: 'beige', tint: '#fff2e2', trim: '#e6d2b4', arcade: true, lit: 0.3, light: 'flood', step: 41, rows: true, pier: 13.6 },
  142133165: { sheet: 'ribbed', tint: '#fff6ea', trim: '#c6b69e', arcade: true, lit: 0.3 },
  142133172: { sheet: 'ribbed', tint: '#ffeacb', trim: '#ecdcc0', lit: 0.3 }, 663986640: { sheet: 'beige', low: true, arcade: true, tint: '#fff6ea' }, 187609534: { sheet: 'beige', low: true },
  142133166: { sheet: 'beige', tint: '#fff3dc', trim: '#ecdcbf', low: true, arcade: true, lit: 0.12, light: 'flood' }, 671335646: { sheet: 'grid', low: true, arcade: true, lit: 0.35, light: 'flood', trim: '#ecd9c2' },
};
const MARBLE = new Set([539477577, 660801228, 660801229, 660801979, 660801980]), OF_COMPLEX = new Set([958867184, 958867189, 457669754, 457669755, 457669758, 457669759]);

// What stands out of the white hotels' fronts (city-08): the wooden bays hung two and three storeys high on some of the window
// stacks, each on its corbel under a small cornice; the stone strips at the corners and between the blocks, with the
// shadow gap beside them. Only on the sides one sees from the mosque.
function dress(k, q, y0, y1, seed) {
  const r = rng(Math.floor(seed * 9973) + 3), n = q.length, H = 3.4, storeys = Math.floor((y1 - 9 - y0) / H);
  for (let i = 0; i < n; i++) {
    const a = q[i], b = q[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 5) continue;
    const tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, nx = -tz, nz = tx, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (nx * mx + nz * mz > 0.25 * Math.hypot(mx, mz)) continue;
    const w = Math.max(1, Math.round(l / 3.8)), cell = l / w, m = k.m, box = (s0, s1, h0, h1, d, col) => k.box('fronts', s0, s1, h0, h1, 0, d, col, '');
    k.m = new Matrix4().set(tx, 0, nx, a[0], 0, 1, 0, 0, tz, 0, nz, a[1], 0, 0, 0, 1);
    k.set('plain', 'flood', 0); for (let c = 0; c <= w; c++) if (c === 0 || c === w || c % 5 === 0) { const s = c * cell, e = c === 0 ? 0.75 : c === w ? -0.75 : 0; box(s + e - 0.72, s + e + 0.72, y0, y1 - 9, 0.42, '#e4dfd5'); if (c && c < w) box(s + 0.72, s + 1.02, y0, y1 - 9, 0.03, '#77726a'); }
    for (let c = 0; c < w; c++) {
      if (c % 5 === 0 || c % 5 === 4 && r() < 0.6) continue; let j = storeys - [0, 3, 0, 4][c % 4] - (r() < 0.3 ? 1 : 0);   // the first hangs under the top storey
      while (j > 1) {
        const t = r() < 0.8 ? 2 : 3, s = (c + 0.5) * cell - 0.02, h1 = y0 + j * H - 0.55, h0 = Math.max(y0 + 1, h1 - t * H + 0.5), d = 0.95;
        k.set('timber', 'flood', 0.3);
        for (const [p, u] of [[[[s - 1.2, d], [s + 1.2, d]], 2.4], [[[s - 1.2, 0], [s - 1.2, d]], 0.8], [[[s + 1.2, d], [s + 1.2, 0]], 0.8]]) { const [[x0, z0], [x1, z1]] = p; k.quad('fronts', [x0, h0, z0], [x1, h0, z1], [x1, h1, z1], [x0, h1, z0], '#ffffff', [[0, 0], [u, 0], [u, t * 3.4], [0, t * 3.4]]); }
        k.set('plain', 'flood', 0); box(s - 1.4, s + 1.4, h1, h1 + 0.28, d + 0.22, '#8a5840'); k.set('plain', 'glow', 0); box(s - 1.15, s + 1.15, h1 + 0.28, h1 + 1.0, 0.05, '#e4dfd5'); k.set('plain', 'flood', 0); k.box('fronts', s - 1.15, s + 1.15, h0 - 0.3, h0, 0, d - 0.15, '#6b4330', '');
        j -= t + 3 + Math.floor(r() * 4);
      }
    }
    k.m = m;
  }
}

export function build(ctx) {
  const k = new CityKit(), g = new Group(); g.name = 'near-hotels'; let i = 0;
  for (const [id, , y1, p] of BUILDINGS) {
    if (OF_COMPLEX.has(id)) continue; const seed = 0.13 + (i++ * 0.619) % 0.8;
    if (!MARBLE.has(id)) { tower(k, p, 0, y1, { seed, ...HOW[id] }); continue; }
    // white marble: an arcaded podium of two tall storeys, the shaft, a top storey of small arches under a pierced parapet
    const q = orient(p); k.seed(seed).set('arches', 'flood', 0.8).walls(offset(q, 1.2), 0, 10, '#f1ece4', 4.2); k.set('marble', 'flood', 0.3).walls(offset(q, 1.2), 10, 23.4, '#f6e6d6', 3.8); k.set('plain', 'flood', 0).band(offset(q, 1.2), [[0, 9.7], [0.7, 10], [0.7, 10.8], [0, 11.2]], '#e9e3d8').band(offset(q, 1.2), [[0, 23], [0.8, 23.6], [0.8, 24.4], [-1.2, 24.8]], '#e9e3d8');
    k.set('marble', 'flood', 0.2 + seed * 0.3).walls(q, 23, y1 - 9, '#ffffff', 3.8); k.set('lunettes', 'flood', 0.45).walls(q, y1 - 9, y1 + 1.2, '#ffffff', 3.8); k.set('plain', 'flood', 0).band(q, [[0, y1 - 9.3], [0.35, y1 - 9.1], [0.35, y1 - 8.8], [0, y1 - 8.6]], '#e6e0d4').band(q, [[0, y1 + 0.9], [0.25, y1 + 1], [0.25, y1 + 1.4], [-0.5, y1 + 1.4], [-0.5, y1]], '#e2dcd0').roof(q, y1 + 0.1, '#cbc5b9');
    dress(k, q, 23.4, y1, seed); if (id === 539477577) crown(k, y1);
    const c = q.reduce((a, r) => [a[0] + r[0] / q.length, a[1] + r[1] / q.length], [0, 0]); k.set('plain', 'dark', 0).block(c[0], c[1], 9, 7, y1, 6, '#ddd6c9', 0.5); k.block(c[0] + 6, c[1] - 5, 4, 3, y1, 3, '#b9b3a7', 0.5);
  }
  const m = new Mesh(k.geometry('fronts'), cityMaterial(ctx)); m.castShadow = true; m.name = 'near-hotels:fronts'; g.add(m); return hookNight(g, ctx);
}
