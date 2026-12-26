// Mud-plastered masonry of our own time: walls cut by round arches, low vaults like upturned dishes, wind catchers, all merged into one mesh with
// colours at its corners and the straw plaster of the site laid on in metres. The same list of walls says where one cannot walk.
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, ExtrudeGeometry, Group, Mesh, MeshLambertMaterial, Path, RepeatWrapping, Shape } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bounced } from '../land/light.js';
import { plaster } from '../land/textures.js';
export const meta = { id: 'shahr-e-sukhteh/mud-kit', name: { fa: 'دیوار و گنبد کاهگلی', en: 'Plastered wall, vault and wind catcher' }, kind: 'building-part', place: 'shahr-e-sukhteh', made: 'code', size: { w: 6, d: 5, h: 5.2 }, sources: ['places/shahr-e-sukhteh/SOURCES.md'], budget: { tris: 1600 } };
const c = new Color(); let tex = null;
export const arch = (w, spring, rise, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [-Math.cos(a) * w / 2, spring + Math.sin(a) * rise]; });
export class Mud {
  constructor() { this.parts = []; this.walls = []; }
  put(g, color, x = 0, y = 0, z = 0, yaw = 0) { g = g.index ? g.toNonIndexed() : g; if (yaw) g.rotateY(yaw); g.translate(x, y, z); g.computeVertexNormals(); const p = g.attributes.position, m = g.attributes.normal, n = p.count, a = new Float32Array(n * 3), u = new Float32Array(n * 2); c.set(color); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; const X = Math.abs(m.getX(i)), Y = Math.abs(m.getY(i)), Z = Math.abs(m.getZ(i)); if (Y > X && Y > Z) { u[i * 2] = p.getX(i); u[i * 2 + 1] = p.getZ(i); } else { u[i * 2] = X > Z ? p.getZ(i) : p.getX(i); u[i * 2 + 1] = p.getY(i); } u[i * 2] *= 0.6; u[i * 2 + 1] *= 0.6; } g.setAttribute('color', new BufferAttribute(a, 3)); g.setAttribute('uv', new BufferAttribute(u, 2)); this.parts.push(g); return this; }
  box(w, h, d, color, x, y, z, yaw = 0) { return this.put(new BoxGeometry(w, h, d), color, x, y, z, yaw); }
  // a wall from a to b, foot at y: doors = [at, width, spring, rise] stand open from the floor, holes = the same with a sill in front
  wall(a, b, h, t, y, color, { doors = [], holes = [] } = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = new Shape([{ x: 0, y: 0 }, ...[...doors].sort((p, q) => p[0] - q[0]).flatMap(([at, w, sp, r]) => [{ x: at - w / 2, y: 0 }, ...arch(w, sp, r).map(([x, v]) => ({ x: at + x, y: v })), { x: at + w / 2, y: 0 }]), { x: L, y: 0 }, { x: L, y: h }, { x: 0, y: h }]);
    for (const [at, w, sill, sp, r] of holes) s.holes.push(new Path([{ x: at - w / 2, y: sill }, ...arch(w, sill + sp, r).map(([x, v]) => ({ x: at + x, y: v })), { x: at + w / 2, y: sill }]));
    const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.translate(0, 0, -t / 2); this.put(g, color, a[0], y, a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0])); this.walls.push({ a, b, L, t, doors }); return this;
  }
  slab(R, y0, y1, color) { const g = new ExtrudeGeometry(new Shape(R.map(([x, z]) => ({ x, y: -z }))), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return this.put(g, color, 0, y0, 0); }
  // a low vault over a bay (its middle, half sides along u and across, turned by yaw): flat on top, round at its shoulders
  dome(x, z, a, b, H, y, color, yaw = 0, n = 18) {
    const P = [], I = [], f = (q) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), 2.7)), 0.5), e = (i) => { const q = i / n * 2 - 1; return Math.sign(q) * (1 - Math.pow(1 - Math.abs(q), 1.5)); };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = e(i), v = e(j); P.push(u * a, H * f(u) * f(v), v * b); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal.clone(); this.put(g, color, x, y, z, yaw); const o = this.parts.at(-1), m = g.index, C = Math.cos(yaw), S = Math.sin(yaw); for (let i = 0; i < m.count; i++) { const k = m.getX(i), nx = N.getX(k), nz = N.getZ(k); o.attributes.normal.setXYZ(i, nx * C + nz * S, N.getY(k), nz * C - nx * S); } return this;
  }
  catcher(x, y, z, color, k = 1) {   // upright mouth to the north, its back a quarter bow falling to the south
    const s = new Shape([{ x: 0, y: -0.25 }, { x: 0, y: 1.02 }, { x: 0.16, y: 0.98 }, { x: 0.36, y: 0.8 }, { x: 0.54, y: 0.5 }, { x: 0.66, y: 0.16 }, { x: 0.74, y: -0.25 }].map((p) => ({ x: p.x * k, y: p.y * k }))), g = new ExtrudeGeometry(s, { depth: 0.62 * k, bevelEnabled: false }); g.translate(-0.37 * k, 0, -0.31 * k); this.put(g, color, x, y, z, -Math.PI / 2); return this.box(0.4 * k, 0.56 * k, 0.03, '#3b2c21', x, y + 0.6 * k, z - 0.38 * k);
  }
  blocked(x, z, r = 0.12) { for (const { a, b, L, t, doors } of this.walls) { const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, s = (x - a[0]) * ux + (z - a[1]) * uz; if (s < -t / 2 || s > L + t / 2 || Math.abs((z - a[1]) * ux - (x - a[0]) * uz) > t / 2 + r) continue; if (!doors.some(([at, w]) => Math.abs(s - at) < w / 2 - 0.05)) return true; } return false; }
  done(name) { askSheet(); const m = bounced(new MeshLambertMaterial({ vertexColors: true, map: tex, side: 2 })); m.color.setScalar(2); const G = new Group(), o = new Mesh(mergeGeometries(this.parts), m); o.castShadow = o.receiveShadow = true; o.name = G.name = name; G.add(o); return G; }
}
export const askSheet = () => { if (!tex) { tex = plaster(512); tex.wrapS = tex.wrapT = RepeatWrapping; } };   // (a scene asks for it early: a worker draws it meanwhile)
export function build() { const k = new Mud(); k.wall([-3, 0], [3, 0], 3.3, 0.4, 0, '#a98f6e', { doors: [[3, 2.6, 1.3, 1]] }); k.wall([-3, -5], [3, -5], 3.3, 0.4, 0, '#a98f6e').dome(0, -2.5, 3, 2.5, 1.1, 3.3, '#b39a79').catcher(0, 4.35, -2.5, '#a98f6e'); return k.done('mud'); }
