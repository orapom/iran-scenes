// The six red-roofed buildings along the south court's edge (exhibition, museum of the Prophet's life, health centre, two service houses, lost
// property). Plan, roofs and their places from the satellite picture (+/-1 m, lean taken out); walls, clerestories, bridges and the eight-sided glass
// houses from p2-aer08 and air02: terracotta plaster with tall round arches, a terrace, over it three long roofs of red tiles on louvred
// clerestories, the middle one with a row of green glass caps and a white skylight at either end. Heights by eye (+/-1 m). Outside only.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, Matrix4, Mesh, Group, Shape, Path } from 'three';
import { K, tag } from './surface.js';
import { at, box, drum, extrude, archShape, panel, merge } from './kit.js';
export const meta = {
  id: 'prophets-mosque/red-buildings', name: { fa: 'شش ساختمان بام‌سرخ', en: 'The six red-roofed buildings' }, kind: 'building', place: 'prophets-mosque', made: 'code',
  size: { w: 486, d: 42, h: 13 }, sources: ['places/prophets-mosque/NOTES.md#red-buildings'], budget: { tris: 45000 },
};
export const RED = [[-300.9, -222.5], [-208.7, -147.7], [-133.5, -75.7], [-42.1, 16.1], [30.5, 91.5], [105.7, 185.5]];   // west and east ends
const Z = [134.4, 175.4], M = [139.6, 169.6], T = 8, E = 6.2;   // outer walls, terrace edges, terrace, eaves

// a hipped roof; a side whose ridge inset is 0 ends in a gable. h: [x0, x1, z0, z1, eave, ridge], hip: how far the ridge stops short
export function hip(x0, x1, z0, z1, y0, y1, hipIn = 2.5, k = K.TILE) {
  const zm = (z0 + z1) / 2, a = x0 + hipIn, b = x1 - hipIn, V = [], tri = (p, q, r) => V.push(...p, ...q, ...r), A = [x0, y0, z0], B = [x1, y0, z0], C = [x1, y0, z1], D = [x0, y0, z1], P = [a, y1, zm], Q = [b, y1, zm];
  tri(D, C, Q); tri(D, Q, P); tri(B, A, P); tri(B, P, Q); tri(A, D, P); tri(C, B, Q); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.computeVertexNormals(); return tag(g, k);
}
// one slope from a wall down to the eaves; s: which way it falls (z)
function lean(x0, x1, zw, ze, yw, ye, h0, h1) { const V = [], q = (a, b, c, d) => V.push(...a, ...b, ...c, ...a, ...c, ...d), s = Math.sign(ze - zw), A = [x0, ye, ze], B = [x1, ye, ze], C = [x1 - h1, yw, zw], D = [x0 + h0, yw, zw], L = [x0, ye, zw], R = [x1, ye, zw]; if (s > 0) q(A, B, C, D); else q(B, A, D, C); if (h0) V.push(...(s > 0 ? [...L, ...A, ...D] : [...A, ...L, ...D])); if (h1) V.push(...(s > 0 ? [...B, ...R, ...C] : [...R, ...B, ...C])); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.computeVertexNormals(); return tag(g, K.TILE); }
function bay() {   // 4.8 m of wall, 6.2 m high, facing +z: a tall round arch with a glazed recess
  const sh = new Shape([[-2.4, 0], [2.4, 0], [2.4, E], [-2.4, E]].map(([x, y]) => ({ x, y }))); sh.holes.push(archShape(3.1, 3.5, 0, Path));
  return merge([at(extrude(sh, 0.7, K.TERRA, 7), 0, 0, -0.7), box(4.8, E, 0.1, 0, E / 2, -0.75, K.TERRA), box(2.5, 3.0, 0.1, 0, 1.9, -0.66, K.GLASS), box(2.7, 0.12, 0.2, 0, 3.45, -0.62, K.REDWASH), box(0.1, 3.0, 0.16, 0, 1.9, -0.62, K.REDWASH), box(4.82, 0.3, 0.12, 0, 0.15, 0.03, K.GRANITE)]);
}
const louvre = (G, x0, x1, z, y0, y1, s, air) => { if (air) { G.push(box(x1 - x0, (y1 - y0) * 0.5, 0.08, (x0 + x1) / 2, y1 - (y1 - y0) * 0.36, z + s * 0.03, K.SHADE), box(x1 - x0, (y1 - y0) * 0.27, 0.08, (x0 + x1) / 2, y0 + (y1 - y0) * 0.19, z + s * 0.03, K.GLASS)); return; } const n = Math.max(1, Math.round((x1 - x0) / 4)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const c = x0 + w * (i + 0.5); G.push(box(w - 0.6, (y1 - y0) * 0.55, 0.08, c, y1 - (y1 - y0) * 0.36, z + s * 0.03, K.SHADE), box(w - 0.6, (y1 - y0) * 0.27, 0.08, c, y0 + (y1 - y0) * 0.19, z + s * 0.03, K.GLASS)); for (let j = 0; j < 4; j++) G.push(box(w - 0.6, 0.05, 0.14, c, y1 - 0.25 - j * 0.24, z + s * 0.05, K.PANEL)); } };

