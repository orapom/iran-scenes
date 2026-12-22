// The stalactite half-dome of the old courts' iwans (photo holy-shrine-of-imam-reza-mashad): rings of small tiled niches
// that follow the recess round, square at the foot and rounder with every ring, each ring leaning in over the one below
// and set half a cell off it, closing on a ribbed fan under the point of the arch.
import { BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { painter, persianArch, rectPts } from '../paint.js';
import { mats } from './mats.js';
import { SCROLL, scrolls } from './scrolls.js';
export const meta = {
  id: 'imam-reza-shrine/stalactite-hood', name: { fa: 'مقرنس نیم‌گنبد ایوان', en: 'Stalactite half-dome of an iwan' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 9, d: 6, h: 5 }, sources: ['places/imam-reza-shrine/SOURCES.md'], budget: { tris: 22000 },
};
// W wide, D deep, from height `start` to the arch's point at sp + rise; the open side is z = 0, the back z = -D
export function stalactiteHood({ W, D, start, sp, rise, tiers = 8, cell = 0.95 }) {
  const arch = persianArch(-W / 2, W / 2, 0, sp, rise).filter(([x, y]) => x >= -1e-6 && y >= sp - 1e-6).sort((p, q) => p[1] - q[1]), top = sp + rise, A = W / 2;
  const half = (y) => { if (y <= sp) return A; for (let i = 1; i < arch.length; i++) if (arch[i][1] >= y) { const [p, q] = [arch[i - 1], arch[i]], t = (y - p[1]) / (q[1] - p[1] || 1); return p[0] + (q[0] - p[0]) * t; } return 0; };
  const curve = (k) => { // the ring at the foot of tier k, evenly spaced points by share of its length
    const t = k / tiers, y = start + (top - start) * (0.93 * t), a = Math.max(0.35, half(y) - (y > sp ? 0.04 : 0)), d = D * (0.35 * (a / A) + 0.65 * Math.sqrt(Math.max(0, 1 - (0.93 * t) ** 2.4))), m = 2 + 9 * Math.max(0, 1 - t * 2.2) ** 2, P = [], L = [0];
    for (let i = 0; i <= 160; i++) { const h = i / 160 * Math.PI, c = Math.cos(h), s = Math.sin(h); P.push([a * Math.sign(c) * Math.abs(c) ** (2 / m), -d * Math.abs(s) ** (2 / m)]); if (i) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); }
    return { y, len: L[160], at: (s) => { const q = Math.max(0, Math.min(1, s)) * L[160]; let i = 1; while (i < 160 && L[i] < q) i++; const u = (q - L[i - 1]) / (L[i] - L[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; } }; };
  const C = Array.from({ length: tiers + 1 }, (_, k) => curve(k)), out = [], NU = 6, NV = 5;
  const patch = (f, nu, nv, col, uv) => { const P = [], K = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; P.push(...f(u, v)); const c = col(u, v); K.push(c, c, c); U.push(...uv(u, v)); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, c, b, b, c, d); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('color', new Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); out.push(g.toNonIndexed()); };
  for (let k = 0; k < tiers; k++) { const lo = C[k], hi = C[k + 1], n = Math.max(5, Math.round(lo.len / (cell * (1 - 0.35 * k / tiers)))), off = k % 2 ? 0.5 : 0, H = hi.y - lo.y;
    for (let i = -(k % 2); i < n; i++) { const s0 = Math.max(0, (i + off) / n), s1 = Math.min(1, (i + 1 + off) / n); if (s1 - s0 < 0.01) continue; const w = lo.len * (s1 - s0);
      // each niche: hollow in the middle, its hood curving in to the ring above; the edges come down as a point between two
      const f = (u, v) => { const e = Math.abs(2 * u - 1), s = s0 + (s1 - s0) * u, p = lo.at(s), q = hi.at(s), arc = 1 - Math.sqrt(Math.max(0, 1 - v * v)), lean = Math.min(1, arc + 0.55 * e ** 3 * (1 - v)), deepen = w * 0.2 * (1 - e * e) * Math.sin(Math.PI * Math.min(1, 0.25 + v * 0.75)); const x = p[0] + (q[0] - p[0]) * lean, z = p[1] + (q[1] - p[1]) * lean, l = Math.hypot(x / A, z / D) || 1; const g = Math.min(1, s / 0.05, (1 - s) / 0.05), y = lo.y + H * (v - 0.3 * g * e ** 4 * (1 - v)), X = x + x / A / l * deepen * 0.6;
        return [g < 1 ? Math.sign(X) * (Math.abs(X) * g + (half(y) + 0.02) * (1 - g)) : X, y, Math.min(0, z + z / D / l * deepen * 0.6)]; };   // the ends lie on the arch itself
      patch(f, NU, NV, (u, v) => { const e = Math.abs(2 * u - 1); return 0.5 + 0.5 * e ** 2 * (1 - 0.35 * v) + 0.18 * (1 - v) * (1 - e); }, (u, v) => [((i + 4 + k) % 4 + 0.03 + u * 0.94) / 4, 0.02 + v * 0.96]); } }
  const L = C[tiers], n = 12; for (let i = 0; i < n; i++) { const f = (u, v) => { const [x, z] = L.at((i + u) / n), e = Math.abs(2 * u - 1), t = v; return [x * (1 - t), L.y + (top - 0.03 - L.y) * Math.sin(t * Math.PI / 2) + 0.1 * (1 - e) * (1 - t), z * (1 - t)]; }; patch(f, 4, 3, (u, v) => 0.72 + 0.28 * Math.abs(2 * u - 1) * (1 - v), (u, v) => [((i % 2 ? 1 : 3) + 0.05 + u * 0.9) / 4, 0.1 + v * 0.8]); }
  return mergeGeometries(out);
}
// four niches side by side, each a framed tile panel: a pale edge, a ground of its own, a stem with leaves and a flower
const GROUND = { abbasi: ['#2f4f9c', '#d8b44a', '#2f4f9c', '#7f9cc4'], mosaic: ['#1c3f8c', '#1f8a9c', '#b8862e', '#1c3f8c'], tile: ['#26428c', '#3b93a6', '#26428c', '#c39a45'], brick: ['#3d4f8a', '#7fa3ac', '#3d4f8a', '#8a7aa0'] };
export function hoodTile(K, look) {
  return K.memo('stalactite-tile-' + look, () => { const p = painter(1024, 256, 4, 1, 0, 17), pal = SCROLL[look] || SCROLL.tile, G = GROUND[look] || GROUND.tile; for (let i = 0; i < 4; i++) { scrolls(p, i, i + 1, 0, 1, { bg: G[i], stem: '#e9e2cc', leaves: ['#efeadd', G[i] === '#d8b44a' ? '#2f4f9c' : '#d8b44a', '#efeadd', '#5fb0bd'], flower: pal.flower, S: 0.2, seed: 60 + i }); p.stroke(rectPts(i + 0.035, i + 0.965, 0.035, 0.965), '#ece6d4', 0.07); p.stroke(rectPts(i + 0.09, i + 0.91, 0.09, 0.91), G[(i + 1) % 4], 0.03); }
    const t = new CanvasTexture(p.ca); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; });
}
export function build(ctx) { const K = mats(ctx), G = new Group(), m = new Mesh(stalactiteHood({ W: 9, D: 6, start: 0, sp: 1, rise: 4 }), new MeshStandardMaterial({ map: hoodTile(K, 'abbasi'), vertexColors: true, roughness: 0.45, side: 2 })); G.add(m); G.name = meta.id; return G; }
