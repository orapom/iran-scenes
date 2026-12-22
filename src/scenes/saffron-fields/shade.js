// Shared by the saffron field's parts: uniforms, seeded hashes and a small geometry collector.
// uSoil: centre x, z and half size of the fine soil square, where the coarse land is not drawn
import { Vector3, Color, BufferGeometry, Float32BufferAttribute } from 'three';

export const meta = {
  id: 'saffron-fields/shade', name: { fa: 'نور و ابزار مزرعه', en: 'Field light and helpers' }, kind: 'material',
  place: 'saffron-fields', made: 'code', size: null, sources: [], budget: { tris: 0 },
};

export const U = { uSun: { value: new Vector3(-0.4, 0.35, -0.8).normalize() }, uNight: { value: 0 }, uSoil: { value: new Vector3() }, uSunCol: { value: new Color(1, 1, 1) }, uContact: { value: null }, uContactAt: { value: new Vector3(0, 0, 1) } };

// a number in 0..1 from two integers and a salt; the same for the same place, so refilling never changes a plant
export function hash(i, j, k = 0) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(k | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function vnoise(x, z, k = 0) {
  const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash(i, j, k), b = hash(i + 1, j, k), c = hash(i, j + 1, k), d = hash(i + 1, j + 1, k);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// collects grids of points into one geometry: position, colour, and aPart (across, along, 1 for a tepal)
export class Geo {
  constructor() { this.p = []; this.c = []; this.a = []; this.ix = []; }
  grid(nu, nv, fn) {
    const o = this.p.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const r = fn(i / nu, j / nv); this.p.push(...r.p); this.c.push(...r.c); this.a.push(...(r.a || [0, 0, 0]));
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; this.ix.push(a, b, c, b, d, c);
    }
  }
  // a tube along pts [[x, y, z, radius], ...]
  tube(pts, sides, col) {
    this.grid(sides, pts.length - 1, (u, v) => {
      const q = pts[Math.round(v * (pts.length - 1))], t = u * Math.PI * 2;
      return { p: [q[0] + Math.cos(t) * q[3], q[1], q[2] - Math.sin(t) * q[3]], c: typeof col === 'function' ? col(v) : col };
    });
  }
  done() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new Float32BufferAttribute(this.c, 3));
    g.setAttribute('aPart', new Float32BufferAttribute(this.a, 3)); g.setIndex(this.ix); g.computeVertexNormals(); return g;
  }
}
