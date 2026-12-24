// The floors cut before a tomb (part 9): the upper one, level with the portico; the step in the rock down to the lower court, 5.4 m (north) and 4.7 m (south); the stairs beside it. Satellite, photographs.
// Today: on the northern tomb a flight of rough masonry on the left, built in 1955 by the Institute that dug here, and the visitors' steel flight on the right; on the southern one of masonry on the right. As built NO stair at either: there was no way
// up from the lower to the upper floor (Sami, Gozareshha 4, 1960, pp. 218 f., who had the northern one built: M).
import { Mesh, MathUtils, CylinderGeometry, BoxGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TOMB, PLAT, BUILD, tombGroup, cut } from './tomb-plan.js';
import { SB, vn, rnd } from './tachara-geo.js';
import { ROCK } from './tomb-stone.js';
import { taPlain } from './tachara-ground.js';

const mix = MathUtils.lerp, ss = MathUtils.smoothstep, ni = (q) => (q.index ? q.toNonIndexed() : q);
export function tombCourt(id = 'N', era = 'today') {
  const C = era === 'complete', T = TOMB[id], R = ROCK[id], { site, g } = tombGroup(id, `tomb-court-${id}`), fl = new SB(), b = new SB(), r = rnd(T.cx * 0.01), Lw = T.ledge, end = T.trench + 0.4, yC = T.court, out = (id === 'N' ? PLAT.walls[3][3] - 0.4 : BUILD.S.y - 0.1) - T.y0;
  const bump = (u, w) => (C ? 0.012 : 0.07) * (vn(u * 0.4, w * 0.4, 2) - 0.5) + (C ? 0 : 0.025 * (vn(u * 1.7, w * 1.7, 6) - 0.5)), low = (w) => mix(yC, out, ss(w, Lw + 5, end));
  const E = (w) => cut(id, w), edge = (u) => Lw + (C ? 0.05 : 0.3) * (vn(u * 0.35, 3, 1) - 0.5) + (C ? 0 : 0.18 * Math.max(0, vn(u * 1.1, 5, 1) - 0.6));
  fl.grid((s, t) => { const k = edge(mix(-T.W / 2, T.W / 2, s)), w = mix(-0.03, k, t), c = E(w), u = mix(c[0] - 0.4, c[1] + 0.4, s), rim = C ? 0 : 0.16 * ss(w, k - 0.5, k); return [u, bump(u, w) * ss(w, 0.2, 1.5) - rim, w]; }, 30, Math.ceil(Lw / 0.6), [0, 1, 0], 0.5, C ? 0.4 : 0.8);
  fl.grid((s, t) => { const w = mix(Lw - 0.4, end + (id === 'S' ? 1.2 : 2.5), t), c = E(w), u = mix(c[0] - 0.4, c[1] + 0.4, s); return [u, low(w) + bump(u, w + 9), w]; }, 26, Math.ceil((end - Lw) / 0.9), [0, 1, 0], 0.55, C ? 0.4 : 0.9);
  // the step: a wall of rock with two great cracks (north)
  b.grid((s, t) => { const u = mix(E(Lw)[0] - 0.3, E(Lw)[1] + 0.3, s), y = mix(low(Lw) - 0.3, C ? 0.004 : -0.13, t), cr = !C && (id === 'N' ? [-1.6, 3.2] : [-4.2]).reduce((a, q) => Math.max(a, 1 - Math.abs(u - q - 0.5 * (vn(y * 0.7, q, 1) - 0.5)) / 0.16), 0), n = (C ? 0.05 : 0.3) * (vn(u * 0.3, y * 0.35, 8) - 0.5) + (C ? 0.01 : 0.07) * (vn(u * 1.3, y * 1.4, 5) - 0.5); return [u, y, edge(u) + n * (1 - t * 0.7) + (1 - t) * 0.12 - Math.max(0, cr) * 0.3]; }, C ? 40 : 110, 14, [0, 0, 1], 0.5, C ? 0.6 : 1);
  // a flight along a side wall, from the upper floor's edge down toward the court's mouth: s -1 left, 1 right
  const flight = (s, wd, n, tread) => { const H = -low(Lw + n * tread), rise = H / n, c = (w) => (s < 0 ? E(w)[0] - 0.3 : E(w)[1] + 0.3); for (let i = 0; i < n; i++) { const w0 = Lw - 0.25 + i * tread, y = -(i + 1) * rise + rise, u0 = c(w0), u1 = u0 - s * (wd + 0.3), e = C ? 0 : 0.025 * (r() - 0.5); b.box(Math.min(u0, u1), Math.max(u0, u1), -H - 0.6, y - rise * 0 + e - (i ? 0 : 0.02), w0, w0 + tread + 0.02, { id: r(), fin: C ? 0.15 : 0.8, skip: '-y' + (s < 0 ? ' +s' : ' -s') }); }
    // its outer face: rough stones fitted, courses of their own
    const L = n * tread, face = (w) => -Math.floor((w - Lw + 0.25) / tread) * rise; for (let y = -H - 0.3; y < 0; y += 0.42) for (let w = Lw - 0.25 + ((Math.round((y + H) / 0.42) % 2) * 0.3); w < Lw + L;) { const l = 0.42 + r() * 0.5, top = Math.min(y + 0.415, face(w + l * 0.8) - 0.01); if (top > y + 0.08) { const u = c(w) - s * (wd + 0.3); b.rock(s > 0 ? u - 0.02 : u - 0.2, s > 0 ? u + 0.2 : u + 0.02, y + 0.008, top, w + 0.008, Math.min(w + l, Lw + L) - 0.008, { id: r(), fin: C ? 0.7 : 1.05, amp: C ? 0.02 : 0.05, wear: 0.03, step: 0.3, seed: w + y, skip: '-y ' + (s > 0 ? '+s' : '-s') }); } w += l; } };
  if (!C) { if (id === 'N') flight(-1, 1.7, 30, 0.33); else flight(1, 2.1, 25, 0.34); }
  const st = R.stone({ fresh: C, seed: 6.1, look: { kind: 'cut', runs: 0.75, dark: 0.5, joints: 0.16, veins: 0.05, cells: [0.15, 0.22], tone: 0.1 } }), M = (q, n) => { const o = new Mesh(q.build(), st); o.name = n; R.casts(o); R.hook(o); g.add(o); return o; }; const f = M(fl, `tomb-${id}-floors`), k = M(b, `tomb-${id}-step`); site.userData.floor = [f, k];
  // the visitors' steel flight along the right wall of the northern court: treads on a scaffold of tubes, rails both sides (photographs)
  if (id === 'N' && !C) { const n = 30, tr = 0.33, H = -low(Lw + n * tr), rise = H / n, tubes = [], pl = [], tube = (a, c, q = 0.024) => { const L = Math.hypot(...a.map((v, i) => v - c[i])), o = new CylinderGeometry(q, q, L, 6).translate(0, L / 2, 0); o.rotateX(Math.acos((c[1] - a[1]) / L)); o.rotateY(Math.atan2(c[0] - a[0], c[2] - a[2])); tubes.push(o.translate(...a)); }, u1 = (w) => E(w)[1] - 0.12, u0 = (w) => u1(w) - 1.75;
    for (let i = 0; i < n; i++) { const w = Lw + i * tr, y = -i * rise; pl.push(new BoxGeometry(1.72, 0.045, 0.335).translate((u0(w) + u1(w)) / 2, y - 0.02, w + 0.16)); if (i % 4 === 0 && i < n - 2) for (const u of [u0(w), u1(w) - 0.03]) { tube([u, -H - 0.1, w + 0.1], [u, y + (u < u1(w) - 1 ? 1.0 : 0.0), w + 0.1]); if (i % 8 === 0) for (let h = -H + 0.7; h < y - 0.4; h += 1.3) tube([u, h, w + 0.1], [u, h, w + 4 * tr + 0.1], 0.02); } }
    const w9 = Lw + n * tr; for (const h of [1.0, 0.55]) tube([u0(Lw), h, Lw + 0.1], [u0(w9), -H + h + rise, w9], 0.022); tube([u0(Lw), -0.08, Lw], [u0(w9), -H, w9], 0.03); tube([u1(Lw) - 0.05, -0.08, Lw], [u1(w9) - 0.05, -H, w9], 0.03);
    const m = new Mesh(mergeGeometries(tubes.map(ni)), R.lit(taPlain(0xa9aca8, 0.45))), q = new Mesh(mergeGeometries(pl.map(ni)), R.lit(taPlain(0x6a5238, 0.8))); m.name = 'tomb-scaffold'; m.userData.noCollide = true; q.name = 'tomb-treads'; for (const o of [m, q]) { R.casts(o); g.add(o); } site.userData.floor.push(q); }
  return site;
}
export const meta = {
  id: 'persepolis-site/tomb-court', name: { fa: 'کف و پلکان جلوی آرامگاه', en: 'The floors and stairs before a tomb' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 22, d: 40, h: 7 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return tombCourt(ctx.tomb || 'N', ctx.era); }
