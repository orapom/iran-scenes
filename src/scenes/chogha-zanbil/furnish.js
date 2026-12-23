// Furnishes the finished buildings from their plans: benches of mud brick along the walls, reed mats, jars, bins of grain,
// ovens and shelves of building ornaments, always clear of the doors and with room left to walk. That such things stood in
// Elamite houses and temples is known from digs; which stood in which of these rooms is inferred (README.md, evidence table).
import { Mason, M } from './mason.js';
import { jar } from './vessels.js';
import { goods, leaf } from './stores.js';
import { lamp } from './lamps.js';
import { rng } from '../../tex.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/furnish', name: { fa: 'اثاثهٔ کاخ‌ها و نیایشگاه‌ها', en: 'Furnishing of palaces and temples' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 8, d: 4, h: 1.2 }, sources: ['README.md'], budget: { tris: 40000 },
};
// the stretches of a room's four walls that no door opens in: { side, a, b } with a..b along the wall
function free(r, doors, avoid) {
  const [x0, z0, x1, z1] = r, out = [], E = 0.7;
  const cut = (a, b, L) => { let l = [[a, b]]; for (const [p, q] of L) l = l.flatMap(([u, v]) => (q <= u || p >= v ? [[u, v]] : [[u, p], [q, v]])).filter(([u, v]) => v - u > 0.5); return l; };
  const all = [...doors, ...avoid], near = (d, side) => (side === 'N' ? d[1] < z0 + 0.9 && d[3] > z0 - 0.1 : side === 'S' ? d[3] > z1 - 0.9 && d[1] < z1 + 0.1 : side === 'W' ? d[0] < x0 + 0.9 && d[2] > x0 - 0.1 : d[2] > x1 - 0.9 && d[0] < x1 + 0.1);
  for (const side of 'NSWE') { const h = side === 'N' || side === 'S', L = all.filter((d) => near(d, side) && (h ? d[2] > x0 && d[0] < x1 : d[3] > z0 && d[1] < z1)).map((d) => (h ? [d[0] - E, d[2] + E] : [d[1] - E, d[3] + E])); for (const [a, b] of cut(h ? x0 : z0, h ? x1 : z1, L)) out.push({ side, a, b, l: b - a }); }
  return out.sort((p, q) => q.l - p.l);
}
// a frame with x along the stretch and z = 0 at the wall, the room towards -z
function onWall(m, r, f, fn) { const [x0, z0, x1, z1] = r, [x, z, d] = f.side === 'S' ? [f.a, z1, 0] : f.side === 'N' ? [f.b, z0, 180] : f.side === 'W' ? [x0, f.a, 90] : [x1, f.b, -90]; m.at(x, z, d); fn(f.l); m.back(); }
const OVEN = [[0.52, 0], [0.55, 0.3], [0.47, 0.72], [0.36, 0.86], [0.3, 0.86], [0.34, 0.5], [0, 0.3]];

