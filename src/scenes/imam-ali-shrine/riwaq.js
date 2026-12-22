// The riwaqs: the roofed corridor all round the tomb chamber (p01: 28.5 x 30.7 m inside; HAYD p.2: 30 x 31 m; TM p.95;
// d02, d05, d07, d14, e01, e08): polished white marble floor and dado, a cobalt band with white scrolls over it, then
// mirror mosaic on walls, arches and star vaults, white marble piers under the transverse arches, crystal chandeliers.
// Ways in: from the gold iwan down five steps, three from each of the north and south courts, and the tomb chamber's
// doors on its east, north and south (its west door is closed by a silver grille). The floor is the courtyard's level.
import { Group, Mesh, Matrix4, Vector3, BufferGeometry, Float32BufferAttribute } from 'three';
import { RIWAQ, RAWDA, FRONT, PLATFORM } from './plan.js';
import { shared } from './context.js';
import { faceGeometry, boxGeometry, doorPts, meshesOf, ribbon } from './arcade.js';
import { rectPts, archPts, nicheGeometry } from '../../lib/shrine/arch.js';
import { ENTRIES } from './entries.js';
import { chandelier } from './chandelier.js';

export const meta = {
  id: 'imam-ali-shrine/riwaq', name: { fa: 'رواق‌های حرم', en: 'The riwaqs (inside)' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 31.5, d: 30.7, h: 9.5 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-riwaqs', 'reference photos p01, d02, d05, d07, d14, e01, e08 (SOURCES.md)'],
  budget: { tris: 120000 },
};
const DADO = 2.2, BAND = 2.75, SPRING = 6.6;

// a star vault over [x0, x1] x [z0, z1]: a pointed cloister vault folded into an eight-point star, in flat facets
export function starVault(x0, x1, z0, z1, y, rise, n = 14) {
  const P = [], uv = [], at = (i, j) => {
    const u = i / n * 2 - 1, v = j / n * 2 - 1, m = Math.max(Math.abs(u), Math.abs(v)), a = Math.atan2(v, u), r = Math.min(1, Math.hypot(u, v));
    return [x0 + (u + 1) / 2 * (x1 - x0), y + rise * (1 - Math.pow(m, 2.2)) + 0.22 * Math.abs(Math.sin(a * 4)) * r * (1 - m) * 2, z0 + (v + 1) / 2 * (z1 - z0)];
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [a, b] of (i + j) % 2 ? [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] : [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { const p = at(i + a, j + b); P.push(...p); uv.push(p[0], p[2]); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
export const basis = (t, n, o) => new Matrix4().makeBasis(new Vector3(t[0], 0, t[1]), new Vector3(0, 1, 0), new Vector3(n[0], 0, n[1])).setPosition(o[0], 0, o[1]);

export function build(ctx) {
  const { M, I } = shared(ctx), root = new Group(); root.name = 'riwaq';
  const R = RIWAQ, q = RAWDA.outer, acc = { mirror: [], vault: [], white: [], band: [], floor: [], pier: [], wood: [], silver: [], steps: [] };
  const uvB = (x, y) => [x / 1.6, (y - DADO) / (BAND - DADO)];
  // a wall from a to b along its own x, doorways [centre, width, height] cut through every layer
  const wall = (a, b, doors, m) => {
    const layer = (y0, y1, key, uv) => {   // the wall between y0 and y1, split round the doorways
      const pts = [[a, y1], [a, y0]]; for (const [c, w, h] of doors) { const D = doorPts(w, h).map(([x, y]) => [x + c, y]).filter(([, y]) => y > y0 && y < y1), hwAt = (y) => { const s = h - w * 0.42; if (y >= h) return -1; return y <= s ? w / 2 : w / 2 * Math.sqrt(Math.max(0, 1 - Math.pow((y - s) / (h - s), 1.6))); }; const h0 = hwAt(y0); if (h0 < 0) continue; const h1 = hwAt(y1); pts.push([c - h0, y0], ...(h1 > 0 ? D.filter(([x]) => x < c) : D)); if (h1 > 0) { pts.push([c - h1, y1]); acc[key].push(faceGeometry(pts.splice(0, pts.length), [], 0, uv).applyMatrix4(m)); pts.push([c + h1, y1], ...[]); const right = D.filter(([x]) => x > c); pts.push(...right, [c + h0, y0]); } else pts.push([c + h0, y0]); }
      pts.push([b, y0], [b, y1]); acc[key].push(faceGeometry(pts, [], 0, uv).applyMatrix4(m));
    };
    layer(0, DADO, 'white'); layer(DADO, BAND, 'band', uvB); layer(BAND, SPRING + 2.9, 'mirror');
    for (const [c, w, h] of doors) { const D = doorPts(w, h).map(([x, y]) => [x + c, y]); acc.pier.push(ribbon(D, 0.24, 0.03).applyMatrix4(m)); }
  };
  const inset = (z, n) => ENTRIES.map((x) => [n * x, Math.abs(x) < 1 ? 2.6 : 2.2, Math.abs(x) < 1 ? 3.6 : 3.4]).sort((p, s) => p[0] - s[0]);
  wall(R.z0, R.z1, [[0, 2.8, 4.4 + PLATFORM.h]], basis([0, 1], [-1, 0], [R.x1, 0]));
  wall(-R.z1, -R.z0, [], basis([0, -1], [1, 0], [R.x0, 0]));
  wall(R.x0, R.x1, inset(R.z0, 1), basis([1, 0], [0, 1], [0, R.z0]));
  wall(-R.x1, -R.x0, inset(R.z1, -1), basis([-1, 0], [0, -1], [0, R.z1]));
  // the tomb chamber's outer faces: a doorway in the middle of each, the west one behind a silver grille
  const door = [[0, 2.5, 3.6]], th = q - RAWDA.half - RAWDA.recess;
  for (const [t, n, o, open] of [[[0, -1], [1, 0], [q, 0], 1], [[0, 1], [-1, 0], [-q, 0], 0], [[-1, 0], [0, -1], [0, -q], 1], [[1, 0], [0, 1], [0, q], 1]]) {
    const m = basis(t, n, o); wall(-q, q, door, m);
    acc.pier.push(nicheGeometry({ w: 2.5, spring: 3.6 - 2.5 * 0.42, apex: 3.6, d: th + 0.02, back: false }).applyMatrix4(m)); acc.floor.push(boxGeometry(-1.25, 1.25, -0.03, 0.004, -th, 0).applyMatrix4(m));
    if (open) for (const s of [-1, 1]) acc.wood.push(boxGeometry(s * 1.2 - 0.04, s * 1.2 + 0.04, 0, 2.5, -th + 0.05, -0.1).applyMatrix4(m));
    else for (let i = -8; i <= 8; i++) acc.silver.push(boxGeometry(i * 0.15 - 0.012, i * 0.15 + 0.012, 0, 3.55 - Math.pow(Math.abs(i) / 8, 2) * 0.95, -0.4, -0.37).applyMatrix4(m), ...(i > -8 ? [boxGeometry(-1.25, 1.25, 1.4 + i * 0.17, 1.42 + i * 0.17, -0.4, -0.37).applyMatrix4(m)] : []));
  }
  // the floor ring
  for (const [x0, x1, z0, z1] of [[R.x0, R.x1, R.z0, -q], [R.x0, R.x1, q, R.z1], [R.x0, -q, -q, q], [q, R.x1, -q, q]]) acc.floor.push(boxGeometry(x0, x1, -0.05, 0, z0, z1));
  // the vaults over the sixteen bays, and the arches across the corridor between them on white marble piers
  const X = [R.x0, -q, -3.35, 3.35, q, R.x1], Z = [R.z0, -q, -3.35, 3.35, q, R.z1], lamps = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    if (i > 0 && i < 4 && j > 0 && j < 4) continue;
    acc.vault.push(starVault(X[i], X[i + 1], Z[j], Z[j + 1], SPRING + 0.75, 2.0)); lamps.push([(X[i] + X[i + 1]) / 2, (Z[j] + Z[j + 1]) / 2]);
  }
  const across = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0), t = [(x1 - x0) / L, (z1 - z0) / L], m = basis(t, [-t[1], t[0]], [x0, z0]), A = archPts(0.34, L - 0.34, 3.9, 4.6, SPRING + 0.55, 10), top = SPRING + 0.95;
    acc.mirror.push(faceGeometry([[0, 3.9], ...A, [L, 3.9], [L, top], [0, top]], [], 0.3).applyMatrix4(m), faceGeometry([[0, 3.9], ...A, [L, 3.9], [L, top], [0, top]], [], -0.3, null, true).applyMatrix4(m));
    acc.mirror.push(nicheGeometry({ w: L - 0.68, y0: 3.9, spring: 4.6, apex: SPRING + 0.55, d: 0.6, back: false }).translate(L / 2, 0, 0.3).applyMatrix4(m));
    for (const [a, b] of [[0, 0.34], [L - 0.34, L]]) acc.pier.push(boxGeometry(a, b, 0.35, 3.75, -0.26, 0.26).applyMatrix4(m), boxGeometry(a, a ? b : b + 0.07, 0, 0.35, -0.34, 0.34).applyMatrix4(m), boxGeometry(a ? a - 0.07 : a, a ? b : b + 0.07, 3.7, 3.95, -0.34, 0.34).applyMatrix4(m));
  };
  for (const z of [-9.6, -3.35, 3.35, 9.6]) { across(R.x0, z, -q, z); across(q, z, R.x1, z); }
  for (const x of [-9.6, -3.35, 3.35, 9.6]) { across(x, R.z0, x, -q); across(x, q, x, R.z1); }
  // five steps down from the gold iwan's level, inside the thickness of the front
  const x1 = FRONT.back - 0.02; for (let i = 0; i < 5; i++) acc.steps.push(boxGeometry(R.x1 + i * 0.36 - (i ? 0 : 0.36), R.x1 + (i + 1) * 0.36 + (i === 4 ? x1 - R.x1 - 1.8 : 0), 0, (i + 1) * 0.2, -1.4, 1.4));
  const out = meshesOf(acc, { mirror: M.mirror, vault: M.mirrorGold, white: I.white, band: I.band, floor: I.white, pier: I.white, wood: I.wood, silver: M.silver, steps: I.white }, { shadow: [], noCollide: ['vault'], name: 'riwaq' });
  root.add(...Object.values(out));
  for (const [x, z] of lamps) { const c = chandelier(M, 'small', 0.9); c.position.set(x, SPRING + 2.4, z); root.add(c); }
  out.steps.userData.noCollide = out.floor.userData.noCollide = true;   // walked on, not walked into
  root.userData.floors = [out.floor, out.steps]; void Mesh;
  return root;
}