function building([x0, x1], air = false) {
  const G = [], c = (x0 + x1) / 2, w = x1 - x0, gap = 8.5;
  G.push(box(w - 1.7, 0.05, 39.2, c, 1.3, 154.9, K.TERRA));   // unseen: nobody can be set down inside
  // the body up to the terrace; the wings' roofs lean on it, broken by the entrance in the middle of either long side
  G.push(box(w - 1.6, E, M[1] - M[0] + 8.6, c, E / 2, 155, K.TERRA), box(w, T - E + 0.4, M[1] - M[0], c, (T + E - 0.4) / 2, 154.6, K.TERRA), box(w - 0.6, 0.1, M[1] - M[0] - 0.6, c, T + 0.02, 154.6, K.GREYSTAR));
  for (const [ex, sx] of [[x0, 1], [x1, -1]]) G.push(box(0.3, 0.5, M[1] - M[0], ex + sx * 0.15, T + 0.2, 154.6, K.SHADE));
  for (const [zw, ze, s] of [[M[0], Z[0] - 0.6, -1], [M[1], Z[1] + 0.6, 1]]) {
    G.push(box(w, 0.4, 0.3, c, T + 0.2, zw, K.SHADE)); for (const [a, b, h0, h1] of [[x0 - 0.5, c - gap, 3, 0], [c + gap, x1 + 0.5, 0, 3]]) G.push(lean(a, b, zw, ze, T - 0.15, E, h0, h1), box(b - a - 0.4, 0.16, 0.3, (a + b) / 2, E - 0.06, ze - s * 0.2, K.SHADE));
    // the entrance: a flat-roofed block with a high arch, stepped back at its sides
    const d = Math.abs(ze - zw); G.push(box(2 * gap, 0.12, d, c, E + 0.9, (zw + ze) / 2, K.GREYSTAR)); for (const e of [-1, 1]) G.push(box(0.35, 1.6, d, c + e * gap, E + 0.4, (zw + ze) / 2, K.TERRA), box(5.4, 1.1, 0.35, c + e * (gap - 2.7), E + 0.65, ze - s * 0.7, K.TERRA));
    const sh = new Shape([[-3.2, 0], [3.2, 0], [3.2, 8.2], [-3.2, 8.2]].map(([x, y]) => ({ x, y }))); sh.holes.push(archShape(4.0, 4.4, 0, Path)); G.push(at(extrude(sh, 1.4, K.TERRA, 10), c, 0, ze + (s > 0 ? -0.9 : 0.9), s > 0 ? 0 : Math.PI), at(panel(4.0, 4.4, 0.08, K.GLASS, 0, 10), c, 0, ze - s * 0.75, s > 0 ? 0 : Math.PI), box(6.7, 0.25, 1.7, c, 8.2, ze - s * 0.3, K.SHADE));
  }
  // the terrace's three long roofs
  const a = x0 + 6.2, b = x1 - 1.6 - 0.8;
  for (const [z0, z1] of [[142.8, 148.2], [160.8, 166.0]]) { G.push(box(b - a - 1.4, 1.9, z1 - z0 - 1.2, (a + b) / 2, T + 0.95, (z0 + z1) / 2, K.PANEL), hip(a, b, z0, z1, T + 1.8, T + 2.9)); louvre(G, a + 0.8, b - 0.8, z0 + 0.6, T + 0.1, T + 1.75, -1, air); louvre(G, a + 0.8, b - 0.8, z1 - 0.6, T + 0.1, T + 1.75, 1, air);
    for (const u of [0.18, 0.5, 0.8]) G.push(box((b - a) * 0.2, 0.3, 1.3, a + (b - a) * u, T + 2.75, (z0 + z1) / 2, K.PANEL), hip(a + (b - a) * (u - 0.11), a + (b - a) * (u + 0.11), (z0 + z1) / 2 - 0.95, (z0 + z1) / 2 + 0.95, T + 2.9, T + 3.4, 0.8)); }
  const z0 = 149.7, z1 = 159.4, e = 8.2; for (const [u, v] of [[a + 0.7, a + e - 0.7], [a + e + 2.1, b - e - 2.1], [b - e + 0.7, b - 0.7]]) G.push(box(v - u, 2.4, z1 - z0 - 1.6, (u + v) / 2, T + 1.2, 154.55, K.PANEL)); G.push( hip(a + e + 1.6, b - e - 1.6, z0, z1, T + 2.3, T + 4.6, 0.6), hip(a, a + e, z0, z1, T + 2.2, T + 4.1, 3.0), hip(b - e, b, z0, z1, T + 2.2, T + 4.1, 3.0));
  const n = Math.round((b - a - 2 * e - 8) / 3.6); for (let i = 0; i <= n; i++) { const x = a + e + 4 + (b - a - 2 * e - 8) * i / n; G.push(at(drum(0.95, 0.95, 0, 0.35, 4, K.PANEL), x, T + 4.3, 154.55), at(drum(1.05, 0.04, 0.35, 0.95, 4, K.GREENROOF), x, T + 4.3, 154.55)); }
  for (const x of [a + e / 2, b - e / 2]) { G.push(at(drum(1.7, 1.7, 0, 1.3, 6, K.WHITE, 0, true), x, T + 3.0, 154.55), at(drum(1.5, 1.5, 0, 0.9, 6, K.GLASS), x, T + 3.0, 154.55)); }
  return G;
}
const bridge = (a, b) => {   // between two houses: two walls on arches, a paved deck at the terrace's height, a stepped parapet
  const G = [], L = b - a, n = Math.max(2, Math.round(L / 6.4)), w = L / n; for (const [z, s] of [[149.6, Math.PI], [160.2, 0]]) for (let i = 0; i < n; i++) { const sh = new Shape([[-w / 2, 0], [w / 2, 0], [w / 2, T + 1], [w / 2 - 0.5, T + 1], [w / 2 - 0.5, T + 0.6], [-w / 2 + 0.5, T + 0.6], [-w / 2 + 0.5, T + 1], [-w / 2, T + 1]].map(([x, y]) => ({ x, y }))); sh.holes.push(archShape(w - 1.8, 6.6 - (w - 1.8) / 2, 0, Path)); G.push(at(extrude(sh, 0.8, K.TERRA, 10), a + w * (i + 0.5), 0, z, s)); }
  G.push(box(L, 0.5, 10.8, (a + b) / 2, T - 0.25, 154.9, K.TERRA), box(L, 0.06, 10.4, (a + b) / 2, T + 0.03, 154.9, K.GREYSTAR)); return G; };