// a light roof of reeds on poles along a court's wall, with mats and jars in its shade
function awning(m, l, R) {
  const n = Math.max(2, Math.round(l / 2.6)), q = m.quiet;
  for (let i = 0; i <= n; i++) m.turned(0.3 + (l - 0.4) * i / n, -3.0, [[0.1, 0], [0.085, 1.4], [0.075, 2.75], [0, 2.75]], { mat: M.wood, seg: 8 });
  m.quiet = true; m.box(0.1, l, 2.66, 2.8, -3.08, -2.94, { mat: M.wood, faces: 'EWSNu' });
  for (let x = 0.3; x < l; x += 0.65) m.box(x - 0.05, x + 0.05, 2.8, 2.9, -3.4, 0, { mat: M.wood, faces: 'EWNu', ao: 0.7 }); m.box(0, l + 0.1, 2.9, 3.0, -3.5, 0, { mat: M.reed, faces: 'EWNtu', ao: 0.8 });
  for (let x = 1; x + 2 < l; x += 2.7) m.box(x, x + 1.9, 0.02, 0.05, -2.2 - R() * 0.3, -1.1, { mat: M.reed, faces: 'EWSNt' }); m.quiet = q;
  m.box(0.4, l - 0.2, 0, 0.42, -0.5, 0, { mat: M.plaster });
}
const THINGS = {
  bench(m, l) { m.box(0.05, l - 0.05, 0, 0.42, -0.5, 0, { mat: M.gypsum, ao: 0.55 }); const q = m.quiet; m.quiet = true; m.box(0.2, Math.min(l - 0.2, 2.6), 0.42, 0.45, -0.47, -0.03, { mat: M.reed, faces: 'EWSNt', ao: 0.55 }); m.quiet = q; },
  jars(m, l, R, ao = 0.55) { const y = m.dy; m.dy = y - 0.12; for (let x = 0.42; x < Math.min(l - 0.3, 4.2); x += 0.85) jar(m, x, -0.42, 0.6 + R() * 0.12, false, ao); m.dy = y; },
  oven(m, l) { for (let x = 0.7; x < Math.min(l, 2.4); x += 1.3) m.turned(x, -0.65, OVEN, { mat: M.plaster, seg: 20, ao: 0.6 }); },
  table(m, l) { const c = l / 2; m.box(c - 0.5, c + 0.5, 0, 0.62, -0.62, -0.05, { mat: M.brick, ao: 0.6 }); for (const s of [-0.25, 0.22]) m.turned(c + s, -0.33, [[0.07, 0.62], [0.17, 0.72], [0.14, 0.72], [0, 0.66]], { mat: s < 0 ? M.glazeB : M.plaster, seg: 14, solid: false }); },
};
// kind: 'palace' | 'temple'. avoid: rectangles kept clear (stairs, podiums). First: rooms already furnished are left alone
export function furnishRooms(m, plan, { kind = 'palace', avoid = [], seed = 1 } = {}) {
  const R = rng(seed * 97 + 5); let small = 0;
  // lamps on the walls: one in a room, two or three along a hall
  for (const o of plan.rooms) {
    const r = Array.isArray(o) ? o : o.r, w = Math.min(r[2] - r[0], r[3] - r[1]), L = Math.max(r[2] - r[0], r[3] - r[1]); if (o.open || w < 1.5) continue;
    const n = L > 14 ? 3 : L > 7 ? 2 : 1, f = free(r, plan.doors, []).filter((s) => s.l > 0.6); for (let i = 0; i < n && f.length; i++) { const s = f[i % Math.min(2, f.length)], u = n === 1 ? 0.5 : (i + 0.6) / (n + 0.2); onWall(m, r, s, (l) => lamp(m, l * u, 0, 180, 1.8, Math.min(8, 4 + w))); }
  }
  plan.rooms.forEach((o, i) => {
    const r = Array.isArray(o) ? o : o.r, [x0, z0, x1, z1] = r, w = Math.min(x1 - x0, z1 - z0), L = Math.max(x1 - x0, z1 - z0); if (o.open && o.name && kind === 'palace' && w > 8) { const f = free(r, plan.doors, avoid), s = f[0]; if (s) onWall(m, r, s, (l) => awning(m, Math.min(l - 0.4, 13), R)); f.slice(1, 4).forEach((t, k) => onWall(m, r, t, (l) => THINGS[['jars', 'oven', 'bench'][k]](m, Math.min(l, 6), R, 1))); return; }
    if (o.open || w < 1.7 || (kind === 'temple' && o.name && !/store|انبار/i.test(o.name.en + o.name.fa)) || /passage/i.test(o.name?.en || '')) return;
    const f = free(r, plan.doors, avoid), use = (k, s) => s && onWall(m, r, s, (l) => THINGS[k](m, l, R)), hall = o.name || (w > 2.4 && L > 9); if (!f.length) return;
    if (hall) {
      use('bench', f[0]); if (w > 3) use('table', f.find((s) => s.side !== f[0].side && s.l > 1.3));
      const q = m.quiet; m.quiet = true; const lx = x1 - x0 > z1 - z0, n = Math.floor(L / 3.4); for (let k = 0; k < n; k++) { const c = (lx ? x0 : z0) + (k + 0.5) * L / n, mid = lx ? (z0 + z1) / 2 : (x0 + x1) / 2, d = lx ? [c - 1.2, mid - 0.5, c + 1.2, mid + 0.5] : [mid - 0.5, c - 1.2, mid + 0.5, c + 1.2]; if (avoid.some((a) => a[0] < d[2] && a[2] > d[0] && a[1] < d[3] && a[3] > d[1])) continue; m.box(d[0], d[2], 0.02, 0.045, d[1], d[3], { mat: M.reed, faces: 'EWSNt', ao: 0.55 }); } m.quiet = q; return;
    }
    const s = f[0], room = w > (s.side === 'N' || s.side === 'S' ? (z1 - z0 === w ? 1.9 : 0) : (x1 - x0 === w ? 1.9 : 0));   // what stands along the long wall of a narrow room would shut it
    const t = room ? s : f.find((v) => (v.side === 'N' || v.side === 'S') !== (s.side === 'N' || s.side === 'S') && v.l > 0.9); if (!t) return;
    const k = small++ % 4; if (k === 1 && kind === 'palace' && w > 2.2) use('oven', t); else if (k === 2 && room && w > 2.3 && t.l > 2.2) onWall(m, r, t, (l) => goods(m, [0, Math.min(l, 5), 0], 0, i + seed)); else if (k === 3 && w > 2.2) use('bench', t); else use('jars', t);
  });
}
// two leaves folded back against the cheeks of each arched doorway
export function leaves(m, plan, solidAt) {
  for (const [x0, z0, x1, z1, h = 2.3, arch] of plan.doors) {
    if (!arch) continue; const alongX = solidAt((x0 + x1) / 2 - (x1 - x0) / 2 - 0.05, (z0 + z1) / 2) && solidAt(x1 + 0.05, (z0 + z1) / 2), w = alongX ? x1 - x0 : z1 - z0, t = alongX ? z1 - z0 : x1 - x0, lw = Math.min(w / 2 - 0.02, t - 0.1), hh = Math.min(h - w / 2 - 0.05, 2.6); if (lw < 0.4 || hh < 1.4) continue;
    if (alongX) { leaf(m, x0 + 0.08, z0 + 0.05, 90, lw, hh, 0.03); leaf(m, x1 - 0.08, z0 + 0.05, 90, lw, hh, 0.03); } else { leaf(m, x0 + 0.05, z0 + 0.08, 0, lw, hh, 0.03); leaf(m, x0 + 0.05, z1 - 0.08, 0, lw, hh, 0.03); }
  }
}
// a few brick steps down to the ground outside a building's outer doors
export function stoops(m, B, feet) {
  const out = (x, z) => !B.outer.some(([a, b, c, d]) => x > a && x < c && z > b && z < d) && !B.rooms.some(({ r: [a, b, c, d] }) => x > a && x < c && z > b && z < d);
  for (const [x0, z0, x1, z1] of B.doors) {
    const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
    for (const [x, z, deg, w] of [[xc, z1, 90, x1 - x0], [xc, z0, -90, x1 - x0], [x1, zc, 0, z1 - z0], [x0, zc, 180, z1 - z0]]) {
      const a = deg * Math.PI / 180, dx = Math.round(Math.cos(a)), dz = Math.round(Math.sin(a)); if (!out(x + dx * 0.3, z + dz * 0.3)) continue;
      const g = feet.height(...m.world(x + dx * 1.6, z + dz * 1.6)) - m.dy; if (!(g < -0.2)) continue;
      const n = Math.ceil((0.03 - g) / 0.2), run = 0.34, h = w / 2 + 0.25; m.at(x, z, deg);
      for (let i = 0; i < n; i++) m.box(i * run, (i + 1) * run + (i ? 0 : 0.25), g - 0.8, 0.03 - (i * (0.03 - g)) / n, -h, h, { mat: M.brick, ao: 0.95 });
      m.back();
    }
  }
}
export function build() { const m = new Mason({}); furnishRooms(m, { rooms: [{ r: [0, 0, 9, 4], name: { en: 'Hall', fa: '' } }, [10, 0, 16, 3], [17, 0, 22, 3], [23, 0, 28, 3]], doors: [[4, 4, 5, 5]] }); return m.mesh(masonry({ age: 0 })); }
