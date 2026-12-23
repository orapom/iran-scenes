// What lay in the storerooms and stood in the two temples inside the first stage. The excavators list grain, timber, pottery,
// building ornaments (glazed plaques and knobs) and door leaves in the storerooms, and rods of coloured glass from the door of
// a temple of Inshushinak (NOTES.md#stage-rooms). How they were stacked, and the temples' tables and image, are inferred.
import { Mason, M } from './mason.js';
import { jar } from './vessels.js';
import { rng } from '../../tex.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/stores', name: { fa: 'کالای انبارها و وسایل نیایشگاه', en: 'Stores and temple furnishings' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 6, d: 1, h: 2.6 }, sources: ['NOTES.md#stage-rooms'], budget: { tris: 30000 },
};
const KNOB = [[0.17, 0], [0.19, 0.03], [0.15, 0.06], [0.06, 0.09], [0.055, 0.2], [0.09, 0.25], [0.08, 0.31], [0, 0.34]];   // a glazed wall knob set down on its plate
export const IMAGE = [[0.2, 0], [0.22, 0.07], [0.17, 0.35], [0.15, 0.5], [0.17, 0.65], [0.06, 0.72], [0.085, 0.81], [0.06, 0.91], [0, 0.95]];   // a veiled shape: no image of the god is known
const bowl = (r, y) => [[r * 0.5, y], [r, y + r * 0.7], [r * 0.86, y + r * 0.7], [0, y + r * 0.25]];

// a door leaf standing open or leaning: planks and cross battens; glass: strips of blue and white glass rods in it
export function leaf(m, x, z, deg, w, h, y, glass) {
  const q = m.quiet; m.quiet = true; m.at(x, z, deg); m.box(0, w, y + 0.03, y + h, -0.035, 0.035, { mat: M.wood, faces: 'EWSNt', ao: 0.7 });
  for (const v of [0.14, 0.5, 0.84]) m.box(0.02, w - 0.02, y + h * v, y + h * v + 0.14, -0.065, 0.065, { mat: glass ? M.gold : M.wood, faces: 'EWSNtu', ao: 0.7 });
  if (glass) for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.48], [0.56, 0.82]]) for (let i = 0; i < 9; i++) { const p = 0.1 + (w - 0.2) * i / 9; m.box(p, p + (w - 0.2) / 9 - 0.012, y + h * a, y + h * b, s > 0 ? 0.035 : -0.055, s > 0 ? 0.055 : -0.035, { mat: i % 2 ? M.blue : M.gypsum, faces: s > 0 ? 'S' : 'N', ao: 0.7 }); }
  m.back(); m.quiet = q;
}
const block = (m, a, b, y, z0, z1, h) => m.each((g, f) => g.box(f, a, b, z0, z1, y + h));   // one plain solid for a heap of small things

