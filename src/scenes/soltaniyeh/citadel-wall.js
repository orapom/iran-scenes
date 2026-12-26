// The citadel's north wall, over which the classic photo looks: one course of big dressed limestone blocks showing over
// the ground, its edge chipped, half-buried rounded field stones and earth along its top; the gate's bastion beside it;
// a flight of rough steps over it, west of the viewpoint, for visitors walking in.
import { Group, Mesh, BoxGeometry, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, noise2, fbm } from '../../tex.js';
import { WALL, OUT, WALL_TOP, wallS, heightAt } from './land.js';
import { build as stone, tone, bare, boulder } from './stone.js';
import { EYE, osm } from './plan.js';
import { meshInCells } from '../../lib/cells.js';

export const meta = {
  id: 'soltaniyeh/citadel-wall', name: { fa: 'دیوار سنگی ارگ', en: 'The citadel wall' }, kind: 'building-part', place: 'soltaniyeh', made: 'code',
  size: { w: 201, d: 60, h: 2.3 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 210000 },
};
// along the wall from the point in front of the viewpoint (+ toward its end b, the east), out from it, up
const T0 = (EYE[0] - WALL.a[0]) * WALL.dir[0] + (EYE[2] - WALL.a[1]) * WALL.dir[1];
export const onWall = (u, o = 0) => [WALL.a[0] + WALL.dir[0] * (T0 + u) + WALL.n[0] * o, WALL.a[1] + WALL.dir[1] * (T0 + u) + WALL.n[1] * o];
const RY = Math.atan2(-WALL.dir[1], WALL.dir[0]);
export const STEPS_U = -7;

