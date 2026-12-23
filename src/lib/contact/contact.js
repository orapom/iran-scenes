// Contact shadows: along the feet of walls, round columns, steps, pots and pedestals, up the walls in inner corners. Everything is laid into one thin
// transparent mesh, one draw. How dark a spot is follows from how much of the sky the thing hides there (its height against the distance), so a high wall shades far and
// softly, a step only close to its foot. Started from src/scenes/bishapur/city/contact-shade.js.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, BoxGeometry, CylinderGeometry, Group, MeshLambertMaterial, PlaneGeometry } from 'three';

const STOPS = [0, 0.05, 0.13, 0.26, 0.45, 0.7, 1];
export class Contact {
  // ground: height or (x, z) => height; lift: metres above it; colour: linear rgb of the shade (warm brown by default, as light between walls is)
  constructor({ ground = 0, lift = 0.012, colour = [0.042, 0.036, 0.03], strength = 0.88 } = {}) { this.P = []; this.C = []; this.I = []; this.g = typeof ground === 'function' ? ground : () => ground; this.lift = lift; this.col = colour; this.k = strength; }
  v(x, y, z, a) { this.P.push(x, y, z); this.C.push(...this.col, a); return this.P.length / 3 - 1; }
  // the share of the sky a wall of height h hides from a spot d metres before it, eased out to nothing at its reach
  static dark(d, h, reach) { const u = d / reach; return u >= 1 ? 0 : 0.92 * (1 - d / Math.sqrt(d * d + h * h)) * (1 - u) ** 1.5; }
  // a ribbon between a line of feet and its reach: rows of [x, z] with the way out [nx, nz] at each (its length stretches the reach)
  ribbon(rows, h, reach, k, closed = false) {
    const R = rows.map(([x, z, nx, nz, e = 1]) => STOPS.map((q) => { const X = x + nx * reach * q, Z = z + nz * reach * q; return this.v(X, this.g(X, Z) + this.lift, Z, Math.min(0.9, Contact.dark(q * reach, h, reach) * k * this.k * e)); }));
    for (let i = 0; i + 1 < R.length + (closed ? 1 : 0); i++) { const A = R[i], B = R[(i + 1) % R.length]; for (let j = 0; j + 1 < STOPS.length; j++) this.I.push(A[j], B[j], B[j + 1], A[j], B[j + 1], A[j + 1]); } return this;
  }
  // the foot of a wall from [x0, z0] to [x1, z1], h high; side: 1 left of its way, -1 right, 0 both; step: metres between points on uneven ground; ends fade
  wall(x0, z0, x1, z1, { h = 3, side = 0, reach = Math.min(1.3, 0.22 + h * 0.26), k = 1, step = 1, fade = true } = {}) {
    const L = Math.hypot(x1 - x0, z1 - z0) || 1, dx = (x1 - x0) / L, dz = (z1 - z0) / L, n = Math.max(1, Math.ceil(L / step)); for (const s of side ? [side] : [1, -1]) this.ribbon(Array.from({ length: n + 1 }, (_, i) => [x0 + dx * L * i / n, z0 + dz * L * i / n, dz * s, -dx * s, fade ? Math.min(1, 0.45 + Math.min(i, n - i) * step / 0.8) : 1]), h, reach, k); return this;
  }
  // round a closed outline [[x, z], ...] (a building, a plinth, a stair): outward, or inward (a room's floor); corners rounded outside, mitred inside
  outline(P, { h = 3, inside = false, reach = Math.min(1.3, 0.22 + h * 0.26), k = 1, step = 1.5 } = {}) {
    let s = 0; P.forEach(([a, b], i) => { const [c, d] = P[(i + 1) % P.length]; s += a * d - c * b; }); const Q = (s > 0) === inside ? P.slice().reverse() : P, N = Q.length, out = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, rows = [];
    for (let i = 0; i < N; i++) {
      const p = Q[i], a = Q[(i + N - 1) % N], b = Q[(i + 1) % N], m = out(a, p), n = out(p, b), turn = m[0] * n[1] - m[1] * n[0], dot = m[0] * n[0] + m[1] * n[1];
      if (turn > 1e-3) { const A = Math.atan2(m[1], m[0]), w = Math.acos(Math.max(-1, Math.min(1, dot))), t = Math.max(1, Math.ceil(w / 0.35)); for (let j = 0; j <= t; j++) rows.push([p[0], p[1], Math.cos(A + w * j / t), Math.sin(A + w * j / t), 1 - 0.3 * Math.sin(Math.PI * j / t) * Math.min(1, w)]); }
      else { const d = Math.max(0.3, 1 + dot); rows.push([p[0], p[1], (m[0] + n[0]) / d, (m[1] + n[1]) / d, turn < -1e-3 ? 1.35 : 1]); }
      const L = Math.hypot(b[0] - p[0], b[1] - p[1]), c = Math.floor(L / step); for (let j = 1; j < c; j++) rows.push([p[0] + (b[0] - p[0]) * j / c, p[1] + (b[1] - p[1]) * j / c, n[0], n[1]]);
    }
    return this.ribbon(rows, h, reach, k, true);
  }
  box(x0, z0, x1, z1, o) { return this.outline([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], o); }
  // round a column, a pot, a tree's foot: r its radius on the ground
  disc(x, z, r, { h = 3, reach = Math.min(1.1, r * 1.6 + 0.12), k = 0.8, n = 20 } = {}) { return this.ribbon(Array.from({ length: n }, (_, i) => { const a = i / n * 6.28319; return [x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }), h, reach, k, true); }
  // up a wall from the floor, and along any inner edge: a strip on the plane through a and b ([x, y, z]), reaching along `up`, lifted along the wall's normal
  strip(a, b, up, normal, { reach = 0.6, h = 3, k = 0.7 } = {}) {
    const rows = [a, b].map((p) => STOPS.map((q) => this.v(p[0] + up[0] * reach * q + normal[0] * this.lift, p[1] + up[1] * reach * q + normal[1] * this.lift, p[2] + up[2] * reach * q + normal[2] * this.lift, Math.min(0.9, Contact.dark(q * reach, h, reach) * k * this.k)))); for (let j = 0; j + 1 < STOPS.length; j++) this.I.push(rows[0][j], rows[1][j], rows[1][j + 1], rows[0][j], rows[1][j + 1], rows[0][j + 1]); return this;
  }
  // both at once: a wall's foot on the floor and on the wall itself; y: the floor's height there
  corner(x0, z0, x1, z1, { y = null, side = 1, ...o } = {}) { this.wall(x0, z0, x1, z1, { ...o, side }); const L = Math.hypot(x1 - x0, z1 - z0) || 1, n = [(z1 - z0) / L * side, 0, -(x1 - x0) / L * side]; return this.strip([x0, y ?? this.g(x0, z0), z0], [x1, y ?? this.g(x1, z1), z1], [0, 1, 0], n, { reach: 0.7, k: 0.6 }); }
  mesh(name = 'contact-shade') {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new Float32BufferAttribute(this.C, 4)); g.setIndex(this.I);
    const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.name = name; m.renderOrder = 1; m.userData.noCollide = true; m.raycast = () => {}; return m;
  }
}
export const meta = {
  id: 'shared/contact-shade', name: { fa: 'سایهٔ نرم پای دیوار و ستون', en: 'Soft shade at the feet of walls and columns' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 7, d: 5, h: 2.6 }, sources: ['src/lib/contact/README.md'], budget: { tris: 3000 },
};
export function build() {
  const G = new Group(), m = new MeshLambertMaterial({ color: '#c9bb9f' }), C = new Contact(), add = (g) => { const o = new Mesh(g, m); o.receiveShadow = true; G.add(o); };
  add(new PlaneGeometry(7, 5).rotateX(-Math.PI / 2)); add(new BoxGeometry(7, 2.6, 0.3).translate(0, 1.3, -2.35)); C.corner(-3.5, -2.2, 3.5, -2.2, { h: 2.6, side: -1 });
  for (const x of [-2, 0, 2]) { add(new BoxGeometry(0.7, 0.16, 0.7).translate(x, 0.08, 0)); add(new CylinderGeometry(0.22, 0.25, 2.4, 24).translate(x, 1.36, 0)); C.box(x - 0.35, -0.35, x + 0.35, 0.35, { h: 1.2, reach: 0.6 }); } add(new CylinderGeometry(0.3, 0.2, 0.45, 20).translate(2.8, 0.225, 1.6)); C.disc(2.8, 1.6, 0.2, { h: 0.45 }); G.add(C.mesh()); return G;
}
