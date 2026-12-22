// The city's mesh kit: the gates' Kit (shapes gathered into one mesh) with the sheet, the seed and the light of material.js
// written on every vertex, and the shapes towers are made of. `k.set(sheet, light, lit)` holds for all that follows.
import { Float32BufferAttribute, Matrix4 } from 'three';
import { Kit, cells } from '../gates/kit.js';
import { L } from './textures.js';
import { LIGHT } from './material.js';

const F = 'fronts';
export const orient = (p) => (p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0) > 0 ? [...p].reverse() : p);
// an outline drawn in (d < 0) or out by d metres, corners mitred; the outside lies on (-tz, tx) of each run
export function offset(p, d) {
  const n = p.length, N = p.map((a, i) => { const b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  return p.map((a, i) => { const q = N[(i + n - 1) % n], r = N[i], x = q[0] + r[0], z = q[1] + r[1], l = Math.hypot(x, z) || 1, c = Math.max(0.45, (x * r[0] + z * r[1]) / l); return [a[0] + x / l / c * d, a[1] + z / l / c * d]; });
}
export class CityKit extends Kit {
  constructor() { super(); this.s = [L.plain, 0, 0, 0]; }
  set(sheet, light = 'street', lit = 0.22, seed = this.s[1]) { this.s = [L[sheet], seed, lit, LIGHT[light]]; return this; }
  seed(v) { this.s = [this.s[0], v, this.s[2], this.s[3]]; return this; }
  push(B, ...a) { super.push(B, ...a); (B.s || (B.s = [])).push(...this.s); }
  geometry(k) { const g = super.geometry(k); if (this.b[k].s) g.setAttribute('aS', new Float32BufferAttribute(this.b[k].s, 4)); return g; }
  // the walls of an outline from y0 to y1; bays of `cell` metres (a sheet's window) are fitted whole into every side
  walls(p, y0, y1, col, cell = 4.2, v0 = 0) {   // on the arches' sheet a cell is one whole arch, foot to top
    const A = this.s[0] === L.arches, U = A ? 4.2 : cell, H = A ? 10.5 : y1 - y0; if (A) v0 = 0;
    let s = 0; const n = p.length;
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue; const w = Math.max(1, Math.round(l / cell)) * U;
      this.quad(F, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col, [[s, v0], [s + w, v0], [s + w, v0 + H], [s, v0 + H]]); s += w; }
    return this;
  }
  // a flat roof on an outline
  roof(p, y, col = '#cfc6b6') { const m = this.m, q = new Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y, 0), s = this.s; this.m = m ? m.clone().multiply(q) : q; this.s = [L.roof, s[1], 0, s[3] === LIGHT.street ? 0 : LIGHT.dark]; this.plate(F, p.map(([x, z]) => [x, -z]), 0, col); this.m = m; this.s = s; return this; }
  // mouldings round an outline: `prof` [[out, y], ...]
  band(p, prof, col) { return this.sweep(F, p, prof, { closed: true, col }); }
  // flat piers standing out of the walls, one about every `pitch` metres
  piers(p, y0, y1, pitch, w, out, col, min = pitch * 0.7) { const m = this.m; for (const q of cells(p, pitch, min, true)) for (const s of q.j === q.k - 1 ? [-1, 1] : [-1]) { const X = q.x - q.nz * 0, tx = q.nz, tz = -q.nx, cx = X + tx * -s * q.w / 2, cz = q.z + tz * -s * q.w / 2, a = new Matrix4().set(tx, 0, q.nx, cx, 0, 1, 0, 0, tz, 0, q.nz, cz, 0, 0, 0, 1); this.m = m ? m.clone().multiply(a) : a; this.box(F, -w / 2, w / 2, y0, y1, 0, out, col, 'bd'); } this.m = m; return this; }
  // a box on the roof: a stair head, a lift house, a cooling plant
  block(x, z, w, d, y, h, col, a = 0) { const m = this.m, q = new Matrix4().makeRotationY(a).setPosition(x, y, z); this.m = m ? m.clone().multiply(q) : q; this.box(F, -w / 2, w / 2, 0, h, -d / 2, d / 2, col, 'd'); this.m = m; return this; }
}