export function build(ctx) {
  const r = rng(616), nS = noise2(77, 16), list = [], rocks = [];
  const put = (g, u, y, o, ry = 0) => { const [x, z] = onWall(u, o); return g.applyMatrix4(new Matrix4().makeRotationY(RY + ry).setPosition(x, y, z)); };
  // a dressed block: near the viewpoint finely divided, its upper edge chipped and worn by noise
  const block = (u, w, y0, h, d, o) => {
    const near = Math.abs(u) < 5.5, g = near ? new BoxGeometry(w - 0.02, h, d, Math.ceil(w / 0.035), Math.ceil(h / 0.05), 8) : new BoxGeometry(w - 0.012, h, d, 4, 2, 2), p = g.attributes.position, tilt = (r() - 0.5) * 0.012, sag = (r() - 0.5) * 0.02;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const X = u + x, top = Math.max(0, 1 - (h / 2 - y) / 0.2), end = Math.max(0, 1 - (w / 2 - Math.abs(x)) / 0.07);
      const e = fbm(nS, X * 1.7 + 3, y * 1.7 + z * 2 + 3, 3) - 0.5, chip = Math.max(0, fbm(nS, X * 2.6 + 9, z * 2 + 1, 4) - 0.47) * 0.8 + Math.max(0, fbm(nS, X * 9, 4 + z, 2) - 0.55) * 0.1;
      const front = Math.max(0, Math.sign(z)), fr = Math.max(0, Math.abs(z) / (d / 2) - 0.6) / 0.4;
      y += tilt * x + sag - top * chip * (0.25 + 0.75 * front * fr) - top * end * (0.02 + chip * 0.25); z += e * 0.02 * front - front * fr * top * (0.02 + chip * 0.5) - front * end * end * (0.03 + chip * 0.12);
      p.setXYZ(i, x, y, z);
    }
    // the arris at each joint is dark with dirt
    const dk = []; for (let i = 0; i < p.count; i++) dk.push(Math.max(0, 1 - (w / 2 - Math.abs(p.getX(i))) / 0.036));
    g.computeVertexNormals(); tone(g, 0.86 + r() * 0.24, 0.015 * (r() - 0.3)); const c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * (1 - 0.6 * dk[i]), c.getY(i) * (1 - 0.62 * dk[i]), c.getZ(i) * (1 - 0.65 * dk[i]));
    list.push(bare(put(g, u, y0 + h / 2, o)));
  };
  const u0 = -T0, u1 = WALL.L - T0, gate = [osm(51.9, 267), osm(74.2, 267)].map(([x, z]) => (x - WALL.a[0]) * WALL.dir[0] + (z - WALL.a[1]) * WALL.dir[1] - T0).sort((a, b) => a - b);
  const run = (a, b, o, h) => { for (let u = a; u < b;) { const w = Math.min(b - u, 0.75 + r() * 0.75); if (w < 0.2) break; block(u + w / 2, w, WALL_TOP - h + (r() - 0.5) * 0.02, h, 0.62, o); u += w; } };
  const courses = (a, b) => { run(a, b, 0, 0.62); run(a, b, 0.02, 1.0 + 0.6); };
  void courses;
  for (const [a, b] of [[u0, gate[0]], [gate[1], u1]]) {
    run(a, b, 0, 0.62);
    for (let u = a; u < b;) { const w = Math.min(b - u, 0.9 + r() * 0.9); block(u + w / 2, w, OUT - 0.3, WALL_TOP - 0.63 - OUT + 0.3, 0.66, 0.03); u += w; }
  }
  // the gate's bastion: OpenStreetMap's projection, 22 x 13 m, its low walls of the same stone
  { const P = [[51.9, 267], [51.9, 280], [74.2, 280], [74.2, 267]].map(([e, n]) => osm(e, n));
    for (let i = 0; i < 3; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
      for (let c = 0; c < 2; c++) for (let u = 0; u < L;) { const w = Math.min(L - u, 0.9 + r() * 0.9), h = c ? 0.62 : 1.5, g = new BoxGeometry(w - 0.02, h, 0.7, 3, 2, 2), p = g.attributes.position; for (let q = 0; q < p.count; q++) p.setY(q, p.getY(q) + (fbm(nS, u + p.getX(q), i * 5 + p.getZ(q), 3) - 0.5) * 0.08); g.computeVertexNormals(); const t = (u + w / 2) / L; g.applyMatrix4(new Matrix4().makeRotationY(ry).setPosition(a[0] + (b[0] - a[0]) * t, c ? WALL_TOP - 0.31 : WALL_TOP - 0.62 - 0.75, a[1] + (b[1] - a[1]) * t)); list.push(tone(bare(g), 0.84 + r() * 0.26, 0.01)); u += w; } } }
  // the shadow in the joints
  { const g = new BoxGeometry(24, 0.5, 0.05); list.push(tone(bare(put(g, 0, WALL_TOP - 0.34, 0.12)), 0.12)); }
  // field stones and earth along the top: pale, rounded, half buried, in runs with gaps; a few gone grey
  for (let u = -14; u < 14;) {
    if (Math.abs(u - STEPS_U) < 1.2) { u += 2.4; continue; }
    if (r() < 0.3) { u += 0.2 + r() * 0.7; continue; }
    const sx = 0.05 + Math.pow(r(), 1.8) * 0.2, sy = 0.022 + r() * 0.045 + sx * 0.12, sz = 0.08 + r() * 0.15, g = boulder(sx, sy, sz, r() * 40, 5), o = -0.12 - r() * 0.3; g.rotateY(r() * 3);
    rocks.push(tone(bare(put(g, u + sx, WALL_TOP + sy * (0.4 * r() - 0.25) - (o < -0.3 ? 0.03 : 0), o)), 0.98 + r() * 0.22, 0.02)); u += sx * (1.2 + r() * 1.2);
  }
  // earth and pebbles heaped behind the blocks
  { const N = 420, g = new BoxGeometry(30, 0.1, 1.7, N, 1, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = fbm(nS, x * 1.2 + 5, z * 1.6 + 8, 4) - 0.5; if (p.getY(i) > 0) p.setY(i, 0.02 + e * 0.12 - Math.max(0, z - 0.6) * 0.4); } g.computeVertexNormals(); rocks.push(tone(bare(put(g, 0, WALL_TOP - 0.035, -0.98)), 0.82, 0.03)); }
  for (let i = 0; i < 220; i++) { const u = (r() - 0.5) * 26, o = -0.1 - r() * 1.6, s = 0.012 + Math.pow(r(), 3) * 0.05; rocks.push(tone(bare(put(boulder(s * 1.3, s * 0.8, s, r() * 40, 1), u, WALL_TOP + s * 0.4 + (o < -0.35 ? 0.02 : -0.01), o)), 0.95 + r() * 0.3, 0.02)); }
  // rough steps up and over
  const ST = 5, H = WALL_TOP + 0.05 - OUT;
  for (let i = 0; i < ST; i++) { const h = H * (i + 1) / ST, g = new BoxGeometry(1.9, h + 0.2, 0.42, 5, 2, 3), p = g.attributes.position; for (let q = 0; q < p.count; q++) p.setY(q, p.getY(q) + (fbm(nS, p.getX(q) * 2 + i, p.getZ(q) * 2 + i, 2) - 0.5) * 0.04); g.computeVertexNormals(); list.push(tone(bare(put(g, STEPS_U, OUT - 0.2 + (h + 0.2) / 2, 0.31 + 0.21 + (ST - 1 - i) * 0.42)), 0.9 + r() * 0.15, 0.01)); }
  { const g = new BoxGeometry(1.9, 0.3, 1.5, 4, 1, 4); list.push(tone(bare(put(g, STEPS_U, WALL_TOP - 0.1, -0.35)), 0.95, 0.01)); }
  const G = new Group(); G.name = meta.id;
  const a = new Mesh(mergeGeometries(list), stone(ctx, { color: 0xbd9a6a })), b = new Mesh(mergeGeometries(rocks), stone(ctx, { color: 0xe6c99c }));
  for (const m of [a, b]) { m.castShadow = m.receiveShadow = true; G.add(meshInCells(m, { cells: 12 })); }
  void wallS; void heightAt;
  return G;
}
