// How the garden's leaves are made: every leaf is a small folded blade of real geometry (no cut-out pictures), so it stays sharp at
// two metres and does not glitter far away. A `Crown` gathers leaves for one tree at one level of detail: thousands of small ones
// near, hundreds of large ones far. Each leaf's normal is bent towards the way out of the crown, so a tree is lit as a whole and
// still flickers leaf by leaf; its colour carries how deep inside the crown it sits.
import { BufferGeometry, Float32BufferAttribute, Int8BufferAttribute, Uint8BufferAttribute, Vector3 } from 'three';

const V = () => new Vector3(), d = V(), n = V(), s = V(), o = V(), q = V(), up = new Vector3(0, 1, 0);
export class Crown {
  constructor(shape = 'oval') { this.shape = shape; this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  // p: its foot; dir: along it; out: the way out of the crown; len, wid; col [r, g, b]; bend: how much its normal follows `out`
  leaf(p, dir, out, len, wid, col, bend = 0.5, roll = 0) {
    d.copy(dir).normalize(); s.crossVectors(d, out); if (s.lengthSq() < 1e-4) s.crossVectors(d, up).addScalar(0.01); s.normalize(); n.crossVectors(s, d).normalize(); if (n.dot(out) < 0) { n.negate(); s.negate(); }
    if (roll) { s.multiplyScalar(Math.cos(roll)).addScaledVector(n, Math.sin(roll)).normalize(); n.crossVectors(s, d).normalize(); if (n.dot(out) < -0.2) n.negate(); }
    o.copy(out).normalize(); const b = this.p.length / 3, w = wid / 2, fold = w * 0.35;
    const add = (a, h, f) => { q.copy(p).addScaledVector(d, a * len).addScaledVector(s, h * w).addScaledVector(n, f * fold - a * a * len * 0.18); this.p.push(q.x, q.y, q.z); q.copy(n).addScaledVector(s, -h * 0.35).lerp(o, bend).normalize(); this.n.push(q.x * 127, q.y * 127, q.z * 127); this.u.push(h, a); this.c.push(col[0] * 255, col[1] * 255, col[2] * 255); };
    if (this.shape === 'oval') { add(0, 0, 0); add(0.3, 0.92, 1); add(0.68, 0.8, 1); add(1, 0, 0); add(0.68, -0.8, 1); add(0.3, -0.92, 1); this.i.push(b, b + 1, b + 5, b + 1, b + 2, b + 5, b + 5, b + 2, b + 4, b + 2, b + 3, b + 4); }
    else { add(0, 0, 0); add(0.45, 1, 1); add(1, 0, 0); add(0.45, -1, 1); this.i.push(b, b + 1, b + 3, b + 1, b + 2, b + 3); }
  }
  // a round dark filling inside the crown, lumpy, so the sky does not show through its middle
  core(c, r, col, rnd, seg = 8) {
    const b = this.p.length / 3, m = Math.max(4, seg >> 1);
    for (let j = 0; j <= m; j++) for (let i = 0; i <= seg; i++) {
      const a = i / seg * Math.PI * 2, e = -Math.PI / 2 + j / m * Math.PI, k = 0.86 + 0.24 * Math.sin(a * 3 + e * 4 + c.x), x = Math.cos(a) * Math.cos(e), y = Math.sin(e), z = Math.sin(a) * Math.cos(e);
      this.p.push(c.x + x * r.x * k, c.y + y * r.y * k, c.z + z * r.z * k); this.n.push(x * 127, y * 127, z * 127); this.u.push(1, 0); const l = 0.8 + 0.4 * rnd(); this.c.push(col[0] * 255 * l, col[1] * 255 * l, col[2] * 255 * l);
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < seg; i++) { const v = b + j * (seg + 1) + i; this.i.push(v, v + seg + 1, v + 1, v + 1, v + seg + 1, v + seg + 2); }
  }
  geometry() {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Int8BufferAttribute(Int8Array.from(this.n, (v) => Math.round(v)), 3, true));
    g.setAttribute('uv', new Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new Uint8BufferAttribute(Uint8ClampedArray.from(this.c), 3, true)); g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}
// an even spread of `k` directions over a sphere, jittered
export const around = (i, k, r) => { const y = 1 - (i + 0.5) / k * 2, a = i * 2.39996 + r() * 0.7, h = Math.sqrt(1 - y * y); return new Vector3(Math.cos(a) * h, y + (r() - 0.5) * 0.15, Math.sin(a) * h).normalize(); };
// a crown made of puffs: [{ c: Vector3, r: Vector3 }]; mid: the crown's own middle; opts: count, len, wid, hang (how much leaves droop),
// col(rnd, depth, dir) → rgb, bend, open (share of leaves set inside the puff)
export function puffs(C, list, mid, { count, len, wid, hang = 0.4, col, bend = 0.5, open = 0.25, floor = -1e9, along = 0.55 }, r) {
  let area = 0; for (const f of list) area += f.r.x * f.r.y; const out = V(), p = V(), dir = V(), t = V();
  for (const f of list) {
    const k = Math.round(count * f.r.x * f.r.y / area);
    for (let i = 0; i < k; i++) {
      t.copy(around(i, k, r)); const deep = r() < open ? 0.45 + r() * 0.5 : 0.92 + r() * 0.16; p.copy(t).multiply(f.r).multiplyScalar(deep).add(f.c); if (p.y < floor) continue;
      out.subVectors(p, mid).normalize().multiplyScalar(0.7).addScaledVector(t, 0.6).normalize();
      // leaves turned into the crown's middle are hidden: most are left out
      q.subVectors(f.c, mid); const facing = q.lengthSq() > 0.05 ? t.dot(q.normalize()) : 1; if (facing < -0.35 && r() < 0.8) continue;
      dir.copy(t).multiplyScalar(along).add(s.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.5)); dir.y -= hang; const l = len * (0.7 + r() * 0.6);
      const depth = (f.dim ?? 1) * Math.min(1, Math.max(0, (deep - 0.45) / 0.5)) * (0.55 + 0.45 * Math.min(1, Math.max(0, facing + 0.55))) * (0.72 + 0.28 * Math.min(1, Math.max(0, out.y + 0.8)));
      C.leaf(p, dir, out, l, wid * l / len, col(r, depth, out), bend, (r() - 0.5) * 1.3);
    }
  }
}
