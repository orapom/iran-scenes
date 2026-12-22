// Where a visitor can stand at Dur-Untash, worked out from the same boxes the masonry is built from (no grids to render):
// one Footing per floor. `floor` things have a top to stand on (the highest one wins, a wall's top too, so a wall is a
// step too high to take); `over` things hang above a passage (an arch, a lintel) and stop only a body that reaches them.
//   const f = new Footing((x, z) => ground height or NaN)
//   f.box(frame, x0, x1, z0, z1, top)        f.fn(frame, x0, x1, z0, z1, (lx, lz) => top)      f.over(frame, ..., y0, y1)
//   f.hole(frame, x0, x1, z0, z1)            the ground itself is missing there (a stair going down)
//   f.height(x, z), f.blocked(x, z, h)       what src/explore.js asks of a `terrain`
const CELL = 6, HEAD = 1.95, STEP = 0.45;
export const FLAT = { x: 0, z: 0, c: 1, s: 0 };
export const frame = (x, z, deg = 0, f = FLAT) => {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return { x: f.x + f.c * x - f.s * z, z: f.z + f.s * x + f.c * z, c: f.c * c - f.s * s, s: f.s * c + f.c * s };
};
export const place = (f, x, z) => [f.x + f.c * x - f.s * z, f.z + f.s * x + f.c * z];

export class Footing {
  constructor(base = () => NaN) { this.base = base; this.map = new Map(); this.n = 0; }
  add(p) {
    const { f, x0, x1, z0, z1 } = p, P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => place(f, x, z));
    const a = Math.floor(Math.min(...P.map((q) => q[0])) / CELL), b = Math.floor(Math.max(...P.map((q) => q[0])) / CELL);
    const c = Math.floor(Math.min(...P.map((q) => q[1])) / CELL), d = Math.floor(Math.max(...P.map((q) => q[1])) / CELL);
    for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const k = i * 4096 + j; let l = this.map.get(k); if (!l) this.map.set(k, l = []); l.push(p); }
    this.n++;
  }
  box(f, x0, x1, z0, z1, y) { this.add({ k: 0, f, x0, x1, z0, z1, y }); }
  fn(f, x0, x1, z0, z1, fn) { this.add({ k: 1, f, x0, x1, z0, z1, fn }); }
  over(f, x0, x1, z0, z1, y0, y1) { this.add({ k: 2, f, x0, x1, z0, z1, y0, y1 }); }
  hole(f, x0, x1, z0, z1) { this.add({ k: 3, f, x0, x1, z0, z1 }); }
  height(x, z) {
    const l = this.map.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL));
    if (!l) return this.base(x, z);
    let h = -1e9, hole = false;
    for (const p of l) {
      if (p.k === 2) continue;
      const f = p.f, dx = x - f.x, dz = z - f.z, lx = f.c * dx + f.s * dz, lz = f.c * dz - f.s * dx;
      if (lx < p.x0 || lx > p.x1 || lz < p.z0 || lz > p.z1) continue;
      if (p.k === 3) hole = true; else { const y = p.k ? p.fn(lx, lz) : p.y; if (y > h) h = y; }
    }
    if (!hole) { const b = this.base(x, z); if (b > h) h = b; }
    return h < -1e8 ? NaN : h;
  }
  blocked(x, z, h) {
    const l = this.map.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)); if (!l) return false;
    for (const p of l) {
      if (p.k !== 2 || p.y0 > h + HEAD || p.y1 < h + STEP) continue;
      const f = p.f, dx = x - f.x, dz = z - f.z, lx = f.c * dx + f.s * dz, lz = f.c * dz - f.s * dx;
      if (lx >= p.x0 && lx <= p.x1 && lz >= p.z0 && lz <= p.z1) return true;
    }
    return false;
  }
}
