// The vaults of the wide rooms: broad pointed ribs across the room, standing on pilasters above the string course, with a
// lobed muqarnas field in every bay between them and a muqarnas half dome over the back wall (r0254, r0261, r0263).
// The first west room on each side of the talar keeps its gilded painting (r0468, r0474).
import { Group, Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { WINGS, archPoints } from '../wing-layout.js';
import { vaultField, ribBand } from '../materials/vault-field.js';
import { limePlaster } from '../materials/lime-plaster.js';
import { shahneshinGeometry } from './shahneshin.js';
import { merge, shadeRelief } from './window-kit.js';
import { RANGES, basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/room-vault', name: { fa: 'طاق مقرنس اتاق', en: 'Room vault' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 4.8, d: 6, h: 4.4 },
  sources: ['inventory #39: r0254, r0261, r0263, r0468, r0474'], budget: { tris: 5000 },
};
export const RIB = .44, SPRING = 5.25, RISE = 2.75, OUT = .1;
// where a room begins and ends (back from the court face), and its ribs: shared with parts/room-walls.js
export const roomDepth = (k) => [1.1, k === 'west' ? 8.51 : 7.06];
export function roomBays(k) {
  const [v0, v1] = roomDepth(k), n = k === 'west' ? 4 : 3, pitch = (v1 - v0 - RIB) / n;
  return { v0, v1, n, pitch, ribs: Array.from({ length: n }, (_, i) => v0 + RIB / 2 + i * pitch), field: pitch - RIB };
}
const buffer = () => { const pos = [], uv = [], nor = []; return { pos, uv, nor, quad(a, b, c, d, ua, ub, uc, ud) { for (const [p, u] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]]) { pos.push(...p); uv.push(...u); } }, done() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; } }; };

// local frame: X across the room, Y up, Z toward the court; z = -v
export function vaultGeometry(half, k) {
  const { v0, v1, n, ribs, field } = roomBays(k), arc = { w: 2 * half, spring: SPRING, rise: RISE }, N = 16;
  const pts = archPoints(arc, 0, N), low = archPoints(arc, OUT, N), s = [0]; for (let i = 1; i <= N; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = s[N], fields = buffer(), bands = buffer(), M = 6;
  const at = (e, i, z, lift) => { const [x, y] = pts[i], a = Math.max(0, i - 1), b = Math.min(N, i + 1), tx = pts[b][0] - pts[a][0], ty = pts[b][1] - pts[a][1], l = Math.hypot(tx, ty); return [i === N ? 0 : e * (x + ty / l * lift), y - tx / l * lift, z]; };
  for (let q = 0; q < n - 1; q++) for (const e of [-1, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const z0 = -(ribs[q] + RIB / 2), V = (t) => z0 - t * field, lift = (t) => .1 * Math.sin(Math.PI * t), t0 = j / M, t1 = (j + 1) / M, U = (i) => (total - s[i]) / 3.6;
    const a = at(e, i, V(t0), lift(t0)), b = at(e, i, V(t1), lift(t1)), c = at(e, i + 1, V(t1), lift(t1)), d = at(e, i + 1, V(t0), lift(t0));
    if (e > 0) fields.quad(a, d, c, b, [U(i), t0], [U(i + 1), t0], [U(i + 1), t1], [U(i), t1]); else fields.quad(a, b, c, d, [U(i), t0], [U(i), t1], [U(i + 1), t1], [U(i + 1), t0]);
  }
  for (const rv of ribs) for (const e of [-1, 1]) {
    const z0 = -(rv - RIB / 2), z1 = -(rv + RIB / 2), path = [[low[0][0], 3.7], ...low], back = [[pts[0][0] + .01, 3.7], ...pts]; let d = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const [x0, y0] = path[i], [x1, y1] = path[i + 1], [X0, Y0] = back[i], [X1, Y1] = back[i + 1], d1 = d + Math.hypot(x1 - x0, y1 - y0), V0 = d / 1.5, V1 = d1 / 1.5;
      const face = [[e * x0, y0, z0], [e * x1, y1, z0], [e * x1, y1, z1], [e * x0, y0, z1]], uv = [[0, V0], [0, V1], [1, V1], [1, V0]];
      e > 0 ? bands.quad(...face, ...uv) : bands.quad(face[0], face[3], face[2], face[1], uv[0], uv[3], uv[2], uv[1]);
      for (const [z, t] of [[z0, 1], [z1, -1]]) { const f = [[e * x0, y0, z], [e * X0, Y0, z], [e * X1, Y1, z], [e * x1, y1, z]], w = [[.04, V0], [.04, V0], [.04, V1], [.04, V1]]; e * t > 0 ? bands.quad(...f, ...w) : bands.quad(f[0], f[3], f[2], f[1], ...w); }
      d = d1;
    }
  }
  const depth = v1 - (ribs[n - 1] + RIB / 2);
  const dome = shahneshinGeometry({ half: half - .02, depth, y0: SPRING + .02, top: SPRING + RISE - .08, box: true, walls: false }).translate(0, 0, -(ribs[n - 1] + RIB / 2));
  return { fields: fields.done(), bands: bands.done(), dome };
}

export function build(ctx, wings = null, M = {}) {
  const root = new Group(); root.name = 'Room vaults';
  const fin = (m, k) => (M.finish ? M.finish(k, m) : m), sets = { plain: { f: [], b: [] }, painted: { f: [], b: [] } }, domes = [];
  const rooms = wings ? Object.entries(wings).flatMap(([k, w]) => w.bays.filter((b) => b.kind === 'wide').map((b) => [k, b])) : [['west', { u: 0, half: 2.65, j: 1 }]], cache = {};
  for (const [k, b] of rooms) {
    const half = b.half - .23, geo = cache[`${k}`] ??= vaultGeometry(half, k), m = basis(wings ? RANGES[k] : { o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] }, b.u), set = sets[k === 'west' && b.j === 1 ? 'painted' : 'plain'];
    set.f.push(geo.fields.clone().applyMatrix4(m)); set.b.push(geo.bands.clone().applyMatrix4(m)); domes.push(shadeRelief(geo.dome.clone(), .9).applyMatrix4(m));
  }
  for (const [name, { f, b }] of Object.entries(sets)) if (f.length) for (const [list, mat] of [[f, vaultField(name === 'painted')], [b, ribBand(name === 'painted')]]) {
    const m = new Mesh(merge(list), fin(mat, list === f ? 'limeField' : 'limeBand')); m.name = `${name} ${list === f ? 'vault fields' : 'ribs'}`; m.receiveShadow = true; m.userData.noCollide = true; root.add(m);
  }
  const d = new Mesh(merge(domes, true), M.limeRelief || Object.assign(limePlaster(), { vertexColors: true })); d.name = 'back half domes'; d.receiveShadow = true; d.userData.noCollide = true; root.add(d);
  return root;
}
