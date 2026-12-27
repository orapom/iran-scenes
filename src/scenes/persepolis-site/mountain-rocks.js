// The broken limestone of Kuh-e Rahmat as it is seen from the terrace: the beds breaking out of the slope in rows of long slabs, one over the other, and the boulders fallen from them (photographs hundred/cm/46, treasury/cm/07,
// treasury/cm/25: grey-buff blocks parted by dark cracks, thickest beside and above the northern tomb, earth and straw-yellow grass between). Where each lies is chosen here by rule: the rows follow the slope's own level lines, the
// boulders lie below them. The same in both states. The ground under them: tomb-land.js (round the tombs) and ground.js (the rest).
import { whole } from './slices.js';
import { BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Quaternion, Vector3, Color, IcosahedronGeometry, MathUtils } from 'three';
import { terraceGroup } from './frame.js';
import { litMaterial } from './stone.js';
import { vn, rnd } from './tachara-geo.js';
import { BUILD, PLAT, cut, toTomb } from './tomb-plan.js';
import { COLLAR, groundAt, onPath, platX } from './tomb-land.js';
import { inFort } from './east-fort-ground.js';
import { CI, nearCistern } from './cistern.js';
import { RIDGE } from './mountain-wall.js';

const ss = MathUtils.smoothstep;
// a broken block: a ball drawn out toward a box, its faces knocked flat in places, its foot left open
function block(seed, box) {
  const g = new IcosahedronGeometry(1, 2).toNonIndexed(), p = g.attributes.position, C = [], n = new Vector3(), cuts = Array.from({ length: 9 }, (_, i) => { const a = vn(i, seed, 1.5) * 25, y = vn(i, seed, 4.5) * 2.2 - 0.9; return [new Vector3(Math.cos(a), y, Math.sin(a)).normalize(), 0.74 + 0.3 * vn(i, seed, 7.5)]; });
  for (let i = 0; i < p.count; i++) { n.fromBufferAttribute(p, i); const m = Math.max(Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)); n.multiplyScalar(1 / m ** box * (0.88 + 0.24 * vn(n.x * 1.7 + seed, n.y * 1.7, n.z * 1.7))); for (const [d, k] of cuts) { const o = n.dot(d) - k; if (o > 0) n.addScaledVector(d, -o); } n.x += 0.05 * (vn(n.x * 5, n.y * 5, n.z * 5 + seed) - 0.5); p.setXYZ(i, n.x, n.y, n.z); const v = 0.62 + 0.38 * ss(n.y, -0.75, 0.35); C.push(v, v, v); }
  const q = new BufferGeometry(); q.setAttribute('position', p); q.setAttribute('color', new Float32BufferAttribute(C, 3)); q.computeVertexNormals(); return q;
}
const grain = (f) => f.replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 q = vWp.xz + vWp.y * vec2(0.43, 0.71); vec4 a = texture2D(nTex, q * 0.093), b = texture2D(nTex, q.yx * 0.47 + 0.3), d = texture2D(nTex, vec2(vWp.x + vWp.z, vWp.y) * vec2(0.19, 0.9) + 0.6), e = texture2D(nTex, vec2(vWp.x - vWp.z, vWp.y * 1.3) * 2.3); float n9 = 1.0 - smoothstep(0.02, 0.12, length(fwidth(vWp)));
    vec3 c = mix(vec3(0.435, 0.385, 0.315), vec3(0.335, 0.305, 0.265), smoothstep(0.35, 0.65, a.r * 0.6 + b.g * 0.4)); c = mix(c, vec3(0.44, 0.33, 0.215), 0.55 * smoothstep(0.58, 0.72, a.g * 0.6 + d.b * 0.4)); c *= (0.8 + 0.4 * d.r) * (1.0 + (e.r - 0.5) * 0.7 * n9); c = mix(c, vec3(0.13, 0.12, 0.105), 0.6 * smoothstep(0.6, 0.74, b.b * 0.55 + d.a * 0.45));
    diffuseColor.rgb *= c; }`);
const wallD = (x, z) => { let d = 99; for (let i = 1; i < RIDGE.length; i++) { const [a, b] = RIDGE[i - 1], [c, e] = RIDGE[i], dx = c - a, dz = e - b, t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.hypot(x - a - dx * t, z - b - dz * t)); } return d; };
// may a stone of radius s lie here?
function free(x, z, s) {
  if (onPath(x, z) < 1.6 + s * 1.2 || wallD(x, z) < 6 + s || inFort(x, z) || nearCistern(x, z) < CI.r + s) return false;
  if (platX(x, z) > 286 - s && x < PLAT.east + 6 + s && z > 106 - s && z < 171 + s) return false; { const [bx, bz] = BUILD.S.at; if (x > bx - 7 - s && x < bx + 24 + s && z > bz - 6 - s && z < bz + 42 + s) return false; }
  for (const i of ['N', 'S']) { const [u, w] = toTomb(i, x, z); if (w > -3.4 - s && w < COLLAR[i].end + 6 + s) { const c = cut(i, Math.max(w, 2.4)); if (u > c[0] - 1.4 - 1.3 * s && u < c[1] + 1.4 + 1.3 * s) return false; } } return true;
}
export const mountainRocks = whole(function* mountainRocks() {
  const site = terraceGroup('mountain-rocks'), r = rnd(6.3), G = [block(1.3, 0.8), block(4.7, 0.62)], col = new Color(), all = new Map(), e = 1.1;
  const put = (k, x, y, z, turn, tilt, dir, sx, sy, sz, t) => { const key = `${k} ${Math.floor(x / 130)} ${Math.floor(z / 190)}`; if (!all.has(key)) all.set(key, []); all.get(key).push([k, x, y, z, turn, tilt, dir, sx, sy, sz, t]); };
  // how much rock breaks out here: most round the northern tomb and above it, little on the scree fans; the far northern flank barer
  const rocky = (x, z, y) => ss(0.6 * vn(x * 0.021, z * 0.021, 2.6) + 0.4 * vn(x * 0.07, z * 0.07, 5.2) + 0.2 * ss(y, 10, 45) + 0.14 * Math.exp(-(((x - 372) / 70) ** 2) - ((z - 135) / 90) ** 2) - 0.1 * ss(-z, 0, 120), 0.44, 0.7);
  // the rows: from a starting place along the level line both ways, slab after slab
  let slabs = 0; for (let n = 0; n < 1400 && slabs < 1900; n++) { if ((n & 31) === 31) yield;
    let x = 292 + r() * 240, z = -210 + r() * 730; const y0 = groundAt(x, z), k0 = rocky(x, z, y0); if (y0 < 6 || r() > k0) continue; const way = r() < 0.5 ? 1 : -1, len = 4 + Math.floor(r() * 9), big = 0.75 + 1.9 * r() * r() * k0 + 0.4 * k0;
    for (let i = 0; i < len; i++) { const gx = (groundAt(x + e, z) - groundAt(x - e, z)) / (2 * e), gz = (groundAt(x, z + e) - groundAt(x, z - e)) / (2 * e), g = Math.hypot(gx, gz); if (g < 0.12 || rocky(x, z, groundAt(x, z)) < 0.12) break; const ax = -gz / g * way, az = gx / g * way, l = big * (0.9 + 1.5 * r()), d = big * (0.7 + 0.6 * r()), h = big * (0.42 + 0.42 * r());
      const cx = x + ax * l * 0.9, cz = z + az * l * 0.9; if (free(cx, cz, l) && r() < 0.86) { put(Math.floor(r() * 2), cx, groundAt(cx - gx / g * d * 0.35, cz - gz / g * d * 0.35) + h * 0.18, cz, Math.atan2(-az, ax) + (r() - 0.5) * 0.3, (r() - 0.5) * 0.16, 0, l, h, d, r()); slabs++; }
      x += ax * l * 1.75; z += az * l * 1.75; const f = (y0 - groundAt(x, z)) * 0.5 / g; x += gx / g * f; z += gz / g * f; }
  }
  // what fell from them
  for (let n = 0, m = 0; n < 9000 && m < 1500; n++) { if ((n & 127) === 127) yield; const x = 283 + r() * 250, z = -215 + r() * 735, y = groundAt(x, z), up = groundAt(x + 9, z); if (y < 3 || r() > 0.1 + 0.9 * rocky(x + 7, z, up)) continue; const s = 0.35 + 1.9 * r() ** 3.4; if (!free(x, z, s)) continue; m++; put(Math.floor(r() * 2), x, y + s * 0.18, z, r() * 6.3, (r() - 0.5) * 0.7, r() * 6.3, s * (0.8 + 0.6 * r()), s * (0.55 + 0.35 * r()), s * (0.7 + 0.4 * r()), r()); }
  yield; const mat = litMaterial({ color: 0xffffff, roughness: 1, vertexColors: true, flatShading: true }, function rockGrain(f) { return grain(f); }), M = new Matrix4(), q = new Quaternion(), q2 = new Quaternion(), P = new Vector3(), S = new Vector3(), Y = new Vector3(0, 1, 0), A = new Vector3();
  let n = 0; const g = new Group(); g.name = 'mountain-rocks'; for (const T of all.values()) { const o = new InstancedMesh(G[T[0][0]], mat, T.length); T.forEach(([, x, y, z, turn, tilt, dir, sx, sy, sz, t], i) => { q.setFromAxisAngle(Y, turn).multiply(q2.setFromAxisAngle(A.set(Math.cos(dir), 0, Math.sin(dir)), tilt)); o.setMatrixAt(i, M.compose(P.set(x, y, z), q, S.set(sx, sy, sz))); o.setColorAt(i, col.setRGB(0.84 + 0.34 * t, 0.84 + 0.32 * t, 0.84 + 0.28 * t)); }); o.name = 'mountain-rocks'; o.userData.noCollide = true; o.receiveShadow = false; o.computeBoundingSphere(); g.add(o); n += T.length; }
  site.add(g); site.userData.stones = n; return site;
});
export const meta = {
  id: 'persepolis-site/mountain-rocks', name: { fa: 'لایه‌ها و تخته‌سنگ‌های کوه رحمت', en: 'The ledges and boulders of Kuh-e Rahmat' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 250, d: 735, h: 90 }, sources: ['src/scenes/persepolis-site/PLAN.md#the-ground-the-walls-and-the-mountain-23-december-2026'], budget: { tris: 900000 },
};
export function build() { return mountainRocks(); }
