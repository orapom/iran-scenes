// The harem's doors as built. Found: sills of well cut stone standing 4-7 cm over the floor in the main rooms' and the corridors' doorways, iron pivots in rings of carved stone, doors turning into
// the rooms; the 1 m doorways to the side rooms open, "curtains may have been used" (the report, with bronze rings from the Treasury that could have run on a rod). The leaves' pattern of long panels between
// level grooves is that of the stone doors of the royal tombs, as the report's own reconstruction takes it; rows of bronze nails with gold caps: 28 were found lying in this wing. The curtains' cloth and dyes: A.
import { CylinderGeometry, Float32BufferAttribute, Mesh, PlaneGeometry, TorusGeometry, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FRAMES } from './treasury-plan.js';
import { CURTAINS, LEAVES, foot, has, isApart, inMain, west } from './harem-plan.js';
import { SB, rnd } from './tachara-geo.js';
import { ground, lit, stone, hook } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';

const DYE = [0x7a2a22, 0x2f4668, 0x8a6a35, 0x6a2a2c, 0x4c5a3c, 0x9a8a6c], H = 2.5;
// one leaf, w wide and h high, its pivot at s = 0, its face toward +d: a frame, panels between level grooves, rows of gold-headed nails
export function leaf(b, nails, w, h) {
  b.box(0, w, 0.03, h, -0.03, 0.03, { id: 0.42 }); b.box(-0.035, 0.045, -0.02, h + 0.05, -0.04, 0.04, { id: 0.3 });
  const n = 5, bar = 0.13; for (let i = 0; i <= n; i++) { const y = 0.04 + (h - bar - 0.05) * i / n; for (const s of [-1, 1]) { b.box(0.045, w, y, y + bar, s > 0 ? 0.03 : -0.05, s > 0 ? 0.05 : -0.03, { id: 0.36 + 0.02 * i }); for (let k = 0; k < 4; k++) nails(0.1 + (w - 0.17) * k / 3, y + bar / 2, s * 0.052); } }
  for (const s of [-1, 1]) for (const x of [0.045, w - 0.08]) b.box(x, x + 0.08, 0.04, h - 0.01, s > 0 ? 0.03 : -0.046, s > 0 ? 0.046 : -0.03, { id: 0.5 });
}
export function haremDoors(g, doors = LEAVES, cloths = CURTAINS, seed = 2.7) {
  if (!doors.length && !cloths.length) return; const wood = new SB(), sill = new SB(), gold = [], bronze = [], cloth = [], r = rnd(seed), col = new Color();
  for (const d of doors) {
    const into = isApart(d.b) ? 1 : isApart(d.a) ? -1 : (d.b[1] - d.b[0]) * (d.b[3] - d.b[2]) > (d.a[1] - d.a[0]) * (d.a[3] - d.a[2]) ? 1 : -1, t = into > 0 ? d.t1 : d.t0, room = into > 0 ? d.b : d.a, y = foot(room), F = (s, v, q) => (d.ax === 'u' ? [d.c + s, y + v, t + q * into] : [t + q * into, y + v, d.c - s]);
    if (FRAMES.some((f) => f.k !== 'W' && Math.hypot((f.ax === 'u' ? f.c : f.t) - (d.ax === 'u' ? d.c : (d.t0 + d.t1) / 2), (f.ax === 'u' ? f.t : f.c) - (d.ax === 'u' ? (d.t0 + d.t1) / 2 : d.c)) < 2)) continue;
    const w = d.w / 2, T = d.t1 - d.t0, top = west(room) && d.q[0] > 124 ? H + 0.68 : H - 0.03; sill.at(F); sill.box(-w, w, -0.1, 0.055, -T * 0.5 - 0.35, -0.12, { id: r(), fin: 0.15, skip: '-y' });
    // the wooden lintel the pivots turn in, and the jambs' stop; the leaves stand open, each by its own angle
    wood.at(F); wood.box(-w - 0.12, w + 0.12, top - 0.02, top + 0.16, -T + 0.02, 0.012, { id: 0.3 }); 
    for (const s of [-1, 1]) { const a = (1.62 + r() * 0.32) * -1, c = Math.cos(a), q = Math.sin(a), M = (x, v, e) => { const X = w - 0.05 - (x * c - e * q), Z = 0.03 - (x * q + e * c); return F(s * X, v, Z); };
      wood.at(M); leaf(wood, (x, v, e) => { const p = M(x, v, e); gold.push([p, M(x, v, e + Math.sign(e))]); }, w - 0.06, top - 0.07);
      const p = F(s * (w - 0.05), 0.012, 0.03); bronze.push(new CylinderGeometry(0.17, 0.18, 0.03, 20).translate(...p), new TorusGeometry(0.1, 0.014, 5, 20).rotateX(Math.PI / 2).translate(p[0], p[1] + 0.02, p[2])); }
  }
  for (const d of cloths) {
    const big = isApart(d.a) ? d.a : isApart(d.b) ? d.b : d.a, t = big === d.a ? d.t0 + 0.14 : d.t1 - 0.14, y = foot(big), top = 2.3, w = d.w, side = r() < 0.5 ? 1 : -1, cover = 0.32 + r() * 0.3, n = 40, G = new PlaneGeometry(1, 1, n, 10), P = G.attributes.position, C = [], dye = DYE[Math.floor(r() * DYE.length)], ph = r() * 6, folds = 6 + r() * 3;
    const at = (s, v, q) => (d.ax === 'u' ? [d.c + s, y + v, t + q] : [t + q, y + v, d.c + s]);
    for (let i = 0; i < P.count; i++) { const a = P.getX(i) + 0.5, v = P.getY(i) + 0.5, f = Math.sin(a * folds * 6.283 + ph + 0.5 * Math.sin(v * 3)), amp = 0.045 * (0.6 + 0.4 * (1 - v)), wide = w * cover * (1 + 0.12 * (1 - v)); P.setXYZ(i, ...at(side * (w / 2 - 0.02 - a * wide), 0.04 + v * (top - 0.05), f * amp));
      col.setHex(v < 0.05 || v > 0.09 && v < 0.12 ? 0xb8a070 : dye).multiplyScalar(0.75 + 0.25 * f + 0.1); C.push(col.r, col.g, col.b); }
    G.setAttribute('color', new Float32BufferAttribute(C, 3)); G.computeVertexNormals(); cloth.push(G);
    const rod = new CylinderGeometry(0.016, 0.016, w + 0.1, 6); rod.rotateZ(Math.PI / 2); if (d.ax === 'v') rod.rotateY(Math.PI / 2); bronze.push(rod.translate(...at(0, top + 0.02, 0))); for (let k = 0; k < 7; k++) { const q = new TorusGeometry(0.026, 0.006, 4, 10); if (d.ax === 'u') q.rotateY(Math.PI / 2); bronze.push(q.translate(...at(side * (w / 2 - 0.03 - k / 6 * w * cover), top + 0.012, 0))); }
  }
  wood.at((s, v, d) => [s, v, d]); const ni = (q) => (q.index ? q.toNonIndexed() : q), T = (geo, m, n) => { const o = new Mesh(geo, m); o.name = n; o.userData.noCollide = true; hook(o); g.add(o); return o; };
  if (wood.tris) { T(wood.build(), ground('door', { color: 0xd8ccc0 }), 'harem-doors'); T(sill.build(), stone({ fresh: true, seed: 5.1 }), 'harem-sills'); }
  { const k = [], c = new SB(); for (const [p, o] of gold) { const n = [0, 1, 2].map((i) => o[i] - p[i]), l = Math.hypot(...n), u = [-n[2] / l, 0, n[0] / l]; const e = 0.017, E = (a, b, h) => [p[0] + u[0] * a + n[0] / l * h, p[1] + b, p[2] + u[2] * a + n[2] / l * h], q = [[-e, 0], [0, -e], [e, 0], [0, e]]; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; c.q(E(...a, 0), E(...b, 0), E(0, 0, 0.012), E(0, 0, 0.012), n, 0.5, 0); } } if (gold.length) T(c.build(), lit(taPlain(0xd0a040, 0.35), { roof: true }, 'complete'), 'harem-door-nails'); }
  if (bronze.length) T(mergeGeometries(bronze.map(ni)), lit(taPlain(0x7d6338, 0.5), { roof: true }, 'complete'), 'harem-door-bronze');
  if (cloth.length) { const m = taPlain(0xffffff, 0.95); m.vertexColors = true; m.side = 2; T(mergeGeometries(cloth), lit(m, { roof: true }, 'complete'), 'harem-curtains'); }
}
export const meta = {
  id: 'persepolis-site/harem-doors', name: { fa: 'درها و پرده‌های حرم‌سرا', en: 'The harem\'s doors and curtains' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 1.4, d: 0.8, h: 2.6 }, sources: ['src/scenes/persepolis-site/PLAN.md#the-harem-again-23-december-2026'], budget: { tris: 130000 },
};
export async function build() { const { Group } = await import('three'), g = new Group(); haremDoors(g, LEAVES.filter((d) => isApart(d.b)).slice(0, 1), []); g.children.forEach((o) => { o.geometry.computeBoundingBox(); }); return g; }
