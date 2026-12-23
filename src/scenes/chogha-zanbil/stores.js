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
  jars(m, a, b, z, y, R) { const d = m.dy; m.dy = d + y - 0.12; for (let x = a + 0.42; x < b - 0.3; x += 0.86) jar(m, x, z - 0.42, 0.66 + R() * 0.08, false, 0.55); m.dy = d; },
  grain(m, a, b, z, y, R) {   // bins of mud brick, filled
    for (let x = a; x + 1.5 < b + 0.05; x += 1.62) { const h = 0.75, t = 0.12, z0 = z - 0.8; m.box(x, x + 1.5, y, y + h, z0, z0 + t, { mat: M.plaster, ao: 0.55 }); m.box(x, x + t, y, y + h, z0 + t, z, { mat: M.plaster, ao: 0.55 }); m.box(x + 1.5 - t, x + 1.5, y, y + h, z0 + t, z, { mat: M.plaster, ao: 0.55 }); m.box(x + t, x + 1.5 - t, y, y + h - 0.12 - R() * 0.2, z0 + t, z, { mat: M.reed, faces: 't', ao: 0.6 }); }
  },
  timber(m, a, b, z, y, R) { const L = Math.min(b - a, 3.6), q = m.quiet; block(m, a, a + L, y, z - 0.75, z, 0.6); m.quiet = true; for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const d = R() * 0.25; m.box(a + d, a + L - R() * 0.3, y + r * 0.19, y + r * 0.19 + 0.17, z - 0.75 + r * 0.09 + i * 0.185, z - 0.58 + r * 0.09 + i * 0.185, { mat: M.wood, ao: 0.6 }); } m.quiet = q; },
  plaques(m, a, b, z, y, R) {  // square glazed plaques in stacks, knobs in front of them
    const q = m.quiet; for (let x = a + 0.05; x + 0.5 < b; x += 0.62) { const n = 4 + Math.floor(R() * 9); block(m, x, x + 0.5, y, z - 0.55, z - 0.05, n * 0.075); m.quiet = true; for (let i = 0; i < n; i++) { const e = (R() - 0.5) * 0.05; m.box(x + e, x + 0.5 + e, y + i * 0.075, y + i * 0.075 + 0.062, z - 0.55 + e, z - 0.05 + e * 0.5, { mat: M.brick, top: i === n - 1 ? M.plaque : M.brick, ao: 0.6 }); } m.quiet = q; }
    for (let x = a + 0.3; x < b - 0.2; x += 0.52) m.turned(x, z - 0.82, KNOB.map(([r, h]) => [r, h + y]), { mat: R() < 0.5 ? M.glazeB : M.glazeG, seg: 12, ao: 0.7, solid: false });
  },
  leaves(m, a, b, z, y, R) { for (let x = a + 0.05; x + 1.2 < b; x += 1.35) { block(m, x, x + 1.2, y, z - 0.34, z, 2); for (let i = 0; i < 2; i++) leaf(m, x + R() * 0.08, z - 0.1 - i * 0.13, 0, 1.15, 2.15 + R() * 0.15, y); } },
  baskets(m, a, b, z, y, R) {   // round baskets of reed, some heaped with grain
    for (let x = a + 0.4; x < b - 0.25; x += 0.78) { const r = 0.27 + R() * 0.08, h = 0.34 + R() * 0.16, zz = z - 0.42 - R() * 0.06; m.turned(x, zz, [[r * 0.8, y], [r, y + h * 0.6], [r * 0.96, y + h], [r * 0.88, y + h], [r * 0.5, y + h + (R() < 0.6 ? 0.07 : -0.1)], [0, y + h + (R() < 0.6 ? 0.1 : -0.1)]], { mat: M.reed, seg: 16, ao: 0.6 }); }
  },
  small(m, a, b, z, y, R) {     // small pots and bowls on a low bench of mud brick
    m.box(a, b - 0.1, y, y + 0.4, z - 0.45, z, { mat: M.plaster, ao: 0.55 }); const q = m.quiet; m.quiet = true;
    for (let x = a + 0.18; x < b - 0.25; x += 0.3 + R() * 0.1) { const r = 0.09 + R() * 0.05, h = r * (1.6 + R()), c = y + 0.4; m.turned(x, z - 0.23 + (R() - 0.5) * 0.12, R() < 0.35 ? bowl(r * 1.1, c) : [[r * 0.6, c], [r, c + h * 0.4], [r * 0.85, c + h * 0.75], [r * 0.4, c + h * 0.9], [r * 0.52, c + h], [0, c + h * 0.8]], { mat: R() < 0.15 ? M.glazeB : M.clay, seg: 12, ao: 0.65, solid: false }); } m.quiet = q;
  },
};
const ORDER = ['jars', 'grain', 'plaques', 'timber', 'leaves'], ACROSS = ['small', 'baskets', 'jars'];   // (the shallow things stand on the other side, so that one can pass)
// one storeroom, its goods along the outer wall (z): each store keeps mostly one or two kinds
export function goods(m, [a, b, z], y, seed) {
  const R = rng(seed * 31 + 7), L = b - a - 0.5, n = Math.max(1, Math.round(L / 3.6)), w = L / n;
  for (let i = 0; i < n; i++) KINDS[ORDER[(seed + i * 2) % ORDER.length]](m, a + 0.2 + i * w, a + 0.2 + (i + 1) * w - 0.55, z, y, R);
}
// a second, shallower row along the inner wall (z, seen from the other side), between a and b
export function across(m, [a, b, z], y, seed) {
  const R = rng(seed * 17 + 3), l = b - a - 0.4; if (l < 1.2) return;
  const n = Math.max(1, Math.round(l / 3)), w = l / n; m.at((a + b) / 2, z, 180); for (let i = 0; i < n; i++) KINDS[ACROSS[(seed + i) % 3]](m, -l / 2 + i * w, -l / 2 + (i + 1) * w - 0.25, 0, y, R); m.back();
}
function table(m, x, z, y, k = 1) { m.box(x - 0.42 * k, x + 0.42 * k, y, y + 0.7 * k, z - 0.3 * k, z + 0.3 * k, { mat: M.plaque, ao: 0.6, lamp: 0.6 }); m.turned(x, z, bowl(0.2, y + 0.7 * k), { mat: M.gold, seg: 16, solid: false }); }
// the god's image under its cloth: only the covered shape and a gold circlet show (what it looked like is not known)
const DRAPE = [[0.24, 0], [0.245, 0.05], [0.2, 0.3], [0.175, 0.5], [0.19, 0.62], [0.2, 0.685], [0.17, 0.735], [0.09, 0.775], [0.078, 0.8], [0.098, 0.86], [0.1, 0.92], [0.075, 0.975], [0, 0.995]], CIRC = [[0.106, 0.885], [0.112, 0.9], [0.112, 0.925], [0.104, 0.94]];
export function image(m, x, z, k, y) { for (const [P, mat] of [[DRAPE, M.cloth], [CIRC, M.gold]]) m.turned(x, z, P.map(([r, h]) => [r * k, h * k + y]), { mat, seg: 24, lamp: 0.5, ao: 0.62, solid: mat === M.cloth }); }
export function shrine(m, kind, [a, z0, b, z1], y) {
  const zc = (z0 + z1) / 2, band = (o) => { const q = m.quiet; m.quiet = true; m.box(a, b, y + 1.15, y + 1.5, z0, z0 + 0.03, { mat: M.blue, faces: 'S', ao: 0.55, lamp: 0.4, foot: y }); if (!o) m.box(a, b, y + 1.15, y + 1.5, z1 - 0.03, z1, { mat: M.blue, faces: 'N', ao: 0.55, lamp: 0.4, foot: y }); m.quiet = q; };
  if (kind === 'vestibule') { m.box(a, b, y, y + 0.4, z0, z0 + 0.45, { mat: M.gypsum, ao: 0.5 }); return; }
  if (kind === 'fore') { band(); m.box(a + 0.6, b - 0.6, y, y + 0.42, z0, z0 + 0.5, { mat: M.gypsum, ao: 0.5 }); m.dy = y - 0.12; jar(m, (a + b) / 2, z1 - 0.32, 0.5, false, 0.55); m.dy = 0; return; }
  if (kind === 'B') { band(); leaf(m, a + 0.04, 43.0, -62, 1.05, 2.15, y, true); table(m, b - 0.7, z0 + 0.5, y); table(m, b - 0.7, z1 - 0.35, y); return; }
  if (kind === 'niche') { band(); m.box(b - 1.5, b, y, y + 0.34, z0, z1, { mat: M.plaque, ao: 0.6, lamp: 0.7 }); m.box(b - 1.0, b, y + 0.34, y + 0.95, zc - 0.7, zc + 0.7, { mat: M.gypsum, ao: 0.6, lamp: 0.7 }); image(m, b - 0.5, zc, 1.3, y + 0.95); for (const s of [-1.05, 1.05]) m.turned(b - 0.5, zc + s, bowl(0.2, y + 0.34), { mat: M.gold, seg: 16 }); return; }
  // A: the image against the outer wall, across from the fore-room's door but not in line with it
  band(true); const x = (a + b) / 2 - 1; m.box(x - 0.9, x + 0.9, y, y + 0.5, z1 - 0.9, z1, { mat: M.gypsum, ao: 0.55, lamp: 0.6 }); image(m, x, z1 - 0.45, 1.3, y + 0.5); table(m, b - 0.8, z1 - 0.5, y);
}
export function build() { const m = new Mason({}); goods(m, [0, 9, 0], 0, 1); leaf(m, 10, 0, 0, 1.1, 2.2, 0, true); table(m, 12, 0, 0); return m.mesh(masonry({ age: 0 })); }
