// The settlement on the plain as built: loose groups of courtyard houses in mud brick where the magnetic maps show settled ground, the great building north-west of the terrace with its porticoed court, the gardens' long wall of packed mud,
// three small kilns 1.5 km off. Known: where the groups lay, that the walls were mud brick, the wall's stuff and thickness (1 to 1.8 m on stones), the great building's outline and court. Ours: every single house, all heights, the kilns' shape.
// Their shadows are laid flat on the land and turn with the sun (stone.js, keyT).
import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial } from 'three';
import { terraceGroup } from './frame.js';
import { rnd, vn } from './tachara-geo.js';
import { Kit } from './kit.js';
import { lampU } from './stone.js';
import { HAMLETS, NORTHHOUSE, WALLX, WAY, landC } from './plain-plan.js';

class Village {
  constructor() { this.k = new Kit(); this.s = []; }
  // a block: middle, size, turn; it goes into the ground and throws a shadow
  block(x, z, w, d, h, a, color, y = landC(x, z)) { this.k.box(x, y - 0.7, z, w, h + 0.7, d, a, color); const C = Math.cos(a), S = Math.sin(a), P = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => [x + u * C + v * S, z - u * S + v * C]), g = P.map(([p, q]) => landC(p, q)), V = (i, t) => [P[i % 4][0], g[i % 4], P[i % 4][1], t ? h + y - g[i % 4] : 0]; for (let i = 0; i < 4; i++) for (const q of [V(i, 0), V(i + 1, 0), V(i + 1, 1), V(i, 0), V(i + 1, 1), V(i, 1)]) this.s.push(...q); for (const q of [V(0, 1), V(1, 1), V(2, 1), V(0, 1), V(2, 1), V(3, 1)]) this.s.push(...q); return y; }
  shadows() { const g = new BufferGeometry(), n = this.s.length / 4, p = new Float32Array(n * 3), h = new Float32Array(n); for (let i = 0; i < n; i++) { p.set(this.s.slice(i * 4, i * 4 + 3), i * 3); h[i] = this.s[i * 4 + 3]; } g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('aH', new BufferAttribute(h, 1)); g.computeBoundingSphere(); g.boundingSphere.radius += 60;
    const m = new MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, side: 2, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); m.onBeforeCompile = (sh) => { sh.uniforms.keyT = lampU.keyT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH; uniform vec3 keyT; varying float vK9;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK9 = min(1.0, length(keyT)); vec3 s9 = keyT / max(length(keyT), 1e-3); transformed.xz -= s9.xz / max(s9.y, 0.14) * aH; transformed.y += 0.14;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK9;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a *= vK9;'); }; m.customProgramCacheKey = () => 'pss-flat-shade';
    const o = new Mesh(g, m); o.name = 'west-houses-shade'; o.userData.noCollide = true; o.renderOrder = 1; return o; }
}
const MUD = [0xd8bf9c, 0xdfc8a8, 0xccb18e, 0xe4d0b2, 0xd5bea2];
export function plainHouses(era = 'today') {
  const site = terraceGroup('west-houses'); if (era !== 'complete') return site; const V = new Village(), r = rnd(44.1), pick = (L) => L[(r() * L.length) | 0], N = [];
  // a house: rooms on two or three sides of a court closed by a wall, a door to the lane, a parapet round the roofs
  const house = (x, z, a) => { const W = 12 + r() * 9, D = 11 + r() * 8, h = 3.1 + r() * 0.7, c = pick(MUD), y = landC(x, z), C = Math.cos(a), S = Math.sin(a), T = (u, v) => [x + u * C + v * S, z - u * S + v * C], B = (u, v, w, d, hh, col = c) => { const [p, q] = T(u, v); V.block(p, q, w, d, hh, a, col, y); }, dp = 4 + r() * 1.2, sides = [1, r() < 0.8, r() < 0.45];
    const wing = (u, v, w, d, hh) => { B(u, v, w, d, hh); for (const [e, f, p, q] of [[u, v - d / 2 + 0.14, w, 0.28], [u, v + d / 2 - 0.14, w, 0.28], [u - w / 2 + 0.14, v, 0.28, d], [u + w / 2 - 0.14, v, 0.28, d]]) { const [X, Z] = T(e, f); V.k.box(X, y + hh, Z, p, 0.32, q, a, c); } };
    wing(0, D / 2 - dp / 2, W, dp, h); if (sides[1]) wing(-W / 2 + dp / 2, -dp / 2, dp, D - dp, h - 0.25); if (sides[2]) wing(W / 2 - dp / 2, -dp / 2, dp, D - dp - 1.2, h - 0.4); const wh = 2.1 + r() * 0.4; if (!sides[2]) B(W / 2 - 0.25, -dp / 2, 0.5, D - dp, wh); if (!sides[1]) B(-W / 2 + 0.25, -dp / 2, 0.5, D - dp, wh); const g = (r() - 0.3) * W * 0.3; B((-W / 2 + g - 0.7) / 2, -D / 2 + 0.25, W / 2 + g - 0.7, 0.5, wh); B((W / 2 + g + 0.7) / 2, -D / 2 + 0.25, W / 2 - g - 0.7, 0.5, wh);
    for (const u of [-W * 0.22, W * 0.16]) { const [X, Z] = T(u, D / 2 - dp - 0.02); V.k.box(X, y, Z, 0.95, 1.9, 0.12, a, 0x2c241d); } if (r() < 0.5) { const [X, Z] = T(W * 0.1 + r() * 2, -r() * 2); V.k.box(X, y, Z, 1.2, 0.9, 1.2, a, 0xa58763); } };
  for (const [a, b, R] of HAMLETS) { const n = Math.round(R * R / 330); for (let i = 0, t = 0; i < n && t < 400; t++) { const q = R * Math.sqrt(r()), k = r() * 6.2832, x = a + Math.cos(k) * q, z = b + Math.sin(k) * q; if (N.some(([u, v]) => Math.hypot(u - x, v - z) < 21) || Math.abs(x - WALLX) < 14 && z > -120) continue; N.push([x, z]); house(x, z, (r() < 0.5 ? 0 : 1.5708) + (r() - 0.5) * 0.16 + (r() < 0.5 ? Math.PI : 0)); i++; } }
  // the great building: outer walls, wings with flat roofs round a porticoed court, a second hall in its south
  { const [x0, x1, z0, z1] = NORTHHOUSE, w = 0xe6d6b8, cx = (x0 + x1) / 2, y = Math.max(...[[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => landC(x, z))), cz = z0 + 46, B = (a, b, c, d, h) => V.block((a + b) / 2, (c + d) / 2, b - a, d - c, h, 0, w, y), rim = (a, b, c, d, h) => { for (const [p, q, s, t] of [[a, b, c, c + 0.5], [a, b, d - 0.5, d], [a, a + 0.5, c, d], [b - 0.5, b, c, d]]) V.k.box((p + q) / 2, y + h, (s + t) / 2, q - p, 0.55, t - s, 0, w); };
    for (const [a, b, c, d, h] of [[x0, x1, z0, cz - 17.5, 5.2], [x0, x1, cz + 17.5, z1 - 34, 5.2], [x0, cx - 22, cz - 17.5, cz + 17.5, 5.2], [cx + 22, x1, cz - 17.5, cz + 17.5, 5.2], [x0, cx - 16, z1 - 34, z1, 5.2], [cx + 16, x1, z1 - 34, z1, 5.2], [cx - 16, cx + 16, z1 - 34, z1 - 4, 6.6]]) { B(a, b, c, d, h); rim(a, b, c, d, h); }
    // the portico: a roof on posts five metres deep round the court of 34 x 25
    for (const [a, b, c, d] of [[cx - 22, cx + 22, cz - 17.5, cz - 12.5], [cx - 22, cx + 22, cz + 12.5, cz + 17.5], [cx - 22, cx - 17, cz - 12.5, cz + 12.5], [cx + 17, cx + 22, cz - 12.5, cz + 12.5]]) V.k.box((a + b) / 2, y + 4.1, (c + d) / 2, b - a, 0.6, d - c, 0, w); for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) { V.k.box(cx - 17 + i * 4.25, y, cz + s * 12.8, 0.42, 4.1, 0.42, 0, 0x7d5a3c); if (i < 7) V.k.box(cx + s * 17.3, y, cz - 12.5 + i * 4.17, 0.42, 4.1, 0.42, 0, 0x7d5a3c); } V.k.box(cx, y, z1 - 3.9, 3.0, 3.6, 0.3, 0, 0x33271d); }
  // the wall of the gardens: packed mud on a foot of stones, a rounded back, open where the way goes through
  const post = 6; for (const [z0, z1] of [[-560, -WAY - 1], [WAY + 1, 560]]) for (let z = z0; z < z1 - 0.1; z += post) { const d = Math.min(post, z1 - z), m = z + d / 2; if (HAMLETS.some(([a, b, R]) => (WALLX - a) ** 2 + (m - b) ** 2 < R * R)) continue; const h = 2.3 + 0.25 * (vn(m * 0.05, 1, 3) - 0.5), c = MUD[(m * 0.37 | 0) & 1 ? 0 : 2], y = V.block(WALLX, m, 1.5, d + 0.06, h, 0, c); V.k.box(WALLX, y - 0.4, m, 1.95, 0.85, d + 0.06, 0, 0x8f8878); V.k.box(WALLX, y + h, m, 1.05, 0.16, d + 0.06, 0, c); }
  for (const s of [-1, 1]) V.block(WALLX, s * (WAY + 2.2), 3.4, 3.4, 3.3, 0, MUD[1]);
  // the kilns of the workshops
  for (const [x, z] of [[-1508, -236], [-1516, -228], [-1499, -222]]) { const y = landC(x, z); for (let i = 0; i < 5; i++) V.k.box(x, y - 0.4 + i * 0.62, z, 4.2 - i * 0.62 * (1 + i * 0.12), 0.64 + (i ? 0 : 0.4), 4.2 - i * 0.62 * (1 + i * 0.12), 0.4 + i * 0.3, 0x9a5f3c); V.block(x + 7, z + 3, 6, 4.5, 2.7, 0.3, MUD[2]); }
  site.add(V.shadows()); V.k.build(site, 'west-houses-walls', { cast: false }); site.userData.houses = N.length; return site;
}
export const meta = {
  id: 'persepolis-site/plain-houses', name: { fa: 'خانه‌ها و دیوار باغ در دشت', en: 'The plain\'s houses and the gardens\' wall' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 1500, d: 1700, h: 7 }, sources: ['places/persepolis-site/NOTES.md#the-plain-as-built'], budget: { tris: 90000 },
};
export function build(ctx = {}) { return plainHouses(ctx.era ?? 'complete'); }
