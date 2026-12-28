// Mesh building: buffers that collect quads, each point with a colour, a texture place in metres and two baked lights:
// how much open sky reaches it (0..1) and how much lamp light falls on it at night (see mats.js).
import { BufferGeometry, BufferAttribute, Mesh, Box3, Sphere, Vector3 } from 'three';

export class Buf {
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.l = []; this.o = []; this.i = []; this.hole = false; }
  get count() { return this.p.length / 3; }
  v(x, y, z, nx, ny, nz, u, v, col, sky, lamp, ox = 9, oy = 9) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.t.push(u, v); this.c.push(col[0], col[1], col[2]); this.l.push(sky, lamp); this.o.push(ox, oy); return this.p.length / 3 - 1;
  }
  // corners anticlockwise seen from the front; uv: [[u, v] x4] in metres; sky, lamp: a number or one per corner
  quad(a, b, c, d, { uv, col = [1, 1, 1], sky = 1, lamp = 0 } = {}) {
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]; const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
    if (l < 1e-9) { const e = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], f = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]; nx = e[1] * f[2] - e[2] * f[1]; ny = e[2] * f[0] - e[0] * f[2]; nz = e[0] * f[1] - e[1] * f[0]; l = Math.hypot(nx, ny, nz) || 1; }   // two corners in one: by its diagonals
    nx /= l; ny /= l; nz /= l;
    if (!uv) { const U = Math.hypot(ux, uy, uz), W = Math.hypot(vx, vy, vz), o = (a[0] * 0.7 + a[2] * 0.9) % 7; uv = [[o, a[1]], [o + U, a[1]], [o + U, a[1] + W], [o, a[1] + W]]; }
    const S = (k) => (sky.length ? sky[k] : sky), Q = (k) => (lamp.length ? lamp[k] : lamp), i = this.count;
    [a, b, c, d].forEach((q, k) => this.v(q[0], q[1], q[2], nx, ny, nz, uv[k][0], uv[k][1], col, S(k), Q(k)));
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  // a smooth sheet: f(u, v) -> { p, uv, sky, lamp, o } over nu x nv cells; `flip` turns its face
  sheet(nu, nv, f, { col = [1, 1, 1], flip = false } = {}) {
    const i0 = this.count, G = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) G.push(f(i / nu, j / nv));
    const at = (i, j) => G[Math.min(nv, Math.max(0, j)) * (nu + 1) + Math.min(nu, Math.max(0, i))].p, s = flip ? -1 : 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const g = G[j * (nu + 1) + i], a = at(i - 1, j), b = at(i + 1, j), c = at(i, j - 1), d = at(i, j + 1);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = (Math.hypot(nx, ny, nz) || 1) * s;
      this.v(g.p[0], g.p[1], g.p[2], nx / l, ny / l, nz / l, g.uv[0], g.uv[1], g.col || col, g.sky ?? 1, g.lamp ?? 0, g.o?.[0] ?? 9, g.o?.[1] ?? 9);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = i0 + j * (nu + 1) + i, b = a + 1, c = a + nu + 2, d = a + nu + 1; if (flip) this.i.push(a, c, b, a, d, c); else this.i.push(a, b, c, a, c, d); }
  }
  // a box turned by yaw (about y) round its middle foot; skip: faces left out, of 'bt' (bottom, top)
  box(x, y, z, w, h, d, { yaw = 0, col, sky = 1, lamp = 0, skip = 'b' } = {}) {
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b, e) => [x + a * c + e * s, y + b, z - a * s + e * c], W = w / 2, D = d / 2, o = { col, sky, lamp };
    this.quad(P(-W, 0, D), P(W, 0, D), P(W, h, D), P(-W, h, D), o); this.quad(P(W, 0, -D), P(-W, 0, -D), P(-W, h, -D), P(W, h, -D), o);
    this.quad(P(W, 0, D), P(W, 0, -D), P(W, h, -D), P(W, h, D), o); this.quad(P(-W, 0, -D), P(-W, 0, D), P(-W, h, D), P(-W, h, -D), o);
    if (!skip.includes('t')) this.quad(P(-W, h, D), P(W, h, D), P(W, h, -D), P(-W, h, -D), o);
    if (!skip.includes('b')) this.quad(P(-W, 0, -D), P(W, 0, -D), P(W, 0, D), P(-W, 0, D), o);
  }
  // a bar between two points, square in section
  bar(a, b, t, o = {}) {
    let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
    let sx = dz, sy = 0, sz = -dx; let l = Math.hypot(sx, sz); if (l < 0.01) { sx = 1; sz = 0; l = 1; } sx /= l; sz /= l;
    const ux = dy * sz - dz * sy, uy = dz * sx - dx * sz, uz = dx * sy - dy * sx, h = t / 2, C = (q, i, j) => [q[0] + sx * h * i + ux * h * j, q[1] + sy * h * i + uy * h * j, q[2] + sz * h * i + uz * h * j];
    for (const [i, j, k, m] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) this.quad(C(a, i, j), C(a, k, m), C(b, k, m), C(b, i, j), o);   // faces outwards (until 28 Dec 2026 every bar was inside out)
  }
  // a turned shape: profile [[r, y], ...] from the bottom up
  lathe(x, y, z, prof, n, o = {}) {
    this.sheet(n, prof.length - 1, (u, v) => { const [r, h] = prof[Math.round(v * (prof.length - 1))], a = -u * Math.PI * 2; return { p: [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r], uv: [u * r * 6, h], sky: o.sky, lamp: o.lamp }; }, { col: o.col, flip: false });
  }
  geometry() {
    const g = new BufferGeometry(), A = (a, k) => new BufferAttribute(new Float32Array(a), k);
    g.setAttribute('position', A(this.p, 3)); g.setAttribute('normal', A(this.n, 3)); g.setAttribute('uv', A(this.t, 2)); g.setAttribute('color', A(this.c, 3)); g.setAttribute('aLight', A(this.l, 2));
    if (this.hole) g.setAttribute('aHole', A(this.o, 2));
    g.setIndex(this.count > 65535 ? new BufferAttribute(new Uint32Array(this.i), 1) : new BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}

// one buffer as several geometries that share its points, one a square of `size` metres
function tiles(b, size) {
  const whole = b.geometry(), cells = new Map(), v = new Vector3();
  for (let i = 0; i < b.i.length; i += 3) { const q = b.i[i] * 3, k = `${Math.floor(b.p[q] / size)},${Math.floor(b.p[q + 2] / size)}`; let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(b.i[i], b.i[i + 1], b.i[i + 2]); }
  return [...cells.values()].map((ix) => {
    const g = new BufferGeometry(); for (const [n, a] of Object.entries(whole.attributes)) g.setAttribute(n, a);
    g.setIndex(new BufferAttribute(b.count > 65535 ? new Uint32Array(ix) : new Uint16Array(ix), 1)); g.boundingBox = new Box3(); for (const j of ix) g.boundingBox.expandByPoint(v.set(b.p[j * 3], b.p[j * 3 + 1], b.p[j * 3 + 2])); g.boundingSphere = g.boundingBox.getBoundingSphere(new Sphere()); return g;
  });
}

// several materials at once: bufs.of('plaster').quad(...); then meshes(M) makes one mesh a material
export class Bufs {
  constructor() { this.b = {}; }
  of(k) { return (this.b[k] ||= new Buf()); }
  meshes(M, group, { shadow = true, tile = 0 } = {}) {   // tile: big buffers are cut into squares of so many metres, so that what is out of sight is not drawn
    for (const [k, b] of Object.entries(this.b)) {
      if (!b.count) continue; if (M[k].userData.hole) b.hole = true;
      for (const geo of tile && b.i.length > 24000 ? tiles(b, tile) : [b.geometry()]) { const m = new Mesh(geo, M[k]); m.name = k; m.castShadow = shadow && !M[k].userData.noShadow; m.receiveShadow = true; if (k === 'shade' || k === 'slab' || k === 'wet' || k === 'beam' || k === 'steam') m.userData.noCollide = true; if (M[k].userData.depth) m.customDepthMaterial = M[k].userData.depth; group.add(m); }
    }
    return group;
  }
}
// buffers that draw the same thing with half as many facets in everything round or folded
export function lite() { const B = new Bufs(), of = B.of.bind(B); B.of = (k) => { const b = of(k); if (!b.lite) { b.lite = true; const sheet = b.sheet, lathe = b.lathe; b.sheet = (u, v, ...a) => sheet.call(b, Math.max(1, Math.ceil(u / 2)), Math.max(1, Math.ceil(v / 2)), ...a); b.lathe = (x, y, z, p, n, ...a) => lathe.call(b, x, y, z, p, Math.max(5, Math.ceil(n / 2)), ...a); } return b; }; return B; }
export const hex = (h) => { const n = parseInt(h.slice(1), 16), f = (c) => Math.pow(c / 255, 2.2); return [f(n >> 16), f((n >> 8) & 255), f(n & 255)]; };