const KINDS = {
  jars(m, a, b, z, y, R) { const d = m.dy; m.dy = d + y - 0.12; for (let x = a + 0.42; x < b - 0.3; x += 0.86) jar(m, x, z - 0.42, 0.66 + R() * 0.08); m.dy = d; },
  grain(m, a, b, z, y, R) {   // bins of mud brick, filled
    for (let x = a; x + 1.5 < b + 0.05; x += 1.62) { const h = 0.75, t = 0.12, z0 = z - 0.8; m.box(x, x + 1.5, y, y + h, z0, z0 + t, { mat: M.plaster, ao: 0.55 }); m.box(x, x + t, y, y + h, z0 + t, z, { mat: M.plaster, ao: 0.55 }); m.box(x + 1.5 - t, x + 1.5, y, y + h, z0 + t, z, { mat: M.plaster, ao: 0.55 }); m.box(x + t, x + 1.5 - t, y, y + h - 0.12 - R() * 0.2, z0 + t, z, { mat: M.reed, faces: 't', ao: 0.6 }); }
  },
  timber(m, a, b, z, y, R) { const L = Math.min(b - a, 3.6), q = m.quiet; block(m, a, a + L, y, z - 0.75, z, 0.6); m.quiet = true; for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const d = R() * 0.25; m.box(a + d, a + L - R() * 0.3, y + r * 0.19, y + r * 0.19 + 0.17, z - 0.75 + r * 0.09 + i * 0.185, z - 0.58 + r * 0.09 + i * 0.185, { mat: M.wood, ao: 0.6 }); } m.quiet = q; },
  plaques(m, a, b, z, y, R) {  // square glazed plaques in stacks, knobs in front of them
    const q = m.quiet; for (let x = a + 0.05; x + 0.5 < b; x += 0.62) { const n = 4 + Math.floor(R() * 9); block(m, x, x + 0.5, y, z - 0.55, z - 0.05, n * 0.075); m.quiet = true; for (let i = 0; i < n; i++) { const e = (R() - 0.5) * 0.05; m.box(x + e, x + 0.5 + e, y + i * 0.075, y + i * 0.075 + 0.062, z - 0.55 + e, z - 0.05 + e * 0.5, { mat: M.brick, top: i === n - 1 ? M.plaque : M.brick, ao: 0.6 }); } m.quiet = q; }
    for (let x = a + 0.3; x < b - 0.2; x += 0.52) m.turned(x, z - 0.82, KNOB.map(([r, h]) => [r, h + y]), { mat: R() < 0.5 ? M.glazeB : M.glazeG, seg: 12, ao: 0.7, solid: false });
  },
  leaves(m, a, b, z, y, R) { for (let x = a + 0.05; x + 1.2 < b; x += 1.35) { block(m, x, x + 1.2, y, z - 0.34, z, 2); for (let i = 0; i < 2; i++) leaf(m, x + R() * 0.08, z - 0.1 - i * 0.13, 0, 1.15, 2.15 + R() * 0.15, y); } },
};
const ORDER = ['jars', 'grain', 'plaques', 'timber', 'leaves'];
// one storeroom, its goods along the outer wall (z): each store keeps mostly one or two kinds
export function goods(m, [a, b, z], y, seed) {
  const R = rng(seed * 31 + 7), L = b - a - 0.5, n = Math.max(1, Math.round(L / 3.6)), w = L / n;
  for (let i = 0; i < n; i++) KINDS[ORDER[(seed + i * 2) % ORDER.length]](m, a + 0.2 + i * w, a + 0.2 + (i + 1) * w - 0.55, z, y, R);
}
function table(m, x, z, y, k = 1) { m.box(x - 0.42 * k, x + 0.42 * k, y, y + 0.7 * k, z - 0.3 * k, z + 0.3 * k, { mat: M.plaque, ao: 0.6, lamp: 0.6 }); m.turned(x, z, bowl(0.2, y + 0.7 * k), { mat: M.gold, seg: 16, solid: false }); }
export function shrine(m, kind, [a, z0, b, z1], y) {
  const zc = (z0 + z1) / 2, band = (o) => { const q = m.quiet; m.quiet = true; m.box(a, b, y + 1.15, y + 1.5, z0, z0 + 0.03, { mat: M.blue, faces: 'S', ao: 0.55, lamp: 0.4, foot: y }); if (!o) m.box(a, b, y + 1.15, y + 1.5, z1 - 0.03, z1, { mat: M.blue, faces: 'N', ao: 0.55, lamp: 0.4, foot: y }); m.quiet = q; };
  if (kind === 'vestibule') { m.box(a, b, y, y + 0.4, z0, z0 + 0.45, { mat: M.gypsum, ao: 0.5 }); return; }
  if (kind === 'fore') { band(); m.box(a + 0.6, b - 0.6, y, y + 0.42, z0, z0 + 0.5, { mat: M.gypsum, ao: 0.5 }); m.dy = y - 0.12; jar(m, (a + b) / 2, z1 - 0.32, 0.5); m.dy = 0; return; }
  if (kind === 'B') { band(); leaf(m, a + 0.04, 43.0, -62, 1.05, 2.15, y, true); table(m, b - 0.7, z0 + 0.5, y); table(m, b - 0.7, z1 - 0.35, y); return; }
  if (kind === 'niche') { band(); m.box(b - 1.5, b, y, y + 0.34, z0, z1, { mat: M.plaque, ao: 0.6, lamp: 0.7 }); m.box(b - 1.0, b, y + 0.34, y + 0.95, zc - 0.7, zc + 0.7, { mat: M.gypsum, ao: 0.6, lamp: 0.7 }); m.turned(b - 0.5, zc, IMAGE.map(([r, h]) => [r * 1.15, h * 1.15 + y + 0.95]), { mat: M.gold, seg: 18, lamp: 0.5 }); for (const s of [-1.05, 1.05]) m.turned(b - 0.5, zc + s, bowl(0.2, y + 0.34), { mat: M.gold, seg: 16 }); return; }
  // A: the image against the outer wall, across from the fore-room's door but not in line with it
  band(true); const x = (a + b) / 2 - 1; m.box(x - 0.9, x + 0.9, y, y + 0.5, z1 - 0.9, z1, { mat: M.gypsum, ao: 0.55, lamp: 0.6 }); m.turned(x, z1 - 0.45, IMAGE.map(([r, h]) => [r, h + y + 0.5]), { mat: M.gold, seg: 18, lamp: 0.5 }); table(m, b - 0.8, z1 - 0.5, y);
}
export function build() { const m = new Mason({}); goods(m, [0, 9, 0], 0, 1); leaf(m, 10, 0, 0, 1.1, 2.2, 0, true); table(m, 12, 0, 0); return m.mesh(masonry({ age: 0 })); }