const kiosk = (x) => { const c = Math.cos(Math.PI / 8), G = [drum(3.2 / c, 3.2 / c, T, T + 2.6, 8, K.PANEL, Math.PI / 8), drum(4.0 / c, 0.08, T + 2.6, T + 4.7, 8, K.TILE, Math.PI / 8), drum(0.16, 0.05, T + 4.6, T + 5.1, 8, K.SHADE)]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; G.push(at(box(1.9, 2.0, 0.06, 0, T + 1.25, 3.21, K.GLASS), 0, 0, 0, a)); } return G.map((g) => at(g, x, 0, 154.6)); };

// each house is its own pair of meshes (with the bridge to the next one), so that those behind the eye cost nothing
const bayAir = () => merge([box(4.8, E, 0.3, 0, E / 2, -0.15, K.TERRA), at(panel(3.1, 3.5, 0.04, K.GLASS, 0, 4), 0, 0, 0)]);
export function redBuildings(mat) {
  const plain = bayAir(), air = [], g = new Group(), m = new Matrix4(), turn = new Matrix4(), one = bay();
  RED.forEach((b, i) => {
    const [x0, x1] = b, c = (x0 + x1) / 2, G = building(b), B = [], next = RED[i + 1];
    const wall = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 4.8)), a = Math.atan2(-(bz - az), bx - ax); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; m.makeRotationY(a).multiply(turn.makeScale(L / n / 4.8, 1, 1)).setPosition(ax + (bx - ax) * t, 0, az + (bz - az) * t); B.push(m.clone()); } };
    wall(x0, Z[1], c - 3.2, Z[1]); wall(c + 3.2, Z[1], x1, Z[1]); wall(x1, Z[1], x1, Z[0]); wall(x1, Z[0], c + 3.2, Z[0]); wall(c - 3.2, Z[0], x0, Z[0]); wall(x0, Z[0], x0, Z[1]);
    if (next) { const d = (x1 + next[0]) / 2; G.push(...bridge(x1, next[0])); for (const x of i === 2 ? [d - 5.4, d + 5.4] : [d]) G.push(...kiosk(x)); }
    const im = new InstancedMesh(one, mat, B.length); B.forEach((q, k) => im.setMatrixAt(k, q)); im.computeBoundingSphere(); const body = new Mesh(merge(G), mat); g.add(body, im);
    // from high up: the same roofs without louvres, walls with flat arches, the bridge as a block
    const H = building(b, true); if (next) { const d = (x1 + next[0]) / 2; H.push(box(next[0] - x1, 2.2, 11.4, d, T - 0.5, 154.9, K.TERRA), box(next[0] - x1, 0.1, 10.2, d, T + 0.65, 154.9, K.GREYSTAR)); for (const x of i === 2 ? [d - 5.4, d + 5.4] : [d]) H.push(...kiosk(x)); }
    const ia = new InstancedMesh(plain, mat, B.length); ia.instanceMatrix = im.instanceMatrix; ia.computeBoundingSphere(); air.push([body, new Mesh(merge(H), mat)], [im, ia]);
  });
  g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.noReflect = true; } }); g.userData.air = air; return g;
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(), g = redBuildings(U.mat); g.position.set(54, 0, -155); return partRoot(U, g); }
